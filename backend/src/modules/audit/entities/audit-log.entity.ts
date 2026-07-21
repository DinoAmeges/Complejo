import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/user.entity';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', nullable: true })
  user_id: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ length: 50 })
  action: string;

  @Column({ length: 100 })
  entity: string;

  @Column({ name: 'entity_id', nullable: true })
  entity_id: string;

  @Column({ type: 'jsonb', nullable: true })
  old_values: Record<string, unknown>;

  @Column({ type: 'jsonb', nullable: true })
  new_values: Record<string, unknown>;

  @Column({ name: 'ip_address', length: 45, nullable: true })
  ip_address: string;

  @Column({ name: 'user_agent', type: 'text', nullable: true })
  user_agent: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'request_method', length: 10, nullable: true })
  request_method: string;

  @Column({ name: 'request_url', type: 'text', nullable: true })
  request_url: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;
}
