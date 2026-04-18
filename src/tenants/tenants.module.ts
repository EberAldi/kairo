import { Module } from '@nestjs/common';
import { TenantsController } from './tenants.controller';
import { TenantsService } from './tenants.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tenants } from './entities/tenants.entity.ts';
import { Product } from 'src/products/entities/product.entity';
import { User } from 'src/users/entities/user.entity';
import { Sale } from 'src/sales/entities/sale.entity';
import { Plan } from 'src/plans/entities/plan.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Tenants, Product, User, Sale, Plan])],
  controllers: [TenantsController],
  providers: [TenantsService],
  exports: [TypeOrmModule],
})
export class TenantsModule {}
