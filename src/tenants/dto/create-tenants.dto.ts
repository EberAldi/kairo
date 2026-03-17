import { IsString } from 'class-validator';

export class CreateTenantsDto {
  @IsString()
  name: string;
}
