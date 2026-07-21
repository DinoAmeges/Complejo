'use client';

import { motion } from 'framer-motion';
import { Monitor, GraduationCap, Server, TrendingUp, Smartphone, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const services = [
  {
    icon: Monitor,
    title: 'Streaming Premium',
    description: 'Plataforma de streaming con contenido en vivo y bajo demanda. Calidad 4K, multi-dispositivo.',
    href: '/servicios/streaming',
    gradient: 'from-blue-500 to-cyan-500',
    bgGlow: 'bg-blue-500/5',
  },
  {
    icon: GraduationCap,
    title: 'Academia Digital',
    description: 'Aula virtual completa con cursos, seguimiento de progreso y certificaciones.',
    href: '/servicios/academia',
    gradient: 'from-violet-500 to-purple-500',
    bgGlow: 'bg-violet-500/5',
  },
  {
    icon: Server,
    title: 'Hosting & Servidores',
    description: 'Hosting premium con servidores dedicados, CDN global y soporte 24/7.',
    href: '/servicios/hosting',
    gradient: 'from-emerald-500 to-teal-500',
    bgGlow: 'bg-emerald-500/5',
  },
  {
    icon: TrendingUp,
    title: 'Pronósticos & Analytics',
    description: 'Herramientas de análisis de datos y pronósticos con inteligencia artificial.',
    href: '/servicios/pronosticos',
    gradient: 'from-orange-500 to-amber-500',
    bgGlow: 'bg-orange-500/5',
  },
  {
    icon: Smartphone,
    title: 'Recargas Digitales',
    description: 'Sistema de recargas para servicios de telecomunicaciones y entretenimiento.',
    href: '/servicios/recargas',
    gradient: 'from-pink-500 to-rose-500',
    bgGlow: 'bg-pink-500/5',
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

export function Services() {
  return (
    <section className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 dot-pattern opacity-50" />
      <div className="container-tight relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Sparkles className="h-4 w-4" />
            Nuestros servicios
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Todo lo que necesitas en{' '}
            <span className="gradient-text">un solo lugar</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Soluciones digitales integrales diseñadas para impulsar tu negocio al siguiente nivel.
          </p>
        </motion.div>

        {/* Services grid */}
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
                <div className={`relative flex flex-col h-full bg-card border rounded-2xl p-7 card-interactive overflow-hidden`}>
                  {/* Background glow */}
                  <div className={`absolute top-0 right-0 w-40 h-40 ${service.bgGlow} rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                  <div className="relative z-10 flex flex-col flex-1">
                    <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${service.gradient} mb-5 shadow-lg`}>
                      <service.icon className="h-6 w-6 text-white" />
                    </div>

                    <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-5 flex-1">
                      {service.description}
                    </p>

                    <div className="flex items-center text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300 mt-auto">
                      Ver más
                      <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="text-center mt-12"
        >
          <Link href="/servicios">
            <Button variant="outline" size="lg" className="h-12 px-8 group">
              Ver todos los servicios
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
