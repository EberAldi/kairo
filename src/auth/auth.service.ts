import {
  HttpException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto } from './dto/LoginDto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from 'src/users/entities/user.entity';
import { DataSource } from 'typeorm';
import { LogUsersService } from 'src/log-users/log-users.service';
import type { StringValue } from 'ms';
import { timingSafeEqual, hash } from 'crypto';
import { compare, hashSync } from 'bcrypt';

/** Payload de los tokens: role es el nombre del rol (RoleEnum), como lo espera RolesGuard. */
export interface TokenPayload {
  userId: string;
  role: string;
  tenant: string | null;
}

// Hash de relleno: si el correo no existe se compara igual, para que el tiempo de respuesta no lo delate.
const HASH_RELLENO = hashSync('kairo-sin-usuario', 10);

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly dataSource: DataSource,
    private readonly logUserService: LogUsersService,
  ) {}
  async login(createAuthDto: LoginDto) {
    try {
      const { email, password } = createAuthDto;

      const user = await this.findByEmail(email);
      const valid = await compare(password, user?.password ?? HASH_RELLENO);
      // Mismo error si el correo no existe o la contraseña está mal.
      if (!user || !valid) throw new UnauthorizedException('Credenciales incorrectas');

      const payload = this.payloadDe(user);
      const token = await this.jwtService.signAsync(payload, {
        secret: this.config.get<string>('JWT_SECRET')! as StringValue,
        expiresIn: this.config.get<string>('JWT_EXPIRES_IN')! as StringValue,
      });

      const refreshToken = await this.jwtService.signAsync(payload, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET')! as StringValue,
        expiresIn: this.config.get<string>('JWT_REFRESH_EXPIRES_IN')! as StringValue,
      });

      const tokenHashed = hash('sha256', refreshToken);
      try {
        await this.logUserService.registrarLoginExitoso(user.id, tokenHashed);
      } catch (error) {
        console.error(
          'Error no crítico: No se pudo registrar el log de inicio de sesión en BD local',
          error,
        );
      }

      const usuario: Partial<User> = { ...user };
      delete usuario.password;
      return {
        token,
        refreshToken,
        user: usuario,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Error al autenticar');
    }
  }

  /** Un usuario recién registrado todavía no tiene tenant: ahí el payload lleva tenant null. */
  private payloadDe(user: User): TokenPayload {
    return {
      userId: `${user.id}`,
      role: user.role_name,
      tenant: user.tenant ? `${user.tenant.id}` : null,
    };
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.dataSource.getRepository(User).findOne({
      where: { email },
      relations: ['tenant'],
    });
  }

  async refresh(rawRefreshToken: string) {
    let validar: TokenPayload;
    try {
      validar = await this.jwtService.verifyAsync(rawRefreshToken, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET')!,
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }

    const logUser = await this.logUserService.findOne(validar.userId);
    if (!logUser) throw new UnauthorizedException();

    const a = Buffer.from(hash('sha256', rawRefreshToken));
    const b = Buffer.from(logUser.refreshToken);
    const isValid = a.length === b.length && timingSafeEqual(a, b);
    if (!isValid) throw new UnauthorizedException('Token revocado');

    // El rol y el tenant se leen de la base: si el usuario creó su tenant, el nuevo token ya dice OWNER.
    const user = await this.dataSource.getRepository(User).findOne({
      where: { id: +validar.userId },
      relations: ['tenant'],
    });
    if (!user) throw new UnauthorizedException();
    const newPayload = this.payloadDe(user);

    const accessToken = await this.jwtService.signAsync(newPayload, {
      expiresIn: this.config.get<string>('JWT_EXPIRES_IN')! as StringValue,
      secret: this.config.get<string>('JWT_SECRET')!,
    });

    const newRefreshToken = await this.jwtService.signAsync(newPayload, {
      expiresIn: this.config.get<string>('JWT_REFRESH_EXPIRES_IN')! as StringValue,
      secret: this.config.get<string>('JWT_REFRESH_SECRET')!,
    });

    await this.logUserService.updateToken(user.id, {
      refreshToken: hash('sha256', newRefreshToken),
    });

    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(userId: string): Promise<void> {
    await this.logUserService.logout(userId);
  }
}
