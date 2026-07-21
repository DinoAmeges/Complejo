import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('coupons')
export class Coupon {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  code: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  discount_percentage: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  discount_amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  minimum_purchase: number;

  @Column({ name: 'max_uses', type: 'int', nullable: true })
  max_uses: number;

  @Column({ name: 'used_count', type: 'int', default: 0 })
  used_count: number;

  @Column({ name: 'per_user_limit', type: 'int', default: 1 })
  per_user_limit: number;

  @Column({ name: 'start_date', type: 'timestamptz', nullable: true })
  start_date: Date;

  @Column({ name: 'end_date', type: 'timestamptz', nullable: true })
  end_date: Date;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @Column({ type: 'jsonb', nullable: true })
  applicable_product_ids: string[];

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
