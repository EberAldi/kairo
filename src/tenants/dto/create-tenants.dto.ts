import { IsNumber, IsString } from 'class-validator';
import { IdempotencyDto } from 'src/common/dto/idempotency.dto';

export class CreateTenantsDto extends IdempotencyDto {
  @IsString()
  name: string;

  @IsNumber()
  planId: number;
}
