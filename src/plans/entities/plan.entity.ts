import { IsDecimal } from 'class-validator';
import { KairoBaseEntity } from 'src/common/entities/base-entity.entity';
import { Tenants } from 'src/tenants/entities/tenants.entity.ts';
import { Column, Entity, OneToMany, OneToOne } from 'typeorm';

@Entity('plan')
export class Plan extends KairoBaseEntity {
  @Column({ type: 'varchar' })
  name: string;

  @IsDecimal()
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({})
  durationDays: number;

  @OneToMany(() => Tenants, Tenants => Tenants.plan)
  tenants: Tenants[];
}
