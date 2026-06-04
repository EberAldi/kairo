import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BaseEntity } from 'typeorm';
export abstract class KairoBaseEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column(Type => Date)
  @CreateDateColumn({ name: 'created_at' })
  crearedAt: Date;

  @Column(Type => Date)
  @UpdateDateColumn({ name: 'update_at' })
  updateAt: Date;

  @Column(Type => Date)
  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;

  @Column()
  key: string;

  @Column({ default: true })
  isActive: boolean;
}
