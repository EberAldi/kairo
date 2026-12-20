import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto } from './dto/LoginDto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from 'src/users/entities/user.entity';
import { DataSource } from 'typeorm';
import { LogUsersService } from 'src/log-users/log-users.service';
import type { StringValue } from 'ms';
import * as bcrypt from 'bcrypt';
import { timingSafeEqual, hash } from 'crypto';
import { compare } from 'bcrypt';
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
      const roleId: string = `${user.role.id}`;
      const tenant: string = `${user.tenant.id}`;

      const payload = { userId, role: roleId, tenant };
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

      return {
        token,
        refreshToken,
        user,
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Error al autenticar');
    }
  }

  async compare(user: User, password: string) {
    return await compare(password, user.password);
  }
  async findByEmail(email: string): Promise<User> {
    return await this.dataSource.transaction(async manager => {
      const user = await manager.findOne(User, {
        where: { email: email },
        relations: ['tenant', 'role'],
      });

      if (!user) throw new NotFoundException('User not found');
      return user;
    });
  }

  async refresh(rawRefreshToken: string) {
    let validar: { userId: string; role: string; tenant: string };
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

    const newPayload = { userId: validar.userId, role: validar.role, tenant: validar.tenant };

    const accessToken = await this.jwtService.signAsync(newPayload, {
      expiresIn: this.config.get<string>('JWT_EXPIRES_IN')! as StringValue,
      secret: this.config.get<string>('JWT_SECRET')!,
    });

    const newRefreshToken = await this.jwtService.signAsync(newPayload, {
      expiresIn: this.config.get<string>('JWT_REFRESH_EXPIRES_IN')! as StringValue,
      secret: this.config.get<string>('JWT_REFRESH_SECRET')!,
    });

    await this.logUserService.updateToken(logUser.id, {
      refreshToken: hash('sha256', newRefreshToken),
    });

    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(userId: string): Promise<void> {
    await this.logUserService.logout(userId);
  }
}
