import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';

const CREATE_TABLES = [
  `CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    avatar_url TEXT,
    role VARCHAR(20) DEFAULT 'client',
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    last_login_at TIMESTAMPTZ,
    login_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS streaming_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    logo_url TEXT,
    base_price DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    duration_days INT DEFAULT 30,
    max_profiles INT DEFAULT 1,
    features JSONB DEFAULT '[]',
    is_active BOOLEAN DEFAULT true,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS streaming_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_id UUID REFERENCES streaming_services(id),
    plan_id UUID,
    provider_id UUID REFERENCES users(id),
    email VARCHAR(255) NOT NULL,
    password_encrypted TEXT NOT NULL,
    profile_name VARCHAR(100),
    profile_pin VARCHAR(10),
    status VARCHAR(20) DEFAULT 'available',
    purchase_price DECIMAL(10,2),
    selling_price DECIMAL(10,2),
    expires_at TIMESTAMPTZ,
    last_renewed_at TIMESTAMPTZ,
    notes TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS streaming_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    account_id UUID REFERENCES streaming_accounts(id),
    service_id UUID REFERENCES streaming_services(id),
    plan_id UUID,
    status VARCHAR(20) DEFAULT 'pending',
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ,
    original_end_date TIMESTAMPTZ,
    auto_renew BOOLEAN DEFAULT false,
    renewal_count INT DEFAULT 0,
    total_paid DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    type VARCHAR(20) DEFAULT 'info',
    channel VARCHAR(20) DEFAULT 'in_app',
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    is_read BOOLEAN DEFAULT false,
    sent_at TIMESTAMPTZ,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`,
];

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL || 'postgresql://complejoalfa:secure_password_123@localhost:5432/complejo_alfa',
  });

  await dataSource.initialize();
  console.log('Database connected');

  const runner = dataSource.createQueryRunner();

  // Create tables if they don't exist
  for (const sql of CREATE_TABLES) {
    await runner.query(sql);
  }
  console.log('Tables created/verified');

  const adminPassword = await bcrypt.hash('Admin123!', 10);
  await runner.query(
    `INSERT INTO users (email, password_hash, first_name, last_name, role, is_active, is_verified)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (email) DO NOTHING`,
    ['admin@complejoalfa.com', adminPassword, 'Admin', 'General', 'admin', true, true],
  );

  const providerPassword = await bcrypt.hash('Provider123!', 10);
  await runner.query(
    `INSERT INTO users (email, password_hash, first_name, last_name, role, is_active, is_verified)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (email) DO NOTHING`,
    ['provider@complejoalfa.com', providerPassword, 'Proveedor', 'Test', 'provider', true, true],
  );

  const clientPassword = await bcrypt.hash('Client123!', 10);
  await runner.query(
    `INSERT INTO users (email, password_hash, first_name, last_name, role, is_active, is_verified)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (email) DO NOTHING`,
    ['client@complejoalfa.com', clientPassword, 'Cliente', 'Test', 'client', true, true],
  );

  const academyPassword = await bcrypt.hash('Academy123!', 10);
  await runner.query(
    `INSERT INTO users (email, password_hash, first_name, last_name, role, is_active, is_verified)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (email) DO NOTHING`,
    ['academy@complejoalfa.com', academyPassword, 'Academy', 'User', 'employee', true, true],
  );

  const streamingServices = [
    {
      name: 'Netflix',
      slug: 'netflix',
      description: 'Plataforma de streaming con películas, series y documentales.',
      base_price: 15.99,
      duration_days: 30,
      max_profiles: 5,
      features: ['HD', '4K', 'Sin anuncios', 'Descargas offline'],
      sort_order: 1,
    },
    {
      name: 'Disney+',
      slug: 'disney-plus',
      description: 'Contenido de Disney, Pixar, Marvel, Star Wars y National Geographic.',
      base_price: 11.99,
      duration_days: 30,
      max_profiles: 7,
      features: ['HD', '4K', 'Sin anuncios', 'GroupWatch'],
      sort_order: 2,
    },
    {
      name: 'HBO Max',
      slug: 'hbo-max',
      description: 'Series, películas y contenido original de HBO.',
      base_price: 14.99,
      duration_days: 30,
      max_profiles: 5,
      features: ['HD', '4K', 'Sin anuncios', 'Descargas offline'],
      sort_order: 3,
    },
    {
      name: 'Spotify',
      slug: 'spotify',
      description: 'Servicio de música y podcasts con millones de canciones.',
      base_price: 9.99,
      duration_days: 30,
      max_profiles: 1,
      features: ['Música sin anuncios', 'Descargas offline', 'Calidad alta'],
      sort_order: 4,
    },
    {
      name: 'Amazon Prime Video',
      slug: 'amazon-prime-video',
      description: 'Películas, series y contenido original de Amazon.',
      base_price: 12.99,
      duration_days: 30,
      max_profiles: 3,
      features: ['HD', '4K', 'Sin anuncios', 'Descargas offline', 'X-Ray'],
      sort_order: 5,
    },
  ];

  for (const service of streamingServices) {
    await runner.query(
      `INSERT INTO streaming_services (name, slug, description, base_price, currency, duration_days, max_profiles, features, is_active, sort_order, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, $9, NOW(), NOW())
       ON CONFLICT (slug) DO NOTHING`,
      [
        service.name,
        service.slug,
        service.description,
        service.base_price,
        'USD',
        service.duration_days,
        service.max_profiles,
        JSON.stringify(service.features),
        service.sort_order,
      ],
    );
  }

  await dataSource.destroy();
  console.log('Users seeded!');
  console.log('  admin@complejoalfa.com / Admin123!');
  console.log('  provider@complejoalfa.com / Provider123!');
  console.log('  client@complejoalfa.com / Client123!');
  console.log('  academy@complejoalfa.com / Academy123!');
  console.log('Streaming services seeded!');
  console.log('  Netflix ($15.99/mo)');
  console.log('  Disney+ ($11.99/mo)');
  console.log('  HBO Max ($14.99/mo)');
  console.log('  Spotify ($9.99/mo)');
  console.log('  Amazon Prime Video ($12.99/mo)');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
