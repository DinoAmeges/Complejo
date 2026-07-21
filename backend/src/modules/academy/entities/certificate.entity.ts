import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { certificate_status } from '../../../common/enums';
import { Enrollment } from './enrollment.entity';
import { User } from '../../users/user.entity';
import { Course } from './course.entity';

@Entity('certificates')
export class Certificate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'enrollment_id' })
  enrollment_id: string;

  @ManyToOne(() => Enrollment, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'enrollment_id' })
  enrollment: Enrollment;

  @Column({ name: 'user_id' })
  user_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'course_id' })
  course_id: string;

  @ManyToOne(() => Course, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @Column({ name: 'certificate_number', length: 50, unique: true })
  certificate_number: string;

  @Column({ name: 'issued_at', type: 'timestamptz', default: () => 'NOW()' })
  issued_at: Date;

  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expires_at: Date;

  @Column({ type: 'enum', enum: certificate_status, default: certificate_status.ISSUED })
  status: certificate_status;

  @Column({ name: 'pdf_url', type: 'text', nullable: true })
  pdf_url: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
