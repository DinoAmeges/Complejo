import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

@Entity('streaming_services')
export class StreamingService {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 100, unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'logo_url', type: 'text', nullable: true })
  logo_url: string;

  @Column({ name: 'base_price', type: 'decimal', precision: 10, scale: 2 })
  base_price: number;

  @Column({ length: 3, default: 'USD' })
  currency: string;

  @Column({ name: 'duration_days', default: 30 })
  duration_days: number;

  @Column({ name: 'max_profiles', default: 1 })
  max_profiles: number;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  features: string[];

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @Column({ name: 'sort_order', default: 0 })
  sort_order: number;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
