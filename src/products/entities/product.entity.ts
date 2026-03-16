import { IsDecimal, IsJSON, IsNumber, IsString } from 'class-validator';
import { KairoBaseEntity } from 'src/common/entities/base-entity.entity';
import { SalesDetail } from 'src/sales_details/entities/sales_detail.entity';
import { Tenants } from 'src/tenants/entities/tenants.entity.ts';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';

@Entity('Products')
export class Product extends KairoBaseEntity {
  @IsString()
  @Column()
  name: string;

  @IsDecimal()
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @IsNumber()
  @Column()
  stock: number;

  @IsJSON()
  @Column({ type: 'jsonb', nullable: true })
  metaData: Record<string, any>;

  @ManyToOne(() => Tenants, Tenants => Tenants.products)
  tenantId: Tenants;

  @OneToMany(() => SalesDetail, SalesDetail => SalesDetail.productId)
  salesDetails: SalesDetail[];
}
