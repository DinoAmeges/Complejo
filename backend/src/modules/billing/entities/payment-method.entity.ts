import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { payment_method } from '../../../common/enums';
import { User } from '../../users/user.entity';

@Entity('payment_methods')
export class PaymentMethod {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  user_id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'enum', enum: payment_method })
  type: payment_method;

  @Column({ name: 'display_name', length: 100 })
  display_name: string;

  @Column({ name: 'card_last_four', length: 4, nullable: true })
  card_last_four: string;

  @Column({ name: 'card_brand', length: 20, nullable: true })
  card_brand: string;

  @Column({ name: 'expiry_month', length: 2, nullable: true })
  expiry_month: string;

  @Column({ name: 'expiry_year', length: 4, nullable: true })
  expiry_year: string;

  @Column({ name: 'is_default', default: false })
  is_default: boolean;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @Column({ name: 'token_reference', length: 255, nullable: true })
  token_reference: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
