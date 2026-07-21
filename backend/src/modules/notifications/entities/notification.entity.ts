import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { notification_type, notification_channel } from '../../../common/enums';
import { User } from '../../users/user.entity';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  user_id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'enum', enum: notification_type, default: notification_type.INFO })
  type: notification_type;

  @Column({ type: 'enum', enum: notification_channel, default: notification_channel.IN_APP })
  channel: notification_channel;

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'jsonb', nullable: true })
  data: Record<string, unknown>;

  @Column({ name: 'is_read', default: false })
  is_read: boolean;

  @Column({ name: 'sent_at', type: 'timestamptz', nullable: true })
  sent_at: Date;

  @Column({ name: 'read_at', type: 'timestamptz', nullable: true })
  read_at: Date;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;
}
