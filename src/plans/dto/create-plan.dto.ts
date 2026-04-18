import { IsDecimal, IsNumber, IsString } from 'class-validator';

export class CreatePlanDto {
  @IsString()
  name: string;

  @IsDecimal()
  price: number;

  @IsNumber()
  durationDays: number;
}
