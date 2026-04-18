import { IsDecimal } from 'class-validator';
import { KairoBaseEntity } from 'src/common/entities/base-entity.entity';
import { SalesDetail } from 'src/sales_details/entities/sales_detail.entity';
import { Tenants } from 'src/tenants/entities/tenants.entity.ts';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';

@Entity('sales')
export class Sale extends KairoBaseEntity {
  @IsDecimal()
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @ManyToOne(() => Tenants, Tenants => Tenants.sales)
  tenantId: Tenants;

  @ManyToOne(() => SalesDetail, SalesDetail => SalesDetail.sale)
  saleDetails: SalesDetail[];
}
