import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class IdempotencyDto {
  @IsString()
  @IsNotEmpty()
  key: string;
}
