# Complejo Alfa - Plataforma de Servicios Digitales Premium

Plataforma web moderna, profesional, escalable y segura para la comercialización de productos y servicios digitales.

## 🚀 Stack Tecnológico

| Capa | Tecnología |
|------|------------|
| **Frontend** | Next.js 14 (App Router) + TypeScript |
| **UI** | shadcn/ui + Tailwind CSS + Framer Motion |
| **Backend** | NestJS + TypeORM |
| **Base de Datos** | PostgreSQL 16 |
| **Caché** | Redis 7 |
| **Colas de Trabajo** | Bull (Redis) |
| **Almacenamiento** | MinIO (S3-compatible) |
| **Proxy** | Nginx |
| **Containerización** | Docker + Docker Compose |

## 📁 Estructura del Proyecto

```
complejo-alfa/
├── frontend/                 # Frontend Next.js
│   ├── src/
│   │   ├── app/             # App Router
│   │   ├── components/      # Componentes React
│   │   ├── lib/             # Utilidades
│   │   └── styles/          # Estilos globales
│   └── package.json
│
├── backend/                  # Backend NestJS
│   ├── src/
│   │   ├── modules/         # Módulos de la aplicación
│   │   ├── core/            # Guards, Interceptors, etc.
│   │   └── common/          # Enums, interfaces compartidas
│   └── package.json
│
├── database/                 # Scripts SQL
│   └── 01-schema.sql        # Esquema completo de la DB
│
├── docker/                   # Configuraciones Docker
│   └── nginx/
│
├── docs/                     # Documentación
│   ├── 01-architecture.md
│   ├── 02-wireframes.md
│   └── 03-design-system.md
│
└── docker-compose.yml
```

## 🛠️ Instalación

### Requisitos Previos

- Node.js 20+
- Docker y Docker Compose
- PostgreSQL 16 (o usar Docker)

### Pasos

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd complejo-alfa
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

4. **Iniciar servicios con Docker**
   ```bash
   docker-compose up -d
   ```

5. **Ejecutar migraciones**
   ```bash
   npm run db:migrate
   ```

6. **Cargar datos de prueba**
   ```bash
   npm run db:seed
   ```

7. **Iniciar desarrollo**
   ```bash
   npm run dev
   ```

## 🌐 URLs

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:3001/api |
| API Docs | http://localhost:3001/api/docs |
| PostgreSQL | localhost:5432 |
| Redis | localhost:6379 |
| MinIO Console | http://localhost:9001 |

## 📦 Módulos

### Panel de Proveedor
- Dashboard con estadísticas
- Gestión de stock de cuentas
- Ventas y reportes
- Historial de movimientos

### Panel Administrativo
- Dashboard completo
- Gestión de clientes
- Gestión de streaming
- Gestión financiera
- Gestión de empleados

### Panel de Academia
- Dashboard de cursos
- Gestión de cursos y módulos
- Gestión de estudiantes
- Certificados

### Panel del Cliente
- Dashboard personal
- Suscripciones streaming
- Cursos inscritos
- Facturas y pagos
- Soporte técnico

## 🔧 Automatizaciones

- ✅ Entrega automática de cuentas
- ✅ Liberación automática de cuentas expiradas
- ✅ Recordatorios de renovación
- ✅ Notificaciones por email
- ✅ Notificaciones in-app
- ✅ Integración Discord
- ✅ Integración Telegram

## 🔒 Seguridad

- JWT Authentication
- Role-based access control (RBAC)
- Password hashing con bcrypt
- Rate limiting
- CORS configuration
- Helmet security headers
- Input validation
- SQL injection prevention
- XSS protection

## 🧪 Pruebas

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📚 Documentación

- [Arquitectura del Sistema](docs/01-architecture.md)
- [Wireframes](docs/02-wireframes.md)
- [Sistema de Diseño](docs/03-design-system.md)

## 📄 Licencia

© 2026 Complejo Alfa. Todos los derechos reservados.
