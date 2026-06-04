import { IsEmail, IsEnum, IsString } from 'class-validator';
import { KairoBaseEntity } from 'src/common/entities/base-entity.entity';
import { RoleEnum } from '../enums/role-enum';
import { Column, Entity, Index, JoinColumn, JoinTable, ManyToOne, OneToMany } from 'typeorm';
import { Tenants } from 'src/tenants/entities/tenants.entity.ts';
import { Role } from 'src/roles/entities/role.entity';

@Entity('user')
@Index(['email'], {
  unique: true,
  where: `"deleted_at" IS NULL`,
})
export class User extends KairoBaseEntity {
  @IsEmail()
  @Column({ unique: true })
  email: string;

  @IsString()
  @Column()
  password: string;

  @IsEnum({ enum: RoleEnum })
  @Column()
  role_name: RoleEnum;

  @Column({ nullable: true })
  clientStripeId: string;

  @ManyToOne(() => Role, role => role.user)
  role: Role;

  @ManyToOne(() => Tenants, Tenants => Tenants.users)
  tenant: Tenants;
}
