import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { subscription_status } from '../../../common/enums';
import { StreamingService } from './streaming-service.entity';
import { StreamingAccount } from './streaming-account.entity';
import { User } from '../../users/user.entity';

@Entity('streaming_subscriptions')
export class StreamingSubscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  user_id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'account_id' })
  account_id: string;

  @ManyToOne(() => StreamingAccount)
  @JoinColumn({ name: 'account_id' })
  account: StreamingAccount;

  @Column({ name: 'service_id' })
  service_id: string;

  @ManyToOne(() => StreamingService)
  @JoinColumn({ name: 'service_id' })
  service: StreamingService;

  @Column({ name: 'plan_id', nullable: true })
  plan_id: string;

  @Column({ type: 'enum', enum: subscription_status, default: subscription_status.PENDING })
  status: subscription_status;

  @Column({ name: 'start_date', type: 'timestamptz', nullable: true })
  start_date: Date;

  @Column({ name: 'end_date', type: 'timestamptz', nullable: true })
  end_date: Date;

  @Column({ name: 'original_end_date', type: 'timestamptz', nullable: true })
  original_end_date: Date;

  @Column({ name: 'auto_renew', default: false })
  auto_renew: boolean;

  @Column({ name: 'renewal_count', default: 0 })
  renewal_count: number;

  @Column({ name: 'total_paid', type: 'decimal', precision: 10, scale: 2, default: 0 })
  total_paid: number;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
