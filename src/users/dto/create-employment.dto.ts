import { IsEmail, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { CreateUserDto } from './create-user.dto';
import { Type } from 'class-transformer';
export class CreateEmplymentDto extends CreateUserDto {
  @IsNotEmpty()
  @IsNumber()
  role: number;
}
