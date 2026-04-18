import { Module } from '@nestjs/common';
import { PlansService } from './plans.service';
import { PlansController } from './plans.controller';
import { Tenants } from 'src/tenants/entities/tenants.entity.ts';
import { Plan } from './entities/plan.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Tenants, Plan])],
  controllers: [PlansController],
  providers: [PlansService],
})
export class PlansModule {}
