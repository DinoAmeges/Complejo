import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Category } from './category.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  compare_at_price: number;

  @Column({ length: 3, default: 'USD' })
  currency: string;

  @Column({ name: 'sku', length: 100, unique: true, nullable: true })
  sku: string;

  @Column({ name: 'barcode', length: 100, nullable: true })
  barcode: string;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @Column({ name: 'low_stock_threshold', type: 'int', default: 5 })
  low_stock_threshold: number;

  @Column({ name: 'category_id', nullable: true })
  category_id: string;

  @ManyToOne(() => Category, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Column({ name: 'image_url', type: 'text', nullable: true })
  image_url: string;

  @Column({ type: 'jsonb', nullable: true })
  images: string[];

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @Column({ name: 'is_digital', default: false })
  is_digital: boolean;

  @Column({ type: 'jsonb', nullable: true })
  attributes: Record<string, unknown>;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
