import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { account_status } from '../../../common/enums';
import { StreamingService } from './streaming-service.entity';
import { User } from '../../users/user.entity';

@Entity('streaming_accounts')
export class StreamingAccount {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'service_id' })
  service_id: string;

  @ManyToOne(() => StreamingService)
  @JoinColumn({ name: 'service_id' })
  service: StreamingService;

  @Column({ name: 'plan_id', nullable: true })
  plan_id: string;

  @Column({ name: 'provider_id', nullable: true })
  provider_id: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'provider_id' })
  provider: User;

  @Column({ length: 255 })
  email: string;

  @Column({ name: 'password_encrypted', type: 'text' })
  password_encrypted: string;

  @Column({ name: 'profile_name', type: 'varchar', length: 100, nullable: true })
  profile_name: string | null;

  @Column({ name: 'profile_pin', type: 'varchar', length: 10, nullable: true })
  profile_pin: string | null;

  @Column({ type: 'enum', enum: account_status, default: account_status.AVAILABLE })
  status: account_status;

  @Column({ name: 'purchase_price', type: 'decimal', precision: 10, scale: 2, nullable: true })
  purchase_price: number;

  @Column({ name: 'selling_price', type: 'decimal', precision: 10, scale: 2, nullable: true })
  selling_price: number;

  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expires_at: Date;

  @Column({ name: 'last_renewed_at', type: 'timestamptz', nullable: true })
  last_renewed_at: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  metadata: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
