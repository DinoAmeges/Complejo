import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { CourseModule } from './course-module.entity';

@Entity('lessons')
export class Lesson {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'module_id' })
  module_id: string;

  @ManyToOne(() => CourseModule, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'module_id' })
  module: CourseModule;

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  content: string;

  @Column({ name: 'video_url', type: 'text', nullable: true })
  video_url: string;

  @Column({ name: 'video_duration', nullable: true })
  video_duration: number;

  @Column({ name: 'document_url', type: 'text', nullable: true })
  document_url: string;

  @Column({ name: 'sort_order', default: 0 })
  sort_order: number;

  @Column({ name: 'is_free', default: false })
  is_free: boolean;

  @Column({ name: 'is_published', default: true })
  is_published: boolean;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
