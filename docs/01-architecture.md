# Complejo Alfa - Arquitectura del Sistema

## 1. Visión General

Plataforma SaaS modular para la comercialización de productos y servicios digitales, compuesta por:
- **Frontend**: Next.js 14+ (App Router) con TypeScript
- **Backend**: NestJS (Node.js) con TypeScript
- **Base de Datos**: PostgreSQL 16
- **Caché**: Redis 7
- **Cola de Trabajos**: Bull (Redis)
- **Almacenamiento**: MinIO (S3-compatible) / AWS S3
- **Containerización**: Docker + Docker Compose
- **Reverse Proxy**: Nginx
- **Monitoreo**: Prometheus + Grafana (opcional)

---

## 2. Arquitectura de Microservicios Modulares

```
┌─────────────────────────────────────────────────────────┐
│                      CLIENTES                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐ │
│  │ Website  │  │ Panel    │  │ Panel    │  │ Panel  │ │
│  │ Público  │  │ Admin    │  │ Proveedor│  │Cliente │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └───┬────┘ │
│       └──────────────┴──────────────┴────────────┘      │
└─────────────────────────┬───────────────────────────────┘
                          │ HTTPS / WebSocket
┌─────────────────────────┴───────────────────────────────┐
│                    API GATEWAY (Nginx)                   │
│              Rate Limiting / SSL / Load Balancing        │
└─────────────────────────┬───────────────────────────────┘
                          │
┌─────────────────────────┴───────────────────────────────┐
│                   NESTJS BACKEND                         │
│  ┌────────────────────────────────────────────────────┐ │
│  │                 Core Modules                        │ │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐          │ │
│  │  │   Auth   │ │   User   │ │  Billing │          │ │
│  │  │  Module  │ │  Module  │ │  Module  │          │ │
│  │  └──────────┘ └──────────┘ └──────────┘          │ │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐          │ │
│  │  │ Streaming│ │ Academy  │ │  notify  │          │ │
│  │  │  Module  │ │  Module  │ │  Module  │          │ │
│  │  └──────────┘ └──────────┘ └──────────┘          │ │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐          │ │
│  │  │ Provider │ │Financial │ │ Analytics│          │ │
│  │  │  Module  │ │  Module  │ │  Module  │          │ │
│  │  └──────────┘ └──────────┘ └──────────┘          │ │
│  └────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────┐ │
│  │              Integration Layer                      │ │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ │ │
│  │  │ Discord │ │Telegram │ │WhatsApp │ │  SMTP   │ │ │
│  │  │  Bot    │ │  Bot    │ │  API    │ │  Mail   │ │ │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ │ │
│  └────────────────────────────────────────────────────┘ │
└───────────┬──────────────┬──────────────┬───────────────┘
            │              │              │
┌───────────┴───┐  ┌───────┴──────┐  ┌───┴───────────────┐
│  PostgreSQL   │  │    Redis     │  │  Object Storage   │
│   (Primary    │  │   (Cache +   │  │  (MinIO / S3)     │
│    + Replica) │  │    Queues)   │  │  (Archivos/Media) │
└───────────────┘  └──────────────┘  └───────────────────┘
```

---

## 3. Arquitectura del Backend (NestJS)

### 3.1 Principios de Diseño

- **Clean Architecture**: Separación en capas (Domain, Application, Infrastructure, Presentation)
- **SOLID**: Cada módulo sigue los principios SOLID
- **DRY**: Reutilización de componentes y lógica común
- **KISS**: Implementaciones simples y directas
- **CQRS (opcional)**: Para módulos de alta complejidad (ventas, finanzas)

### 3.2 Estructura de Módulos

```
backend/
├── src/
│   ├── core/                    # Núcleo compartido
│   │   ├── decorators/          # Decoradores personalizados
│   │   ├── filters/             # Filtros de excepciones
│   │   ├── guards/              # Guards de autenticación/autorización
│   │   ├── interceptors/        # Interceptors (logging, transform)
│   │   ├── middleware/          # Middleware (rate-limit, cors)
│   │   ├── pipes/               # Pipes de validación
│   │   ├── interfaces/          # Interfaces compartidas
│   │   └── constants/           # Constantes globales
│   │
│   ├── modules/
│   │   ├── auth/                # Autenticación y Autorización
│   │   │   ├── auth.module.ts
│   │   │   ├── strategies/      # JWT, Local, Google, etc.
│   │   │   ├── guards/         # JwtAuthGuard, RolesGuard
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   └── dto/
│   │   │
│   │   ├── users/               # Gestión de Usuarios
│   │   │   ├── entities/
│   │   │   ├──dto/
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   └── repositories/
│   │   │
│   │   ├── streaming/           # Gestión de Cuentas Streaming
│   │   │   ├── entities/
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── providers/       # Proveedores de cuentas
│   │   │   └── automation/      # Entrega automática, expiración
│   │   │
│   │   ├── academy/             # Plataforma Educativa
│   │   │   ├── entities/
│   │   │   ├── courses/
│   │   │   ├── modules/
│   │   │   ├── lessons/
│   │   │   ├── evaluations/
│   │   │   └── certificates/
│   │   │
│   │   ├── billing/             # Facturación y Pagos
│   │   │   ├── entities/
│   │   │   ├── invoices/
│   │   │   ├── payments/
│   │   │   ├── refunds/
│   │   │   └── gateways/       # Pasarelas de pago
│   │   │
│   │   ├── financial/           # Gestión Financiera
│   │   │   ├── entities/
│   │   │   ├── income/
│   │   │   ├── expenses/
│   │   │   ├── reports/
│   │   │   └── cashflow/
│   │   │
│   │   ├── notifications/       # Sistema de Notificaciones
│   │   │   ├── channels/        # Email, Push, SMS, In-App
│   │   │   ├── templates/
│   │   │   └── queue/           # Bull queues
│   │   │
│   │   ├── integrations/        # Integraciones Externas
│   │   │   ├── discord/
│   │   │   ├── telegram/
│   │   │   ├── whatsapp/
│   │   │   └── smtp/
│   │   │
│   │   ├── analytics/           # Estadísticas y Reportes
│   │   │   ├── dashboard/
│   │   │   ├── reports/
│   │   │   └── exports/         # PDF, Excel
│   │   │
│   │   ├── support/             # Sistema de Soporte
│   │   │   ├── tickets/
│   │   │   └── chat/
│   │   │
│   │   └── config/              # Configuración del Sistema
│   │       ├── entities/
│   │       └── services/
│   │
│   ├── common/                  # Utilidades compartidas
│   │   ├── dto/
│   │   ├── entities/
│   │   ├── helpers/
│   │   ├── enums/
│   │   └── utils/
│   │
│   └── config/                  # Configuración de la app
│       ├── database.config.ts
│       ├── redis.config.ts
│       ├── mail.config.ts
│       └── app.config.ts
│
├── test/
├── docker/
└── package.json
```

### 3.3 Patrón de Repositorio

Cada módulo utiliza el patrón de repositorio para abstraer el acceso a datos:

```typescript
// Ejemplo: Streaming Module
interface IStreamingAccountRepository {
  findAvailable(categoryId: string): Promise<StreamingAccount>;
  reserve(accountId: string, userId: string): Promise<StreamingAccount>;
  release(accountId: string): Promise<void>;
  findExpiringSoon(days: number): Promise<StreamingAccount[]>;
}
```

---

## 4. Arquitectura del Frontend (Next.js)

### 4.1 Estructura

```
frontend/
├── src/
│   ├── app/                     # App Router (Next.js 14+)
│   │   ├── (public)/            # Rutas públicas
│   │   │   ├── page.tsx         # Landing page
│   │   │   ├── about/
│   │   │   ├── services/
│   │   │   ├── contact/
│   │   │   └── pricing/
│   │   │
│   │   ├── (auth)/              # Rutas de autenticación
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── forgot-password/
│   │   │
│   │   ├── (dashboard)/         # Rutas autenticadas
│   │   │   ├── client/          # Panel del Cliente
│   │   │   │   ├── streaming/
│   │   │   │   ├── academy/
│   │   │   │   ├── invoices/
│   │   │   │   └── support/
│   │   │   │
│   │   │   ├── provider/        # Panel de Proveedor
│   │   │   │   ├── dashboard/
│   │   │   │   ├── accounts/
│   │   │   │   ├── sales/
│   │   │   │   └── reports/
│   │   │   │
│   │   │   ├── admin/           # Panel Administrativo
│   │   │   │   ├── dashboard/
│   │   │   │   ├── clients/
│   │   │   │   ├── sales/
│   │   │   │   ├── streaming/
│   │   │   │   ├── academy/
│   │   │   │   ├── financial/
│   │   │   │   ├── employees/
│   │   │   │   └── settings/
│   │   │   │
│   │   │   └── academy-admin/   # Panel Academia
│   │   │       ├── dashboard/
│   │   │       ├── courses/
│   │   │       ├── students/
│   │   │       └── certificates/
│   │   │
│   │   └── api/                 # API Routes (si se necesita)
│   │
│   ├── components/
│   │   ├── ui/                  # Componentes base (shadcn/ui)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── table.tsx
│   │   │   └── ...
│   │   │
│   │   ├── layout/              # Layout components
│   │   │   ├── header.tsx
│   │   │   ├── sidebar.tsx
│   │   │   ├── footer.tsx
│   │   │   └── dashboard-layout.tsx
│   │   │
│   │   ├── landing/             # Componentes de la landing
│   │   │   ├── hero.tsx
│   │   │   ├── services.tsx
│   │   │   ├── testimonials.tsx
│   │   │   ├── stats.tsx
│   │   │   ├── faq.tsx
│   │   │   └── contact.tsx
│   │   │
│   │   ├── dashboard/           # Componentes de paneles
│   │   │   ├── charts/
│   │   │   ├── tables/
│   │   │   ├── cards/
│   │   │   └── forms/
│   │   │
│   │   └── shared/              # Componentes reutilizables
│   │       ├── data-table.tsx
│   │       ├── stat-card.tsx
│   │       ├── page-header.tsx
│   │       └── loading-states.tsx
│   │
│   ├── hooks/                   # Custom React hooks
│   ├── lib/                     # Utilidades
│   │   ├── api.ts               # API client
│   │   ├── utils.ts
│   │   └── validations.ts
│   │
│   ├── stores/                  # Zustand stores
│   ├── types/                   # TypeScript types
│   └── styles/                  # Estilos globales
│       └── globals.css
│
├── public/
├── tailwind.config.ts
├── next.config.ts
└── package.json
```

### 4.2 Stack Frontend

- **Framework**: Next.js 14+ (App Router, Server Components)
- **UI Library**: shadcn/ui + Radix UI
- **Styling**: Tailwind CSS 3.4+
- **State Management**: Zustand + React Query (TanStack Query)
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts / Chart.js
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Tables**: TanStack Table

---

## 5. Modelo de Base de Datos

### 5.1 Diagrama ER (Resumen)

Ver `database/01-schema.sql` para el esquema completo.

### 5.2 Entidades Principales

| Entidad | Descripción |
|---------|-------------|
| `users` | Usuarios del sistema (clientes, admins, proveedores, empleados) |
| `roles` | Roles del sistema (admin, provider, client, employee) |
| `permissions` | Permisos granulares |
| `user_roles` | Relación usuario-rol |
| `streaming_services` | Servicios de streaming disponibles (Netflix, Disney+, etc.) |
| `streaming_accounts` | Cuentas de streaming (inventario) |
| `streaming_subscriptions` | Suscripciones de clientes |
| `courses` | Cursos de la academia |
| `course_modules` | Módulos de cursos |
| `lessons` | Clases/lecciones |
| `enrollments` | Inscripciones de estudiantes |
| `lesson_progress` | Progreso de lecciones |
| `evaluations` | Evaluaciones |
| `evaluation_submissions` | Respuestas de evaluaciones |
| `certificates` | Certificados emitidos |
| `invoices` | Facturas |
| `payments` | Pagos |
| `support_tickets` | Tickets de soporte |
| `notifications` | Notificaciones |
| `audit_logs` | Logs de auditoría |
| `system_config` | Configuración del sistema |

---

## 6. Autenticación y Seguridad

### 6.1 Flujo de Autenticación

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Login   │────▶│  Verify  │────▶│  JWT     │────▶│  Access  │
│  Request │     │  Credentials│   │  Token   │     │  Granted │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
                       │
                       ▼
                ┌──────────┐
                │  2FA     │ (opcional)
                │  Verify  │
                └──────────┘
```

### 6.2 Medidas de Seguridad

1. **JWT Tokens**: Access token (15min) + Refresh token (7d)
2. **Password Hashing**: bcrypt con salt rounds 12
3. **Rate Limiting**: 100 req/min por IP, 10 req/min para auth
4. **CSRF Protection**: Tokens CSRF en formularios
5. **XSS Protection**: Helmet.js + sanitización de inputs
6. **SQL Injection**: TypeORM query builder (parametrizado)
7. **2FA**: TOTP (Google Authenticator)
8. **Audit Logs**: Registro de todas las acciones importantes
9. **Encryption**: AES-256 para datos sensibles
10. **CORS**: Configuración estricta de orígenes permitidos

---

## 7. Sistema de Automatizaciones

### 7.1 Colas de Trabajo (Bull + Redis)

```
┌─────────────────────────────────────────────────────┐
│                  BULL QUEUES                         │
├─────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐          │
│  │  account-       │  │  subscription-  │          │
│  │  delivery       │  │  expiration     │          │
│  └─────────────────┘  └─────────────────┘          │
│  ┌─────────────────┐  ┌─────────────────┐          │
│  │  notification-  │  │  payment-       │          │
│  │  email          │  │  processing     │          │
│  └─────────────────┘  └─────────────────┘          │
│  ┌─────────────────┐  ┌─────────────────┐          │
│  │  renewal-       │  │  report-        │          │
│  │  reminder       │  │  generation     │          │
│  └─────────────────┘  └─────────────────┘          │
│  ┌─────────────────┐                               │
│  │  cleanup-       │                               │
│  │  expired        │                               │
│  └─────────────────┘                               │
└─────────────────────────────────────────────────────┘
```

### 7.2 Procesos Automatizados

| Proceso | Trigger | Acción |
|---------|---------|--------|
| Entrega de cuenta | Pago confirmado | Buscar cuenta libre → Reservar → Entregar → Notificar |
| Expiración de cuenta | Cron job diario | Verificar cuentas por vencer → Liberar → Notificar |
| Recordatorio de renovación | Cron job diario | Enviar aviso 3, 7, 1 días antes de vencer |
| Facturación | After payment | Generar factura → Enviar por email |
| Limpieza de datos | Cron job semanal | Eliminar datos obsoletos, optimizar tablas |

---

## 8. Integraciones

### 8.1 Arquitectura de Integraciones

```typescript
// Interface base para todas las integraciones
interface IIntegrationProvider {
  name: string;
  initialize(config: IntegrationConfig): Promise<void>;
  send(notification: Notification): Promise<DeliveryResult>;
  verify(): Promise<boolean>;
}

// Implementaciones
class DiscordIntegration implements IIntegrationProvider { ... }
class TelegramIntegration implements IIntegrationProvider { ... }
class WhatsAppIntegration implements IIntegrationProvider { ... }
class SmtpIntegration implements IIntegrationProvider { ... }
```

### 8.2 Webhooks

El sistema expone webhooks para:
- Confirmación de pagos
- Actualizaciones de estado
- Eventos de streaming
- Notificaciones de academia

---

## 9. Escalabilidad

### 9.1 Estrategia de Escalado

1. **Horizontal**: Múltiples instancias del backend detrás de Nginx
2. **Vertical**: Optimización de queries e índices
3. **Caché**: Redis para datos frecuentemente consultados
4. **CDN**: Para assets estáticos del frontend
5. **Database**: Read replicas para PostgreSQL
6. **Queue Workers**: Workers separados para Bull queues

### 9.2 Métricas Clave

- Tiempo de respuesta API: < 200ms (p95)
- Tiempo de carga de página: < 2s (p95)
- Disponibilidad: 99.9%
- Concurrent users: 10,000+

---

## 10. Pipeline de Desarrollo

```
Feature Branch → PR → Code Review → CI Tests → Merge → Staging → Production
```

### 10.1 CI/CD

- **CI**: GitHub Actions
- **Tests**: Jest (unit) + Supertest (e2e) + Playwright (frontend)
- **Linting**: ESLint + Prettier
- **Type Checking**: TypeScript strict mode
- **Deployment**: Docker → Docker Compose / Kubernetes
