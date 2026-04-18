import { KairoBaseEntity } from 'src/common/entities/base-entity.entity';
import { Tenants } from 'src/tenants/entities/tenants.entity.ts';
import { User } from 'src/users/entities/user.entity';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';

@Entity()
export class Role extends KairoBaseEntity {
  @Column({ type: 'varchar' })
  rol: string;

  @OneToMany(() => User, user => user.role)
  user: User[];

  @ManyToOne(() => Tenants, tenant => tenant.roles)
  tenant: Tenants;
}
