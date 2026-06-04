import { IsBoolean, IsString } from 'class-validator';

export class FilterTenantsDto {
  @IsString()
  name?: string;

  @IsBoolean()
  isActive?: boolean;
}
