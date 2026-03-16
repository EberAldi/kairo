import { Module } from '@nestjs/common';
import { SalesService } from './sales.service';
import { SalesController } from './sales.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tenants } from 'src/tenants/entities/tenants.entity.ts';
import { Sale } from './entities/sale.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Sale, Tenants])],
  controllers: [SalesController],
  providers: [SalesService],
  exports: [TypeOrmModule],
})
export class SalesModule {}
