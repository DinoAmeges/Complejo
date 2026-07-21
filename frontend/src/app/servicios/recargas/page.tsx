'use client';

import { motion } from 'framer-motion';
import { Smartphone, CheckCircle, ArrowRight, Zap, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const features = [
  'Recargas instantáneas 24/7',
  'Múltiples operadores soportados',
  'Comisiones atractivas',
  'API robusta y documentada',
  'Panel de control completo',
  'Soporte dedicado',
];

const stats = [
  { icon: Zap, label: 'Instantáneo' },
  { icon: CreditCard, label: 'Seguro' },
  { icon: Smartphone, label: 'Multi-ops' },
  { icon: Zap, label: '24/7' },
];

export default function ServiciosRecargasPage() {
  return (
    <div className="min-h-screen pt-16">
      <section className="relative section-padding overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 via-transparent to-rose-500/5" />
        <div className="absolute inset-0 grid-pattern" />
        <div className="container-tight relative z-10">
          <div className="grid gap-16 lg:grid-cols-2 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-500/10 text-pink-600 text-sm font-medium mb-6">
                <Smartphone className="h-4 w-4" /> Recargas Digitales
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold mb-6">
                Recargas <span className="gradient-text">fáciles</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                Sistema de recargas para servicios de telecomunicaciones y entretenimiento.
              </p>
              <ul className="space-y-3 mb-10">
                {features.map((f) => (
                  <li key={f} className="flex items-center"><CheckCircle className="mr-3 h-5 w-5 text-green-500 shrink-0" />{f}</li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-4">
                <Link href="/registro"><Button size="lg" className="bg-gradient-to-r from-pink-500 to-rose-500 group">Crear cuenta<ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" /></Button></Link>
                <Link href="/contacto"><Button size="lg" variant="outline">Más información</Button></Link>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
              <div className="grid grid-cols-2 gap-4">
                {stats.map((s) => (
                  <div key={s.label} className="bg-card border rounded-2xl p-6 text-center card-hover">
                    <s.icon className="h-8 w-8 mx-auto mb-3 text-pink-500" />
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
