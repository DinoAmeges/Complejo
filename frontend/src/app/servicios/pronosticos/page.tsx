'use client';

import { motion } from 'framer-motion';
import { TrendingUp, CheckCircle, ArrowRight, Brain, BarChart3, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const features = [
  'Inteligencia artificial avanzada',
  'Análisis predictivo en tiempo real',
  'Reportes personalizados',
  'API REST completa',
  'Dashboard interactivo',
  'Alertas y notificaciones',
];

const stats = [
  { icon: Brain, label: 'IA' },
  { icon: BarChart3, label: 'Analytics' },
  { icon: Zap, label: 'Tiempo Real' },
  { icon: TrendingUp, label: 'Predictivo' },
];

export default function ServiciosPronosticosPage() {
  return (
    <div className="min-h-screen pt-16">
      <section className="relative section-padding overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-red-500/5" />
        <div className="absolute inset-0 grid-pattern" />
        <div className="container-tight relative z-10">
          <div className="grid gap-16 lg:grid-cols-2 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 text-orange-600 text-sm font-medium mb-6">
                <TrendingUp className="h-4 w-4" /> Pronósticos & Analytics
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold mb-6">
                Datos que <span className="gradient-text">inspiran</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                Herramientas de análisis de datos y pronósticos con inteligencia artificial.
              </p>
              <ul className="space-y-3 mb-10">
                {features.map((f) => (
                  <li key={f} className="flex items-center"><CheckCircle className="mr-3 h-5 w-5 text-green-500 shrink-0" />{f}</li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-4">
                <Link href="/registro"><Button size="lg" className="bg-gradient-to-r from-orange-500 to-red-500 group">Empezar gratis<ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" /></Button></Link>
                <Link href="/contacto"><Button size="lg" variant="outline">Agenda una demo</Button></Link>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
              <div className="grid grid-cols-2 gap-4">
                {stats.map((s) => (
                  <div key={s.label} className="bg-card border rounded-2xl p-6 text-center card-hover">
                    <s.icon className="h-8 w-8 mx-auto mb-3 text-orange-500" />
                    <div className="font-bold">{s.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
