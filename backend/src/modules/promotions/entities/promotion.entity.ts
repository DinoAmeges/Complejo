import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('promotions')
export class Promotion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  discount_percentage: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  discount_amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  minimum_purchase: number;

  @Column({ name: 'start_date', type: 'timestamptz' })
  start_date: Date;

  @Column({ name: 'end_date', type: 'timestamptz' })
  end_date: Date;

  @Column({ name: 'usage_limit', type: 'int', nullable: true })
  usage_limit: number;

  @Column({ name: 'usage_count', type: 'int', default: 0 })
  usage_count: number;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @Column({ name: 'applies_to', length: 50, default: 'all' })
  applies_to: string;

  @Column({ name: 'target_ids', type: 'jsonb', nullable: true })
  target_ids: string[];

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
