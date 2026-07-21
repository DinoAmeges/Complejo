import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { invoice_status } from '../../../common/enums';
import { User } from '../../users/user.entity';
import { Payment } from './payment.entity';

@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'invoice_number', length: 50, unique: true })
  invoice_number: string;

  @Column({ type: 'enum', enum: invoice_status, default: invoice_status.DRAFT })
  status: invoice_status;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  tax: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @Column({ length: 3, default: 'USD' })
  currency: string;

  @Column({ name: 'due_date', type: 'timestamptz', nullable: true })
  due_date: Date;

  @Column({ name: 'issued_date', type: 'timestamptz', nullable: true })
  issued_date: Date;

  @Column({ name: 'paid_date', type: 'timestamptz', nullable: true })
  paid_date: Date;

  @Column({ name: 'user_id' })
  user_id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'related_entity_type', length: 50, nullable: true })
  related_entity_type: string;

  @Column({ name: 'related_entity_id', nullable: true })
  related_entity_id: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown>;

  @OneToMany(() => Payment, (payment) => payment.invoice)
  payments: Payment[];

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
