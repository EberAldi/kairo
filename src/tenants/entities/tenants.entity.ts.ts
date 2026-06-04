import { IsString } from 'class-validator';
import { KairoBaseEntity } from 'src/common/entities/base-entity.entity';
import { Plan } from 'src/plans/entities/plan.entity';
import { Product } from 'src/products/entities/product.entity';
import { Role } from 'src/roles/entities/role.entity';
import { Sale } from 'src/sales/entities/sale.entity';
import { User } from 'src/users/entities/user.entity';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';

@Entity('tenants')
export class Tenants extends KairoBaseEntity {
  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  logo: string;

  @Column({ default: true })
  alerts: boolean;

  @Column()
  uuid: string;

  @OneToMany(() => User, User => User.tenant)
  users: User[];

  @OneToMany(() => Product, Product => Product.tenantId)
  products: Product[];

  @OneToMany(() => Sale, Sale => Sale.tenantId)
  sales: Sale[];

  @ManyToOne(() => Plan, plan => plan.tenants)
  plan: Plan;

  @OneToMany(() => Role, role => role.tenant)
  roles: Role[];
}
