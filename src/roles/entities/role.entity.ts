import { KairoBaseEntity } from 'src/common/entities/base-entity.entity';
import { User } from 'src/users/entities/user.entity';
import { Column, Entity, OneToMany } from 'typeorm';

@Entity()
export class Role extends KairoBaseEntity {
  @Column({ type: 'varchar' })
  rol: string;

  @OneToMany(() => User, user => user.roleId)
  user: User[];
}
