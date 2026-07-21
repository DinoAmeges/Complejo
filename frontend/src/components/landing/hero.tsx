'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Play, Shield, Zap, Globe, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const features = [
  'Sin costos de setup',
  'Soporte 24/7',
  'Cancela cuando quieras',
];

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 mesh-gradient" />
      <div className="absolute inset-0 grid-pattern" />

      {/* Floating shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ y: [-10, 10, -10], rotate: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-20 left-[10%] w-72 h-72 bg-primary/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ y: [10, -15, 10], rotate: [0, -3, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="absolute bottom-20 right-[15%] w-96 h-96 bg-secondary/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ y: [5, -10, 5] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute top-1/3 right-[30%] w-48 h-48 bg-accent/10 rounded-full blur-2xl"
        />
      </div>

      <div className="container-tight relative z-10 pt-32 pb-20">
        <div className="grid gap-16 lg:grid-cols-2 items-center">
          {/* Left content */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8"
            >
              <span className="flex h-2 w-2 rounded-full bg-green-500">
                <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-green-400 opacity-75" />
              </span>
              <span className="text-sm font-medium text-muted-foreground">
                Plataforma #1 en servicios digitales
              </span>
            </motion.div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.1] tracking-tight mb-6">
              Tu negocio digital{' '}
              <span className="gradient-text">
                potenciado
              </span>{' '}
              al siguiente nivel
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground max-w-xl mb-10 leading-relaxed">
              Streaming, academia, hosting y más. Una plataforma integral que escala con tu negocio y deleita a tus clientes.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 mb-10 max-w-md">
              <Link href="/registro">
                <Button size="lg" className="text-base px-8 h-12 btn-glow group">
                  Empezar gratis
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/servicios">
                <Button size="lg" variant="outline" className="text-base px-8 h-12 group">
                  <Play className="mr-2 h-5 w-5" />
                  Ver demo
                </Button>
              </Link>
            </div>

            {/* Trust features */}
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              {features.map((feature) => (
                <div key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  {feature}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right visual */}
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative hidden lg:block"
          >
            <div className="relative">
              {/* Main card */}
              <div className="glass-strong rounded-3xl p-8 shadow-2xl shadow-primary/10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500">
                    <Zap className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold">Panel de Control</div>
                    <div className="text-sm text-muted-foreground">Tiempo real</div>
                  </div>
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[
                    { label: 'Usuarios', value: '12,847', change: '+14%', color: 'text-blue-500' },
                    { label: 'Ingresos', value: '$48,290', change: '+22%', color: 'text-green-500' },
                    { label: 'Servicios', value: '3,421', change: '+8%', color: 'text-violet-500' },
                    { label: 'Uptime', value: '99.9%', change: '+0.1%', color: 'text-cyan-500' },
                  ].map((stat) => (
                    <div key={stat.label} className="bg-background/50 rounded-xl p-4">
                      <div className="text-xs text-muted-foreground mb-1">{stat.label}</div>
                      <div className="text-xl font-bold">{stat.value}</div>
                      <div className={`text-xs font-medium ${stat.color}`}>{stat.change}</div>
                    </div>
                  ))}
                </div>

                {/* Mini chart */}
                <div className="bg-background/50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium">Actividad</span>
                    <span className="text-xs text-green-500 font-medium">+27% este mes</span>
                  </div>
                  <div className="flex items-end gap-1 h-16">
                    {[40, 65, 45, 80, 55, 90, 70, 95, 60, 85, 75, 100].map((h, i) => (
                      <motion.div
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        transition={{ delay: 0.5 + i * 0.05, duration: 0.5 }}
                        className="flex-1 bg-gradient-to-t from-primary to-primary/50 rounded-sm"
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Floating badges */}
              <motion.div
                animate={{ y: [-5, 5, -5] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-6 -right-6 glass-strong rounded-2xl px-4 py-3 shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-green-500" />
                  <span className="text-sm font-semibold">100% Seguro</span>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [5, -5, 5] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="absolute -bottom-4 -left-4 glass-strong rounded-2xl px-4 py-3 shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <Globe className="h-5 w-5 text-blue-500" />
                  <span className="text-sm font-semibold">15+ Países</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}
