import { IsDecimal, IsNumber } from 'class-validator';
import { KairoBaseEntity } from 'src/common/entities/base-entity.entity';
import { Product } from 'src/products/entities/product.entity';
import { Sale } from 'src/sales/entities/sale.entity';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';

@Entity('sales_detail')
export class SalesDetail extends KairoBaseEntity {
  @IsNumber()
  @Column()
  quantity: number;

  @IsDecimal()
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  priceUnit: number;

  @IsDecimal()
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalPrice: number;

  @ManyToOne(() => Sale, Sale => Sale.saleDetails)
  sale: Sale;

  @OneToMany(() => Product, Product => Product.salesDetails)
  productId: Product;
}
