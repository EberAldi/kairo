import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail()
  @ApiProperty({ example: 'juan@empresa.com' })
  email: string;

  @IsString()
  @ApiProperty({ description: 'contraseña del usuario' })
  password: string;
}
