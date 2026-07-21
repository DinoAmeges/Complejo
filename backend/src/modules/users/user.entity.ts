import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true, nullable: true })
  username: string;

  @Column({ length: 255, unique: true })
  email: string;

  @Column({ name: 'password_hash', length: 255 })
  password_hash: string;

  @Column({ name: 'first_name', length: 100 })
  first_name: string;

  @Column({ name: 'last_name', length: 100 })
  last_name: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ name: 'phone_verified', default: false })
  phone_verified: boolean;

  @Column({ name: 'email_verified', default: false })
  email_verified: boolean;

  @Column({ name: 'avatar_url', type: 'text', nullable: true })
  avatar_url: string;

  @Column({ type: 'varchar', length: 20, default: 'client' })
  role: string;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @Column({ name: 'is_verified', default: false })
  is_verified: boolean;

  @Column({ name: 'two_factor_enabled', default: false })
  two_factor_enabled: boolean;

  @Column({ name: 'two_factor_secret', type: 'varchar', length: 255, nullable: true })
  two_factor_secret: string | null;

  @Column({ name: 'connected_providers', type: 'text', nullable: true })
  connected_providers: string | null;

  @Column({ name: 'last_login_at', type: 'timestamptz', nullable: true })
  last_login_at: Date;

  @Column({ name: 'login_count', default: 0 })
  login_count: number;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
