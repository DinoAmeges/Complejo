# Complejo Alfa - Sistema de Diseño UI/UX

## 1. Paleta de Colores

### Modo Claro

```css
:root {
  /* Primary - Azul profesional */
  --primary-50: #eff6ff;
  --primary-100: #dbeafe;
  --primary-200: #bfdbfe;
  --primary-300: #93c5fd;
  --primary-400: #60a5fa;
  --primary-500: #3b82f6;
  --primary-600: #2563eb;
  --primary-700: #1d4ed8;
  --primary-800: #1e40af;
  --primary-900: #1e3a8a;
  --primary-950: #172554;

  /* Secondary - Violeta elegante */
  --secondary-50: #f5f3ff;
  --secondary-100: #ede9fe;
  --secondary-200: #ddd6fe;
  --secondary-300: #c4b5fd;
  --secondary-400: #a78bfa;
  --secondary-500: #8b5cf6;
  --secondary-600: #7c3aed;
  --secondary-700: #6d28d9;
  --secondary-800: #5b21b6;
  --secondary-900: #4c1d95;
  --secondary-950: #2e1065;

  /* Accent - Cian moderno */
  --accent-50: #ecfeff;
  --accent-100: #cffafe;
  --accent-200: #a5f3fc;
  --accent-300: #67e8f9;
  --accent-400: #22d3ee;
  --accent-500: #06b6d4;
  --accent-600: #0891b2;
  --accent-700: #0e7490;
  --accent-800: #155e75;
  --accent-900: #164e63;
  --accent-950: #083344;

  /* Success */
  --success-50: #f0fdf4;
  --success-500: #22c55e;
  --success-600: #16a34a;
  --success-700: #15803d;

  /* Warning */
  --warning-50: #fffbeb;
  --warning-500: #f59e0b;
  --warning-600: #d97706;
  --warning-700: #b45309;

  /* Error/Danger */
  --error-50: #fef2f2;
  --error-500: #ef4444;
  --error-600: #dc2626;
  --error-700: #b91c1c;

  /* Neutrals */
  --gray-50: #f9fafb;
  --gray-100: #f3f4f6;
  --gray-200: #e5e7eb;
  --gray-300: #d1d5db;
  --gray-400: #9ca3af;
  --gray-500: #6b7280;
  --gray-600: #4b5563;
  --gray-700: #374151;
  --gray-800: #1f2937;
  --gray-900: #111827;
  --gray-950: #030712;

  /* Backgrounds */
  --background: #ffffff;
  --foreground: #030712;
  --card: #ffffff;
  --card-foreground: #030712;
  --muted: #f3f4f6;
  --muted-foreground: #6b7280;
  --border: #e5e7eb;
  --ring: #3b82f6;
}
```

### Modo Oscuro

```css
.dark {
  --background: #030712;
  --foreground: #f9fafb;
  --card: #111827;
  --card-foreground: #f9fafb;
  --muted: #1f2937;
  --muted-foreground: #9ca3af;
  --border: #1f2937;
  --ring: #3b82f6;

  --primary-500: #60a5fa;
  --primary-600: #3b82f6;
  --primary-700: #2563eb;
}
```

---

## 2. Tipografía

### Fuentes

```css
:root {
  /* Fuente principal */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

  /* Fuente monoespaciada */
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;

  /* Fuente display (títulos) */
  --font-display: 'Cal Sans', 'Inter', sans-serif;
}
```

### Escala de Tipografía

```css
:root {
  --text-xs: 0.75rem;     /* 12px */
  --text-sm: 0.875rem;    /* 14px */
  --text-base: 1rem;      /* 16px */
  --text-lg: 1.125rem;    /* 18px */
  --text-xl: 1.25rem;     /* 20px */
  --text-2xl: 1.5rem;     /* 24px */
  --text-3xl: 1.875rem;   /* 30px */
  --text-4xl: 2.25rem;    /* 36px */
  --text-5xl: 3rem;       /* 48px */
  --text-6xl: 3.75rem;    /* 60px */

  /* Pesos */
  --font-light: 300;
  --font-normal: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;
  --font-extrabold: 800;
}
```

### Uso

| Elemento | Fuente | Tamaño | Peso |
|----------|--------|--------|------|
| H1 Hero | Display | 60px | Bold |
| H2 Section | Display | 36px | Bold |
| H3 Card | Sans | 24px | Semibold |
| H4 Subtitle | Sans | 20px | Semibold |
| Body | Sans | 16px | Normal |
| Small/Label | Sans | 14px | Medium |
| Caption | Sans | 12px | Normal |
| Code | Mono | 14px | Normal |

---

## 3. Espaciado

### Escala de Espaciado

```css
:root {
  --space-0: 0;
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  --space-20: 5rem;     /* 80px */
  --space-24: 6rem;     /* 96px */
}
```

---

## 4. Bordes y Sombras

### Bordes

```css
:root {
  --radius-none: 0;
  --radius-sm: 0.25rem;   /* 4px */
  --radius-md: 0.375rem;  /* 6px */
  --radius-lg: 0.5rem;    /* 8px */
  --radius-xl: 0.75rem;   /* 12px */
  --radius-2xl: 1rem;     /* 16px */
  --radius-3xl: 1.5rem;   /* 24px */
  --radius-full: 9999px;
}
```

### Sombras

```css
:root {
  --shadow-xs: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-sm: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
  --shadow-2xl: 0 25px 50px -12px rgb(0 0 0 / 0.25);
  --shadow-inner: inset 0 2px 4px 0 rgb(0 0 0 / 0.05);

  /* Glow effects */
  --glow-primary: 0 0 20px rgb(59 130 246 / 0.3);
  --glow-secondary: 0 0 20px rgb(139 92 246 / 0.3);
  --glow-accent: 0 0 20px rgb(6 182 212 / 0.3);
}
```

---

## 5. Animaciones

### Transiciones Base

```css
:root {
  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-normal: 200ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: 300ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-spring: 500ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

### Animaciones Framer Motion

```typescript
// Animaciones estándar para el proyecto
export const animations = {
  // Fade in desde abajo
  fadeInUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3, ease: 'easeOut' }
  },

  // Fade in desde la izquierda
  fadeInLeft: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
    transition: { duration: 0.3, ease: 'easeOut' }
  },

  // Escala suave
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
    transition: { duration: 0.2, ease: 'easeOut' }
  },

  // Slide in para modales
  slideIn: {
    initial: { opacity: 0, y: '100%' },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: '100%' },
    transition: { type: 'spring', damping: 25, stiffness: 200 }
  },

  // Stagger children
  staggerContainer: {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  },

  // Hover scale
  hoverScale: {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 }
  },

  // Floating animation (para hero)
  floating: {
    animate: {
      y: [0, -10, 0],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: 'easeInOut'
      }
    }
  },

  // Pulse glow
  pulseGlow: {
    animate: {
      boxShadow: [
        '0 0 20px rgb(59 130 246 / 0.3)',
        '0 0 40px rgb(59 130 246 / 0.5)',
        '0 0 20px rgb(59 130 246 / 0.3)'
      ],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: 'easeInOut'
      }
    }
  },

  // Counter animation (para estadísticas)
  counter: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: 'easeOut' }
  }
};
```

---

## 6. Componentes UI

### 6.1 Botones

```typescript
// Variantes de botón
const buttonVariants = {
  primary: 'bg-primary-600 hover:bg-primary-700 text-white shadow-md hover:shadow-lg transition-all',
  secondary: 'bg-secondary-600 hover:bg-secondary-700 text-white shadow-md hover:shadow-lg transition-all',
  accent: 'bg-accent-600 hover:bg-accent-700 text-white shadow-md hover:shadow-lg transition-all',
  outline: 'border-2 border-primary-600 text-primary-600 hover:bg-primary-50 transition-all',
  ghost: 'text-gray-700 hover:bg-gray-100 transition-all',
  danger: 'bg-error-600 hover:bg-error-700 text-white shadow-md hover:shadow-lg transition-all',
};

// Tamaños
const buttonSizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
  xl: 'px-8 py-4 text-xl',
};
```

### 6.2 Tarjetas

```typescript
const cardStyles = {
  default: 'bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700',
  interactive: 'bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-lg hover:border-primary-300 transition-all cursor-pointer',
  glass: 'bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-xl shadow-lg border border-white/20',
  gradient: 'bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl shadow-lg text-white',
};
```

### 6.3 Inputs

```typescript
const inputStyles = {
  default: 'w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 transition-all',
  error: 'w-full px-4 py-2 border border-error-500 rounded-lg focus:ring-2 focus:ring-error-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 transition-all',
};
```

---

## 7. Iconografía

### Lucide React Icons

```typescript
// Categorías de iconos por uso
const icons = {
  // Navegación
  navigation: {
    home: 'Home',
    menu: 'Menu',
    close: 'X',
    chevronRight: 'ChevronRight',
    chevronDown: 'ChevronDown',
    arrowLeft: 'ArrowLeft',
    arrowRight: 'ArrowRight',
  },

  // Acciones
  actions: {
    plus: 'Plus',
    edit: 'Pencil',
    delete: 'Trash2',
    search: 'Search',
    filter: 'Filter',
    download: 'Download',
    upload: 'Upload',
    refresh: 'RefreshCw',
    copy: 'Copy',
    check: 'Check',
    eye: 'Eye',
    eyeOff: 'EyeOff',
  },

  // Estados
  status: {
    success: 'CheckCircle',
    warning: 'AlertTriangle',
    error: 'XCircle',
    info: 'Info',
    loading: 'Loader2',
  },

  // Contenido
  content: {
    user: 'User',
    users: 'Users',
    mail: 'Mail',
    phone: 'Phone',
    lock: 'Lock',
    calendar: 'Calendar',
    clock: 'Clock',
    file: 'File',
    folder: 'Folder',
    image: 'Image',
    video: 'Video',
  },

  // Servicios
  services: {
    streaming: 'Tv',
    academy: 'GraduationCap',
    hosting: 'Server',
    support: 'Headphones',
    billing: 'CreditCard',
    analytics: 'BarChart',
  },

  // Redes sociales
  social: {
    whatsapp: 'MessageCircle',
    discord: 'MessageSquare',
    telegram: 'Send',
    facebook: 'Facebook',
    instagram: 'Instagram',
  },
};
```

---

## 8. Layout y Grid

### Sistema de Grid

```css
/* Container */
.container {
  width: 100%;
  max-width: 1280px;
  margin-left: auto;
  margin-right: auto;
  padding-left: 1rem;
  padding-right: 1rem;
}

@media (min-width: 640px) {
  .container {
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }
}

@media (min-width: 1024px) {
  .container {
    padding-left: 2rem;
    padding-right: 2rem;
  }
}
```

### Grid System

```css
/* Dashboard Grid */
.dashboard-grid {
  display: grid;
  grid-template-columns: 250px 1fr;
  min-height: 100vh;
}

@media (max-width: 1024px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

/* Content Grid */
.content-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}

@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
```

---

## 9. Temas

### Variables de Tema

```typescript
// themes.ts
export const themes = {
  light: {
    name: 'Claro',
    icon: 'Sun',
    colors: {
      background: '#ffffff',
      foreground: '#030712',
      card: '#ffffff',
      primary: '#3b82f6',
    }
  },
  dark: {
    name: 'Oscuro',
    icon: 'Moon',
    colors: {
      background: '#030712',
      foreground: '#f9fafb',
      card: '#111827',
      primary: '#60a5fa',
    }
  },
  system: {
    name: 'Sistema',
    icon: 'Monitor',
  }
};
```

---

## 10. Breakpoints Responsivos

```css
/* Tailwind CSS breakpoints */
sm: 640px;    /* Mobile landscape */
md: 768px;    /* Tablet portrait */
lg: 1024px;   /* Tablet landscape / Small laptop */
xl: 1280px;   /* Laptop */
2xl: 1536px;  /* Desktop */
```

### Patrones de Layout Responsive

| Breakpoint | Sidebar | Grid Columns | Card Layout |
|------------|---------|--------------|-------------|
| < 768px | Colapsada (hamburger) | 1 | Stack |
| 768px - 1024px | Colapsada | 2 | Grid |
| > 1024px | Expandida | 3-4 | Grid |
