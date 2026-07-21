import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ticket_status, ticket_priority } from '../../../common/enums';
import { User } from '../../users/user.entity';

@Entity('support_tickets')
export class Ticket {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'ticket_number', length: 50, unique: true })
  ticket_number: string;

  @Column({ name: 'user_id' })
  user_id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'assigned_to', nullable: true })
  assigned_to: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assigned_to' })
  assignee: User;

  @Column({ length: 255 })
  subject: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'enum', enum: ticket_status, default: ticket_status.OPEN })
  status: ticket_status;

  @Column({ type: 'enum', enum: ticket_priority, default: ticket_priority.MEDIUM })
  priority: ticket_priority;

  @Column({ length: 100, nullable: true })
  category: string;

  @Column({ name: 'related_type', length: 50, nullable: true })
  related_type: string;

  @Column({ name: 'related_id', nullable: true })
  related_id: string;

  @Column({ name: 'resolved_at', type: 'timestamptz', nullable: true })
  resolved_at: Date;

  @Column({ name: 'closed_at', type: 'timestamptz', nullable: true })
  closed_at: Date;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
