import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { course_level } from '../../../common/enums';
import { User } from '../../users/user.entity';

@Entity('courses')
export class Course {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'category_id', nullable: true })
  category_id: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number;

  @Column({ name: 'instructor_id', nullable: true })
  instructor_id: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'instructor_id' })
  instructor: User;

  @Column({ type: 'enum', enum: course_level, default: course_level.BEGINNER })
  level: course_level;

  @Column({ name: 'image_url', type: 'text', nullable: true })
  image_url: string;

  @Column({ name: 'is_published', default: false })
  is_published: boolean;

  @Column({ name: 'duration_hours', type: 'decimal', precision: 5, scale: 1, nullable: true })
  duration_hours: number;

  @Column({ name: 'enrolled_count', default: 0 })
  enrolled_count: number;

  @Column({ name: 'max_students', nullable: true })
  max_students: number;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  tags: string[];

  @Column({ type: 'text', nullable: true })
  syllabus: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
