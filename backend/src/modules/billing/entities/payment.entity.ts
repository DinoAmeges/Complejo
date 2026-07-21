import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { payment_status, payment_method } from '../../../common/enums';
import { Invoice } from './invoice.entity';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'invoice_id' })
  invoice_id: string;

  @ManyToOne(() => Invoice, (invoice) => invoice.payments)
  @JoinColumn({ name: 'invoice_id' })
  invoice: Invoice;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ length: 3, default: 'USD' })
  currency: string;

  @Column({ type: 'enum', enum: payment_method })
  method: payment_method;

  @Column({ type: 'enum', enum: payment_status, default: payment_status.PENDING })
  status: payment_status;

  @Column({ name: 'transaction_reference', length: 255, nullable: true })
  transaction_reference: string;

  @Column({ name: 'payment_date', type: 'timestamptz', nullable: true })
  payment_date: Date;

  @Column({ name: 'gateway_response', type: 'jsonb', nullable: true })
  gateway_response: Record<string, unknown>;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'refunded_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  refunded_amount: number;

  @Column({ name: 'user_id', nullable: true })
  user_id: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
