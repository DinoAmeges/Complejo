# Complejo Alfa - Wireframes

## Índice

1. [Landing Page (Pública)](#1-landing-page)
2. [Autenticación](#2-autenticación)
3. [Panel del Cliente](#3-panel-del-cliente)
4. [Panel de Proveedor](#4-panel-de-proveedor)
5. [Panel Administrativo](#5-panel-administrativo)
6. [Panel de Academia](#6-panel-de-academia)

---

## 1. Landing Page

### 1.1 Estructura General

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER (Fixed)                                                 │
│  [Logo]  [Servicios ▼]  [Nosotros]  [Precios]  [Contacto]     │
│                                    [Iniciar Sesión] [Registrarse]│
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  HERO SECTION                                                   │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │                                                           │ │
│  │     COMPLEJO ALFA                                         │ │
│  │     "Tu plataforma de servicios digitales premium"        │ │
│  │                                                           │ │
│  │     [Explorar Servicios]  [Contactar Ahora]              │ │
│  │                                                           │ │
│  │     [Animación/Video de fondo o partículas]              │ │
│  │                                                           │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
│  TRUST BAND                                                     │
│  [✓ 500+ Clientes]  [✓ 24/7 Soporte]  [✓ Entrega Instantánea] │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SERVICIOS SECTION                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │ [Icon]   │  │ [Icon]   │  │ [Icon]   │  │ [Icon]   │      │
│  │ Hosting  │  │Streaming │  │ Academia │  │ Pronóst. │      │
│  │ Desc.    │  │ Desc.    │  │ Desc.    │  │ Desc.    │      │
│  │ [Ver +]  │  │ [Ver +]  │  │ [Ver +]  │  │ [Ver +]  │      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │ [Icon]   │  │ [Icon]   │  │ [Icon]   │  │ [Icon]   │      │
│  │ Recargas │  │ Avícola  │  │ Agente   │  │ Otros    │      │
│  │ Desc.    │  │ Desc.    │  │ Desc.    │  │ Desc.    │      │
│  │ [Ver +]  │  │ [Ver +]  │  │ [Ver +]  │  │ [Ver +]  │      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  POR QUÉ ELEGIRNOS                                              │
│  ┌─────────────────────┐  ┌─────────────────────┐             │
│  │ ⚡ Atención Rápida   │  │ 🔒 Seguridad        │             │
│  └─────────────────────┘  └─────────────────────┘             │
│  ┌─────────────────────┐  ┌─────────────────────┐             │
│  │ 🎯 Soporte 24/7     │  │ ✅ Garantía          │             │
│  └─────────────────────┘  └─────────────────────┘             │
│  ┌─────────────────────┐  ┌─────────────────────┐             │
│  │ 🚀 Entrega Auto.    │  │ 💳 Pagos Seguros     │             │
│  └─────────────────────┘  └─────────────────────┘             │
│  ┌─────────────────────┐  ┌─────────────────────┐             │
│  │ 🏢 Plataforma Propia│  │ 🤝 Proveedores      │             │
│  └─────────────────────┘  └─────────────────────┘             │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  TESTIMONIOS                                                    │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  [<]  ┌─────────────────────────────────────┐  [>]         ││
│  │       │ [Foto] Juan Pérez  ⭐⭐⭐⭐⭐         │              ││
│  │       │ "Excelente servicio, muy profesional"│              ││
│  │       └─────────────────────────────────────┘              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ESTADÍSTICAS (Counter Animation)                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │  1,200+  │  │   50+    │  │  5,000+  │  │    5     │      │
│  │ Clientes │  │ Servicios│  │  Ventas  │  │  Años    │      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FAQ (Acordeón)                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ ▶ ¿Cómo funciona el servicio de streaming?                ││
│  │ ▶ ¿Qué métodos de pago aceptan?                           ││
│  │ ▶ ¿Cuánto tarda la entrega?                                ││
│  │ ▶ ¿Ofrecen garantía?                                       ││
│  │ ▶ ¿Cómo puedo contactarlos?                                ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  CONTACTO                                                       │
│  ┌──────────────────────┐  ┌────────────────────────────────┐  │
│  │  Formulario          │  │  Contacto Directo              │  │
│  │  [Nombre]            │  │  📱 WhatsApp                   │  │
│  │  [Email]             │  │  💬 Discord                    │  │
│  │  [Asunto]            │  │  ✈️ Telegram                   │  │
│  │  [Mensaje]           │  │  📘 Facebook                   │  │
│  │  [Enviar]            │  │  📷 Instagram                  │  │
│  └──────────────────────┘  └────────────────────────────────┘  │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FOOTER                                                         │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ [Logo]     [Servicios]  [Empresa]   [Legal]   [Social]    ││
│  │             Streaming    Sobre       Términos  [FB] [IG]   ││
│  │             Hosting      Equipo      Privacidad [TW] [DC]  ││
│  │             Academia     Carreras    Cookies              ││
│  │                                                                 ││
│  │ © 2026 Complejo Alfa. Todos los derechos reservados.        ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Autenticación

### 2.1 Login

```
┌─────────────────────────────────────────┐
│  [Logo]                                 │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │                                   │  │
│  │  Iniciar Sesión                   │  │
│  │                                   │  │
│  │  [📧 Email         ]             │  │
│  │  [🔑 Contraseña    ]             │  │
│  │                                   │  │
│  │  ☐ Recordarme    ¿Olvidaste?     │  │
│  │                                   │  │
│  │  [     Iniciar Sesión     ]      │  │
│  │                                   │  │
│  │  ── o ──                          │  │
│  │                                   │  │
│  │  [Continuar con Google]          │  │
│  │                                   │  │
│  │  ¿No tienes cuenta? [Regístrate] │  │
│  │                                   │  │
│  └───────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

### 2.2 Registro

```
┌─────────────────────────────────────────┐
│  [Logo]                                 │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │                                   │  │
│  │  Crear Cuenta                     │  │
│  │                                   │  │
│  │  [👤 Nombre      ] [Apellido]    │  │
│  │  [📧 Email        ]             │  │
│  │  [📱 Teléfono     ]             │  │
│  │  [🔑 Contraseña   ]             │  │
│  │  [🔒 Confirmar   ]             │  │
│  │                                   │  │
│  │  ☐ Acepto términos y condiciones │  │
│  │                                   │  │
│  │  [     Crear Cuenta     ]       │  │
│  │                                   │  │
│  │  ¿Ya tienes cuenta? [Inicia]    │  │
│  │                                   │  │
│  └───────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

---

## 3. Panel del Cliente

### 3.1 Dashboard del Cliente

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER: [Logo] [🔍] [🔔 3] [👤 Juan P. ▼]                    │
├────────────┬────────────────────────────────────────────────────┤
│            │                                                    │
│ SIDEBAR    │  DASHBOARD                                         │
│            │                                                    │
│ 📊 Inicio  │  ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│ 📺 Stream  │  │ Suscrip. │ │ Cursos   │ │ Facturas │          │
│ 📚 Academia│  │ Activas  │ │ Activos  │ │ Pendientes│         │
│ 🧾 Facturas│  │    3     │ │    2     │ │    1     │          │
│ 🎫 Soporte │  └──────────┘ └──────────┘ └──────────┘          │
│ ⚙️ Config  │                                                    │
│            │  SUSCRIPCIONES ACTIVAS                             │
│            │  ┌────────────────────────────────────────────┐   │
│            │  │ Netflix    │ Activa │ 18 días │ [Renovar]  │   │
│            │  │ Disney+    │ Activa │ 25 días │ [Renovar]  │   │
│            │  │ Spotify    │ Activa │ 10 días │ [Renovar]  │   │
│            │  └────────────────────────────────────────────┘   │
│            │                                                    │
│            │  ÚLTIMAS COMPRAS                                   │
│            │  ┌────────────────────────────────────────────┐   │
│            │  │ #INV-001 │ Netflix │ $15.00 │ 01/07/2026   │   │
│            │  │ #INV-002 │ Disney+ │ $12.00 │ 15/06/2026   │   │
│            │  └────────────────────────────────────────────┘   │
│            │                                                    │
├────────────┴────────────────────────────────────────────────────┤
│  FOOTER: © 2026 Complejo Alfa                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 Módulo Streaming - Cuenta Individual

```
┌─────────────────────────────────────────────────────────────────┐
│  [← Volver]  Detalle de Suscripción                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  🎬 Netflix - Plan Premium                              │   │
│  │                                                          │   │
│  │  Estado: ● Activo                                       │   │
│  │  Inicio: 01 de Julio, 2026                              │   │
│  │  Vence:  31 de Julio, 2026                              │   │
│  │  Días restantes: 18 días                                │   │
│  │                                                          │   │
│  │  ┌─────────────────────────────────────────────────┐    │   │
│  │  │  Credenciales de Acceso                         │    │   │
│  │  │  Email:    usuario@email.com     [📋 Copiar]   │    │   │
│  │  │  Contraseña: ••••••••           [👁️ Ver] [📋]  │    │   │
│  │  │  Perfil:   Principal                            │    │   │
│  │  └─────────────────────────────────────────────────┘    │   │
│  │                                                          │   │
│  │  [Renovar Ahora]  [Contactar Soporte]                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Historial de Renovaciones:                                     │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ 01/06/2026 - Renovación exitosa - $15.00              │   │
│  │ 01/05/2026 - Renovación exitosa - $15.00              │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3.3 Módulo Academia - Lista de Cursos

```
┌─────────────────────────────────────────────────────────────────┐
│  Mis Cursos                                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FILTROS: [Todos ▼] [En Progreso] [Completados]                │
│                                                                 │
│  ┌─────────────────────┐  ┌─────────────────────┐              │
│  │ [Thumbnail]         │  │ [Thumbnail]         │              │
│  │                     │  │                     │              │
│  │ JavaScript Moderno  │  │ React Avanzado      │              │
│  │ Progreso: 65%       │  │ Progreso: 30%       │              │
│  │ ████████░░░░        │  │ ███░░░░░░░░░        │              │
│  │                     │  │                     │              │
│  │ [Continuar →]       │  │ [Continuar →]       │              │
│  └─────────────────────┘  └─────────────────────┘              │
│                                                                 │
│  ┌─────────────────────┐                                       │
│  │ [Thumbnail]         │                                       │
│  │                     │                                       │
│  │ Python Básico       │                                       │
│  │ Progreso: 100% ✓   │                                       │
│  │ ██████████████████  │                                       │
│  │                     │                                       │
│  │ [Ver Certificado]   │                                       │
│  └─────────────────────┘                                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3.4 Módulo Academia - Curso (Vista de Clase)

```
┌─────────────────────────────────────────────────────────────────┐
│  [← Mis Cursos]  JavaScript Moderno                             │
├──────────────────┬──────────────────────────────────────────────┤
│                  │                                              │
│  MÓDULOS         │  CLASE ACTUAL                               │
│                  │                                              │
│ ▼ Módulo 1      │  ┌──────────────────────────────────────┐   │
│   ✅ Clase 1.1  │  │                                      │   │
│   ✅ Clase 1.2  │  │         [VIDEO PLAYER]               │   │
│   ✅ Clase 1.3  │  │                                      │   │
│ ▶ Módulo 2      │  │                                      │   │
│   ● Clase 2.1   │  └──────────────────────────────────────┘   │
│   ○ Clase 2.2   │                                              │
│   ○ Clase 2.3   │  Clase 2.1: Variables y Tipos               │
│ ▶ Módulo 3      │                                              │
│   ○ Clase 3.1   │  Recursos:                                  │
│   ○ Clase 3.2   │  📄 Apunte_Clase_2.1.pdf                    │
│                  │  💻 Ejercicio_practico.zip                  │
│                  │                                              │
│                  │  [◀ Anterior]  [Siguiente ▶]               │
│                  │                                              │
│  Progreso: 45%   │  ─────────────────────────────             │
│  ████░░░░░░░░░   │  EVALUACIÓN DEL MÓDULO                     │
│                  │  [Presentar Evaluación]                     │
│                  │                                              │
└──────────────────┴──────────────────────────────────────────────┘
```

---

## 4. Panel de Proveedor

### 4.1 Dashboard del Proveedor

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER: [Logo] [🔍] [🔔 5] [👤 Proveedor ▼]                  │
├────────────┬────────────────────────────────────────────────────┤
│            │                                                    │
│ SIDEBAR    │  DASHBOARD PROVEEDOR                               │
│            │                                                    │
│ 📊 Inicio  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────┐│
│ 📦 Stock   │  │ Cuentas  │ │ Ventas   │ │ Ganancia │ │ Saldo││
│ 💰 Ventas  │  │ Totales  │  del Mes  │   del Mes  │ │ $520 ││
│ 💸 Gastos  │  │   150    │  │  $2,400 │ │  $1,800  │ │      ││
│ 📈 Reportes│  └──────────┘ └──────────┘ └──────────┘ └──────┘│
│ 👥 Clientes│                                                    │
│ 📜 Historial│  VENTAS RECIENTES                                 │
│ 🔔 Alertas │  ┌────────────────────────────────────────────┐  │
│ ⚙️ Config  │  │ Netflix │ Juan P.  │ $15 │ 01/07 │ ✅     │  │
│            │  │ Disney+ │ María L. │ $12 │ 02/07 │ ✅     │  │
│            │  │ HBO Max │ Carlos R.│ $14 │ 03/07 │ ✅     │  │
│            │  └────────────────────────────────────────────┘  │
│            │                                                    │
│            │  GRÁFICO DE VENTAS (Últimos 30 días)               │
│            │  ┌────────────────────────────────────────────┐  │
│            │  │  📈 [Chart.js / Recharts]                 │  │
│            │  └────────────────────────────────────────────┘  │
│            │                                                    │
├────────────┴────────────────────────────────────────────────────┤
│  FOOTER: © 2026 Complejo Alfa                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 4.2 Gestión de Stock

```
┌─────────────────────────────────────────────────────────────────┐
│  Stock de Cuentas                                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FILTROS: [Servicio ▼] [Estado ▼] [Buscar...]                  │
│  ACCIONES: [+ Agregar Cuenta] [📥 Exportar]                    │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │ Servicio  │ Email          │ Estado  │ Vence    │ Acciones│ │
│  ├───────────┼────────────────┼─────────┼──────────┼─────────┤ │
│  │ Netflix   │ net1@mail.com  │ ● Libre │ 15/07/26 │ [✏️][🗑️]│ │
│  │ Netflix   │ net2@mail.com  │ ● Ocup. │ 20/07/26 │ [✏️]    │ │
│  │ Disney+   │ dis1@mail.com  │ ● Libre │ 10/07/26 │ [✏️][🗑️]│ │
│  │ HBO Max   │ hbo1@mail.com  │ ● Por v│ 05/07/26 │ [✏️]    │ │
│  │ Spotify   │ spo1@mail.com  │ ● Libre │ 25/07/26 │ [✏️][🗑️]│ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
│  RESUMEN:                                                      │
│  Total: 150 | Libre: 45 | Ocupadas: 90 | Por vencer: 15       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 4.3 Reportes y Estadísticas

```
┌─────────────────────────────────────────────────────────────────┐
│  Reportes                                                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  PERÍODO: [Este Mes ▼] [📥 Exportar PDF] [📥 Exportar Excel]   │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │ RESUMEN FINANCIERO                                        │ │
│  │                                                           │ │
│  │ Ingresos: $2,400  │ Gastos: $600  │ Ganancia: $1,800     │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │ GRÁFICO DE INGRESOS vs GASTOS                             │ │
│  │  📈 [Dual-axis chart]                                     │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │ TOP SERVICIOS                                             │ │
│  │ Netflix: 80 ventas │ Disney+: 45 │ HBO: 30 │ Spotify: 25 │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
│  HISTORIAL DE MOVIMIENTOS                                       │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │ 01/07 │ Venta Netflix    │ +$15.00 │ Saldo: $520.00      │ │
│  │ 01/07 │ Compra Stock     │ -$8.00  │ Saldo: $505.00      │ │
│  │ 02/07 │ Venta Disney+    │ +$12.00 │ Saldo: $517.00      │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. Panel Administrativo

### 5.1 Dashboard Admin

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER: [Logo] [🔍] [🔔 10] [👤 Admin ▼]                     │
├────────────┬────────────────────────────────────────────────────┤
│            │                                                    │
│ SIDEBAR    │  ADMIN DASHBOARD                                   │
│            │                                                    │
│ 📊 Inicio  │  ┌────────┐┌────────┐┌────────┐┌────────┐       │
│ 👥 Clientes│  │Clientes││ Ventas ││Ingresos││Cuentas │       │
│ 💰 Ventas  │  │ 1,200  ││ $8,500 ││$12,400 ││  150   │       │
│ 📺 Stream  │  │  +12%  ││  +8%   ││ +15%   ││  -5    │       │
│ 🎓 Academia│  └────────┘└────────┘└────────┘└────────┘       │
│ 💼 Finanzas│                                                    │
│ 👨‍💼 Empleados│  GRÁFICO DE VENTAS (Últimos 12 meses)            │
│ 🎫 Soporte │  ┌────────────────────────────────────────────┐  │
│ 🔗 Integr. │  │  📈 [Area chart - Revenue trend]          │  │
│ ⚙️ Config  │  └────────────────────────────────────────────┘  │
│ 📋 Auditoría│                                                   │
│            │  VENTAS RECIENTES    │  TICKETS PENDIENTES        │
│            │  ┌────────────────┐  │  ┌────────────────┐       │
│            │  │ #1001 - $45    │  │  │ #T-045 - Urgent│       │
│            │  │ #1002 - $12    │  │  │ #T-046 - Medium│       │
│            │  │ #1003 - $15    │  │  │ #T-047 - Low   │       │
│            │  └────────────────┘  │  └────────────────┘       │
│            │                                                    │
├────────────┴────────────────────────────────────────────────────┤
│  FOOTER: © 2026 Complejo Alfa                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 Gestión de Clientes

```
┌─────────────────────────────────────────────────────────────────┐
│  Gestión de Clientes                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FILTROS: [Buscar por nombre/email...] [Estado ▼] [Rol ▼]     │
│  ACCIONES: [+ Nuevo Cliente] [📥 Exportar] [🗑️ Eliminar]      │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │ ☐ │ Nombre      │ Email           │ Estado  │ Registrado  │ │
│  ├────┼─────────────┼─────────────────┼─────────┼─────────────┤ │
│  │ ☐  │ Juan Pérez  │ juan@mail.com   │ ● Activo│ 01/06/2026  │ │
│  │ ☐  │ María López │ maria@mail.com  │ ● Activo│ 15/05/2026  │ │
│  │ ☐  │ Carlos Ruiz │ carlos@mail.com │ ● Bloq. │ 20/04/2026  │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
│  PAGINACIÓN: [← 1 2 3 ... 10 →]                                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 5.3 Gestión Financiera

```
┌─────────────────────────────────────────────────────────────────┐
│  Gestión Financiera                                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  RESUMEN:                                                       │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐         │
│  │ Ingresos │ │ Gastos   │ │ Ganancia │ │ Flujo    │         │
│  │ $12,400  │ │ $4,200   │ │ $8,200   │ │ $8,200   │         │
│  │ +15%     │ │ -5%      │ │ +20%     │ │ +18%     │         │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘         │
│                                                                 │
│  GRÁFICO DE FLUJO DE CAJA                                       │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │  📈 [Cash flow chart - Ingresos vs Gastos]               │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ÚLTIMAS TRANSACCIONES                                          │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │ Tipo     │ Descripción          │ Monto    │ Fecha       │ │
│  ├──────────┼──────────────────────┼──────────┼─────────────┤ │
│  │ Ingreso  │ Venta Netflix #1001  │ +$15.00  │ 01/07/2026  │ │
│  │ Gasto    │ Compra stock         │ -$8.00   │ 01/07/2026  │ │
│  │ Ingreso  │ Venta Disney+ #1002  │ +$12.00  │ 02/07/2026  │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 6. Panel de Academia

### 6.1 Dashboard Academia

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER: [Logo] [🔍] [🔔] [👤 Academia Admin ▼]                │
├────────────┬────────────────────────────────────────────────────┤
│            │                                                    │
│ SIDEBAR    │  ACADEMIA DASHBOARD                                │
│            │                                                    │
│ 📊 Inicio  │  ┌────────┐┌────────┐┌────────┐┌────────┐       │
│ 📚 Cursos  │  │ Cursos ││Estudia.││Certif. ││Ingresos│       │
│ 📦 Módulos │  │   25   ││  450   ││  180   ││ $4,500 │       │
│ 📖 Clases  │  └────────┘└────────┘└────────┘└────────┘       │
│ 📝 Evaluar │                                                    │
│ 🎓 Certif. │  CURSOS MÁS POPULARES                              │
│ 👨‍🏫 Profesor│  ┌────────────────────────────────────────────┐  │
│ 👥 Estudia.│  │ JavaScript │ 120 estudiantes │ ★ 4.8       │  │
│ 📁 Categor.│  │ React      │ 95 estudiantes  │ ★ 4.9       │  │
│ ⚙️ Config  │  │ Python     │ 80 estudiantes  │ ★ 4.7       │  │
│            │  └────────────────────────────────────────────┘  │
│            │                                                    │
│            │  REGISTRO DE ESTUDIANTES (Últimos 30 días)          │
│            │  ┌────────────────────────────────────────────┐  │
│            │  │  📈 [Bar chart - New enrollments]         │  │
│            │  └────────────────────────────────────────────┘  │
│            │                                                    │
├────────────┴────────────────────────────────────────────────────┤
│  FOOTER: © 2026 Complejo Alfa                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 Gestión de Cursos

```
┌─────────────────────────────────────────────────────────────────┐
│  Gestión de Cursos                                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FILTROS: [Buscar...] [Categoría ▼] [Nivel ▼] [Estado ▼]     │
│  ACCIONES: [+ Nuevo Curso] [📥 Exportar]                        │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │ [Img]│ Título           │ Categoría │ Estud. │ Estado    │ │
│  ├──────┼──────────────────┼────────────┼────────┼───────────┤ │
│  │ [🖼️] │ JavaScript Moderno│ Program.  │  120   │ Publicado │ │
│  │ [🖼️] │ React Avanzado   │ Program.  │   95   │ Publicado │ │
│  │ [🖼️] │ Python Básico    │ Data Sci. │   80   │ Borrador │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 6.3 Editor de Curso

```
┌─────────────────────────────────────────────────────────────────┐
│  [← Volver]  Editar Curso: JavaScript Moderno                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  TABS: [Información] [Módulos] [Evaluaciones] [Configuración]  │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │ INFORMACIÓN DEL CURSO                                     │ │
│  │                                                           │ │
│  │ Título:        [JavaScript Moderno           ]           │ │
│  │ Descripción:   [textarea...]                              │ │
│  │ Categoría:     [Programación ▼]                          │ │
│  │ Nivel:         [Intermedio ▼]                            │ │
│  │ Precio:        [$29.99]                                  │ │
│  │ Duración:      [40 horas]                                │ │
│  │ Thumbnail:     [📤 Subir imagen]                         │ │
│  │ Trailer:       [📤 Subir video]                          │ │
│  │                                                           │ │
│  │ [Guardar Borrador]  [Publicar Curso]                     │ │
│  └───────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 7. Diseño Responsive

### Breakpoints

| Dispositivo | Ancho | Descripción |
|-------------|-------|-------------|
| Mobile S | 320px | Teléfonos pequeños |
| Mobile M | 375px | Teléfonos estándar |
| Mobile L | 425px | Teléfonos grandes |
| Tablet | 768px | Tablets en orientación portrait |
| Laptop | 1024px | Tablets landscape / portátiles pequeños |
| Laptop L | 1440px | Portátiles estándar |
| Desktop | 1920px | Monitores de escritorio |
| 4K | 2560px | Monitores 4K |

### Patrones Responsive

- **Mobile**: Sidebar colapsada (hamburger), layout de una columna
- **Tablet**: Sidebar colapsada, layout de 2 columnas
- **Desktop**: Sidebar expandida, layout de 2-3 columnas
- **Large Desktop**: Sidebar expandida, layout de 4 columnas para grids
