import { Module } from '@nestjs/common';
import { SalesDetailsService } from './sales_details.service';
import { SalesDetailsController } from './sales_details.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SalesDetail } from './entities/sales_detail.entity';
import { Tenants } from 'src/tenants/entities/tenants.entity.ts';
import { Product } from 'src/products/entities/product.entity';
import { Sale } from 'src/sales/entities/sale.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SalesDetail, Tenants, Product, Sale])],
  controllers: [SalesDetailsController],
  providers: [SalesDetailsService],
  exports: [TypeOrmModule],
})
export class SalesDetailsModule {}
