'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/lib/auth-store';
import {
  Shield,
  ShoppingCart,
  GraduationCap,
  User,
  Check,
  Zap,
  CreditCard,
  RefreshCw,
  Link2,
  MessageSquare,
  BookOpen,
  Package,
  BarChart3,
  Palette,
  Smartphone,
  Code,
  ArrowRight,
  Sparkles,
  Server,
  Database,
  Cloud,
  Bot,
  FileText,
  Users,
  Loader2,
  LogIn,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  }),
};

const roles = [
  {
    name: 'Administrador',
    icon: Shield,
    description: 'Control total de la plataforma. Gestiona usuarios, finanzas, integraciones y configuración del sistema.',
    gradient: 'from-blue-600 to-indigo-600',
    bgGlow: 'from-blue-500/20 to-indigo-500/20',
    borderColor: 'border-blue-500/20',
    hoverBorder: 'hover:border-blue-400/40',
    buttonGradient: 'from-blue-600 to-indigo-600',
    features: [
      'Gestión de usuarios y roles',
      'Dashboard financiero completo',
      'Configuración de integraciones',
      'Sistema de auditoría',
      'Reportes y analíticas avanzadas',
      'Administración de soporte',
    ],
  },
  {
    name: 'Proveedor',
    icon: ShoppingCart,
    description: 'Vende productos y servicios. Administra stock, ventas, saldo y reportes de tu negocio.',
    gradient: 'from-emerald-600 to-green-600',
    bgGlow: 'from-emerald-500/20 to-green-500/20',
    borderColor: 'border-emerald-500/20',
    hoverBorder: 'hover:border-emerald-400/40',
    buttonGradient: 'from-emerald-600 to-green-600',
    features: [
      'Gestión de inventario y stock',
      'Historial de ventas detallado',
      'Control de saldo y movimientos',
      'Reportes de rendimiento',
      'Notificaciones en tiempo real',
      'Configuración de negocio',
    ],
  },
  {
    name: 'Academia',
    icon: GraduationCap,
    description: 'Plataforma LMS completa. Crea cursos, módulos, evaluaciones y gestiona estudiantes.',
    gradient: 'from-purple-600 to-pink-600',
    bgGlow: 'from-purple-500/20 to-pink-500/20',
    borderColor: 'border-purple-500/20',
    hoverBorder: 'hover:border-purple-400/40',
    buttonGradient: 'from-purple-600 to-pink-600',
    features: [
      'Creación de cursos y módulos',
      'Sistema de evaluaciones',
      'Gestión de estudiantes',
      'Emisión de certificados',
      'Reportes de progreso',
      'Categorías y organización',
    ],
  },
  {
    name: 'Cliente',
    icon: User,
    description: 'Accede a servicios, gestiona suscripciones, recargas y facturación de tu cuenta.',
    gradient: 'from-amber-600 to-orange-600',
    bgGlow: 'from-amber-500/20 to-orange-500/20',
    borderColor: 'border-amber-500/20',
    hoverBorder: 'hover:border-amber-400/40',
    buttonGradient: 'from-amber-600 to-orange-600',
    features: [
      'Gestión de suscripciones',
      'Recarga de saldo',
      'Historial de transacciones',
      'Acceso a servicios premium',
      'Soporte técnico integrado',
      'Streaming de contenido',
    ],
  },
];

const demoCredentials = [
  { role: 'Admin', email: 'admin@complejoalfa.com', password: 'Admin123!', color: 'text-blue-500' },
  { role: 'Proveedor', email: 'provider@complejoalfa.com', password: 'Provider123!', color: 'text-emerald-500' },
  { role: 'Academia', email: 'academy@complejoalfa.com', password: 'Academy123!', color: 'text-purple-500' },
  { role: 'Cliente', email: 'client@complejoalfa.com', password: 'Client123!', color: 'text-amber-500' },
];

const platformFeatures = [
  { icon: Users, label: 'Multi-role dashboard', description: '4 roles con permisos granulares' },
  { icon: FileText, label: 'Facturación electrónica', description: 'Genera facturas válidas AFIP' },
  { icon: CreditCard, label: 'Niveles de suscripción', description: 'Planes flexibles y escalables' },
  { icon: RefreshCw, label: 'Sistema de recargas', description: 'Recarga saldo con múltiples métodos' },
  { icon: Link2, label: 'Integraciones de pago', description: 'MercadoPago y Stripe' },
  { icon: Bot, label: 'Bots Discord y Telegram', description: 'Notificaciones automatizadas' },
  { icon: BookOpen, label: 'Academia LMS', description: 'Cursos, módulos y evaluaciones' },
  { icon: Package, label: 'Gestión de stock', description: 'Control de inventario en tiempo real' },
  { icon: BarChart3, label: 'Analíticas y reportes', description: 'Dashboards con métricas clave' },
  { icon: Palette, label: 'Multi-tema', description: 'Soporte dark y light mode' },
  { icon: Smartphone, label: 'Diseño responsive', description: 'Experiencia optimizada en móvil' },
  { icon: Code, label: 'API REST', description: 'Endpoints documentados y seguros' },
];

const techStack = [
  { name: 'Next.js 14', icon: Zap },
  { name: 'TypeScript', icon: Code },
  { name: 'Tailwind CSS', icon: Palette },
  { name: 'shadcn/ui', icon: Sparkles },
  { name: 'Framer Motion', icon: Sparkles },
  { name: 'NestJS', icon: Server },
  { name: 'TypeORM', icon: Database },
  { name: 'PostgreSQL', icon: Database },
  { name: 'Redis', icon: Cloud },
  { name: 'MercadoPago', icon: CreditCard },
  { name: 'Stripe', icon: CreditCard },
  { name: 'Discord', icon: MessageSquare },
  { name: 'Telegram', icon: MessageSquare },
];

export default function DemoPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [loggingIn, setLoggingIn] = useState<string | null>(null);

  const quickLogin = async (email: string, password: string, role: string) => {
    setLoggingIn(role);
    const result = await login(email, password);
    if (result.success) {
      const redirectPath = useAuthStore.getState().getRedirectPath();
      router.push(redirectPath);
    }
    setLoggingIn(null);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
      </div>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4">
        <div className="absolute inset-0 mesh-gradient opacity-50" />
        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Plataforma completa de gestión</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6"
          >
            <span className="gradient-text">Explora Complejo Alfa</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 text-balance"
          >
            Descubre todas las funcionalidades de nuestra plataforma. Accede con credenciales de demostración y explora cada rol.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link
              href="/demo#roles"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5"
            >
              Ver roles
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl glass-strong font-semibold text-lg hover:bg-accent/10 transition-all duration-300"
            >
              Ir al login
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Role Cards Section */}
      <section id="roles" className="relative py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="gradient-text">4 Roles, Infinitas Posibilidades</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Cada rol tiene acceso a funcionalidades específicas diseñadas para su caso de uso
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {roles.map((role, i) => (
              <motion.div
                key={role.name}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className={`group relative rounded-2xl bg-card/80 backdrop-blur-sm border ${role.borderColor} ${role.hoverBorder} p-8 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 overflow-hidden`}
              >
                {/* Background glow */}
                <div className={`absolute inset-0 bg-gradient-to-br ${role.bgGlow} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl`} />

                <div className="relative">
                  {/* Header */}
                  <div className="flex items-start gap-4 mb-6">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${role.gradient} shadow-lg`}>
                      <role.icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{role.name}</h3>
                      <p className="text-muted-foreground text-sm mt-1">{role.description}</p>
                    </div>
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-8">
                    {role.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-3 text-sm">
                        <div className={`h-5 w-5 rounded-full bg-gradient-to-br ${role.gradient} flex items-center justify-center flex-shrink-0`}>
                          <Check className="h-3 w-3 text-white" />
                        </div>
                        <span className="text-foreground/80">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <button
                    onClick={() => quickLogin(demoCredentials[i].email, demoCredentials[i].password, role.name)}
                    disabled={loggingIn !== null}
                    className={`inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl bg-gradient-to-r ${role.buttonGradient} text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed`}
                  >
                    {loggingIn === role.name ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <LogIn className="h-4 w-4" />
                    )}
                    {loggingIn === role.name ? 'Ingresando...' : `Entrar como ${role.name}`}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Credentials Section */}
      <section className="relative py-20 px-4">
        <div className="absolute inset-0 mesh-gradient opacity-30" />
        <div className="relative max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="gradient-text">Credenciales de Demostración</span>
            </h2>
            <p className="text-muted-foreground text-lg">
              Usa estas credenciales para acceder a cada rol
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 overflow-hidden shadow-xl"
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/30">
                    <th className="text-left py-4 px-6 font-semibold text-foreground">Rol</th>
                    <th className="text-left py-4 px-6 font-semibold text-foreground">Email</th>
                    <th className="text-left py-4 px-6 font-semibold text-foreground">Contraseña</th>
                    <th className="text-right py-4 px-6 font-semibold text-foreground">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {demoCredentials.map((cred, i) => (
                    <tr
                      key={cred.role}
                      className={`border-b border-border/30 last:border-0 hover:bg-muted/20 transition-colors ${i % 2 === 0 ? 'bg-muted/10' : ''}`}
                    >
                      <td className="py-4 px-6">
                        <span className={`font-semibold ${cred.color}`}>{cred.role}</span>
                      </td>
                      <td className="py-4 px-6 font-mono text-sm">{cred.email}</td>
                      <td className="py-4 px-6 font-mono text-sm">{cred.password}</td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => quickLogin(cred.email, cred.password, cred.role)}
                          disabled={loggingIn !== null}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors disabled:opacity-50"
                        >
                          {loggingIn === cred.role ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <LogIn className="h-3.5 w-3.5" />
                          )}
                          {loggingIn === cred.role ? '...' : 'Entrar'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Platform Features Section */}
      <section className="relative py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="gradient-text">Funcionalidades de la Plataforma</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Todo lo que necesitas para gestionar tu negocio en un solo lugar
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {platformFeatures.map((feature, i) => (
              <motion.div
                key={feature.label}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="group p-6 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mb-4 group-hover:from-primary/30 group-hover:to-secondary/30 transition-colors duration-300">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">{feature.label}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="relative py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="gradient-text">Stack Tecnológico</span>
            </h2>
            <p className="text-muted-foreground text-lg">
              Construido con las mejores tecnologías del mercado
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-wrap justify-center gap-3"
          >
            {techStack.map((tech, i) => (
              <motion.div
                key={tech.name}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card/80 backdrop-blur-sm border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"
              >
                <tech.icon className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">{tech.name}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative rounded-3xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-primary opacity-90" />
            <div className="absolute inset-0 mesh-gradient opacity-30" />
            <div className="relative p-12 md:p-16">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                ¿Listo para empezar?
              </h2>
              <p className="text-white/80 text-lg max-w-xl mx-auto mb-8">
                Únete a Complejo Alfa y transforma la gestión de tu negocio con nuestra plataforma integral.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/registro"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white text-primary font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
                >
                  Crear cuenta gratis
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white/10 text-white font-semibold text-lg border border-white/20 hover:bg-white/20 transition-all duration-300"
                >
                  Iniciar sesión
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer spacer */}
      <div className="h-12" />
    </div>
  );
}
