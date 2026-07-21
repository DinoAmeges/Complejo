import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  url: process.env.DATABASE_URL || 'postgresql://complejoalfa:secure_password_123@localhost:5432/complejo_alfa',
  synchronize: true,
  logging: process.env.NODE_ENV === 'development',
}));
