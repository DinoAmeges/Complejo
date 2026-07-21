'use client';

import { motion } from 'framer-motion';
import { Monitor, GraduationCap, Server, TrendingUp, Smartphone, ArrowRight, CheckCircle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const services = [
  {
    icon: Monitor,
    title: 'Streaming Premium',
    description: 'Plataforma de streaming con contenido en vivo y bajo demanda. Calidad 4K, multi-dispositivo.',
    features: ['Contenido en vivo', 'Bajo demanda', 'Calidad 4K', 'Multi-dispositivo'],
    href: '/servicios/streaming',
    gradient: 'from-blue-500 to-cyan-500',
    bg: 'bg-blue-500/5',
  },
  {
    icon: GraduationCap,
    title: 'Academia Digital',
    description: 'Aula virtual completa con cursos, seguimiento de progreso y certificaciones.',
    features: ['Cursos en vivo', 'Certificaciones', 'Gamificación', 'Tutores expertos'],
    href: '/servicios/academia',
    gradient: 'from-violet-500 to-purple-500',
    bg: 'bg-violet-500/5',
  },
  {
    icon: Server,
    title: 'Hosting & Servidores',
    description: 'Hosting premium con servidores dedicados, CDN global y soporte 24/7.',
    features: ['99.9% uptime', 'CDN global', 'Backup automático', 'SSL gratuito'],
    href: '/servicios/hosting',
    gradient: 'from-emerald-500 to-teal-500',
    bg: 'bg-emerald-500/5',
  },
  {
    icon: TrendingUp,
    title: 'Pronósticos & Analytics',
    description: 'Herramientas de análisis de datos y pronósticos con inteligencia artificial.',
    features: ['IA avanzada', 'Reportes', 'API integrable', 'Tiempo real'],
    href: '/servicios/pronosticos',
    gradient: 'from-orange-500 to-amber-500',
    bg: 'bg-orange-500/5',
  },
  {
    icon: Smartphone,
    title: 'Recargas Digitales',
    description: 'Sistema de recargas para servicios de telecomunicaciones y entretenimiento.',
    features: ['Instantáneas', 'Multi-operadores', 'Comisiones atractivas', 'API robusta'],
    href: '/servicios/recargas',
    gradient: 'from-pink-500 to-rose-500',
    bg: 'bg-pink-500/5',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

export default function ServiciosPage() {
  return (
    <div className="min-h-screen pt-16">
      {/* Hero */}
      <section className="relative section-padding overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="absolute inset-0 grid-pattern" />
        <div className="container-tight relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              Nuestros servicios
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              Soluciones digitales{' '}
              <span className="gradient-text">integrales</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Todo lo que necesitas para hacer crecer tu negocio digital, en una sola plataforma.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services */}
      <section className="section-padding">
        <div className="container-tight">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {services.map((service) => (
              <motion.div key={service.title} variants={itemVariants}>
                <Link href={service.href} className="block group h-full">
                  <div className="relative flex flex-col h-full bg-card border rounded-2xl p-7 card-interactive overflow-hidden">
                    <div className={`absolute top-0 right-0 w-40 h-40 ${service.bg} rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                    <div className="relative z-10 flex flex-col flex-1">
                      <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${service.gradient} mb-5 shadow-lg`}>
                        <service.icon className="h-6 w-6 text-white" />
                      </div>
                      <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{service.title}</h3>
                      <p className="text-muted-foreground text-sm leading-relaxed mb-5">{service.description}</p>
                      <ul className="space-y-2 mb-5 flex-1">
                        {service.features.map((f) => (
                          <li key={f} className="flex items-center text-sm">
                            <CheckCircle className="mr-2 h-4 w-4 text-green-500 shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                      <div className="flex items-center text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity mt-auto">
                        Ver detalles <ArrowRight className="ml-1 h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
