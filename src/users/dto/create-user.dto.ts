import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { IdempotencyDto } from 'src/common/dto/idempotency.dto';

export class CreateUserDto extends IdempotencyDto {
  @IsString()
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
