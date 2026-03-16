import { IsEmail, IsEnum, IsString } from 'class-validator';
import { KairoBaseEntity } from 'src/common/entities/base-entity.entity';
import { RoleEnum } from '../enums/role-enum';
import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';
import { Tenants } from 'src/tenants/entities/tenants.entity.ts';

@Entity('User')
export class User extends KairoBaseEntity {
  @IsEmail()
  @Column()
  email: string;

  @IsString()
  @Column()
  password: string;

  @IsEnum({ enum: RoleEnum })
  @Column()
  role: RoleEnum;

  @ManyToOne(() => Tenants, Tenants => Tenants.users)
  tenantId: Tenants;
}
