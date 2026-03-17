import { IsString } from 'class-validator';
import { KairoBaseEntity } from 'src/common/entities/base-entity.entity';
import { Product } from 'src/products/entities/product.entity';
import { Sale } from 'src/sales/entities/sale.entity';
import { User } from 'src/users/entities/user.entity';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';

@Entity('tenants')
export class Tenants extends KairoBaseEntity {
  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  logo: string;

  @OneToMany(() => User, User => User.tenantId)
  users: User[];

  @OneToMany(() => Product, Product => Product.tenantId)
  products: Product[];

  @OneToMany(() => Sale, Sale => Sale.tenantId)
  sales: Sale[];
}
