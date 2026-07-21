'use client';

import { motion } from 'framer-motion';
import { Server, CheckCircle, ArrowRight, Shield, Clock, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const features = [
  '99.9% de uptime garantizado',
  'CDN global con más de 100 nodos',
  'Backup automático diario',
  'SSL gratuito incluido',
  'Soporte técnico 24/7',
  'Escalabilidad automática',
];

const stats = [
  { icon: Shield, label: 'Seguridad' },
  { icon: Clock, label: '24/7' },
  { icon: Globe, label: 'Global' },
  { icon: Server, label: 'Premium' },
];

export default function ServiciosHostingPage() {
  return (
    <div className="min-h-screen pt-16">
      <section className="relative section-padding overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-teal-500/5" />
        <div className="absolute inset-0 grid-pattern" />
        <div className="container-tight relative z-10">
          <div className="grid gap-16 lg:grid-cols-2 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 text-emerald-600 text-sm font-medium mb-6">
                <Server className="h-4 w-4" /> Hosting & Servidores
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold mb-6">
                Hosting <span className="gradient-text">premium</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                Infraestructura de servidor de alto rendimiento para tu negocio digital.
              </p>
              <ul className="space-y-3 mb-10">
                {features.map((f) => (
                  <li key={f} className="flex items-center"><CheckCircle className="mr-3 h-5 w-5 text-green-500 shrink-0" />{f}</li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-4">
                <Link href="/registro"><Button size="lg" className="bg-gradient-to-r from-emerald-500 to-teal-500 group">Ver planes<ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" /></Button></Link>
                <Link href="/contacto"><Button size="lg" variant="outline">Contactar soporte</Button></Link>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
              <div className="grid grid-cols-2 gap-4">
                {stats.map((s) => (
                  <div key={s.label} className="bg-card border rounded-2xl p-6 text-center card-hover">
                    <s.icon className="h-8 w-8 mx-auto mb-3 text-emerald-500" />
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
