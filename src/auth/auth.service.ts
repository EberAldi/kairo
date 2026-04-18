import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto } from './dto/LoginDto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { hash } from 'crypto';
import { User } from 'src/users/entities/user.entity';
import { DataSource } from 'typeorm';
import { compare } from 'bcrypt';
import { userInfo } from 'os';
import { stringify } from 'querystring';
import { LogUsersService } from 'src/log-users/log-users.service';
import type { StringValue } from 'ms';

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

      const user: User = await this.findByEmail(email);
      const valid: boolean = await this.compare(user, password);
      if (!valid) throw new BadRequestException('Credentials are incorrect');
      user.password = '';
      const userId: string = `${user.id}`;
      const roleId: string = `${user.roleId.id}`;
      const tenant: string = `${user.tenant.id}`;

      const payload = { userId: userId, role: roleId, tenat: tenant };
      const token = await this.jwtService.signAsync(payload, {
        secret: this.config.get<string>('JWT_SECRET')! as StringValue,
        expiresIn: this.config.get<string>('JWT_EXPIRES_IN')! as StringValue,
      });

      const refreshToken = await this.jwtService.signAsync(payload, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET')! as StringValue,
        expiresIn: this.config.get<string>('JWT_REFRESH_EXPIRES_IN')! as StringValue,
      });

      const tokenHashed = hash('256', refreshToken);
      try {
        await this.logUserService.registrarLoginExitoso(user.id, tokenHashed);
      } catch (error) {
        console.error(
          'Error no crítico: No se pudo registrar el log de inicio de sesión en BD local',
          error,
        );
      }

      return {
        token,
        refreshToken,
        user,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      throw new InternalServerErrorException('Error al autenticar');
    }
  }

  async findByEmail(email: string): Promise<User> {
    return await this.dataSource.transaction(async manager => {
      const user = await manager.findOne(User, {
        where: { email: email },
        relations: ['tenant', 'roleId'],
      });

      if (!user) throw new NotFoundException('User dont found');
      return user;
    });
  }

  async compare(user: User, password: string) {
    const hashedPassword = hash('256', password);
    return await compare(hashedPassword, user.password);
  }

  async refresh(rawRefreshToken: string) {
    let validar: { userId: string; role: string; tenat: string };
    try {
      validar = await this.jwtService.verifyAsync(rawRefreshToken, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET')!,
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }

    const logUser = await this.logUserService.findOne(validar.userId);
    if (!logUser) throw new UnauthorizedException();

    const isValid = hash('256', rawRefreshToken) === logUser.refreshToken;
    if (!isValid) throw new UnauthorizedException('Token revocado');

    const newPayload = { userId: validar.userId, role: validar.role, tenant: validar.tenat };

    const accessToken = await this.jwtService.signAsync(newPayload, {
      expiresIn: this.config.get<string>('JWT_EXPIRES_IN')! as StringValue,
      secret: this.config.get<string>('JWT_SECRET')!,
    });

    const newRefreshToken = await this.jwtService.signAsync(newPayload, {
      expiresIn: this.config.get<string>('JWT_EXPIRES_IN')! as StringValue,
      secret: this.config.get<string>('JWT_SECRET')!,
    });

    await this.logUserService.updateToken(logUser.id, {
      refreshToken: hash('256', newRefreshToken),
    });

    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(userId: string): Promise<void> {
    await this.logUserService.logout(userId);
  }
}
