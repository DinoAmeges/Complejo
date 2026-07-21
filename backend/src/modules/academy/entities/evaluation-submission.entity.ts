import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { evaluation_status } from '../../../common/enums';
import { Evaluation } from './evaluation.entity';
import { User } from '../../users/user.entity';
import { Enrollment } from './enrollment.entity';

@Entity('evaluation_submissions')
export class EvaluationSubmission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'evaluation_id' })
  evaluation_id: string;

  @ManyToOne(() => Evaluation, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'evaluation_id' })
  evaluation: Evaluation;

  @Column({ name: 'user_id' })
  user_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'enrollment_id' })
  enrollment_id: string;

  @ManyToOne(() => Enrollment, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'enrollment_id' })
  enrollment: Enrollment;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  answers: Record<string, any>;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  score: number;

  @Column({ type: 'enum', enum: evaluation_status, default: evaluation_status.PENDING })
  status: evaluation_status;

  @Column({ name: 'attempt_number', default: 1 })
  attempt_number: number;

  @Column({ name: 'started_at', type: 'timestamptz', default: () => 'NOW()' })
  started_at: Date;

  @Column({ name: 'submitted_at', type: 'timestamptz', nullable: true })
  submitted_at: Date;

  @Column({ name: 'graded_at', type: 'timestamptz', nullable: true })
  graded_at: Date;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
