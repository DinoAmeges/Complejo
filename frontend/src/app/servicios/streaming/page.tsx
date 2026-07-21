'use client';

import { motion } from 'framer-motion';
import { Monitor, CheckCircle, ArrowRight, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const features = [
  'Contenido en vivo y bajo demanda',
  'Calidad hasta 4K Ultra HD',
  'Multi-dispositivo (Smart TV, móvil, tablet, PC)',
  'Función offline para descargas',
  'Perfiles múltiples por cuenta',
  'Contenido exclusivo y original',
];

const plans = [
  { name: 'Básico', price: '$9.99', features: ['1 pantalla', 'HD', 'Anuncios'] },
  { name: 'Premium', price: '$19.99', features: ['4 pantallas', '4K', 'Sin anuncios', 'Offline'], popular: true },
  { name: 'Familiar', price: '$29.99', features: ['6 pantallas', '4K', 'Sin anuncios', 'Offline', 'Contenido kids'] },
];

export default function ServiciosStreamingPage() {
  return (
    <div className="min-h-screen pt-16">
      <section className="relative section-padding overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-cyan-500/5" />
        <div className="absolute inset-0 grid-pattern" />
        <div className="container-tight relative z-10">
          <div className="grid gap-16 lg:grid-cols-2 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 text-blue-600 text-sm font-medium mb-6">
                <Monitor className="h-4 w-4" /> Streaming Premium
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold mb-6">
                Entretenimiento sin <span className="gradient-text">límites</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                Disfruta de la mejor experiencia de streaming con contenido en vivo, películas, series y mucho más.
              </p>
              <ul className="space-y-3 mb-10">
                {features.map((f) => (
                  <li key={f} className="flex items-center">
                    <CheckCircle className="mr-3 h-5 w-5 text-green-500 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-4 max-w-md">
                <Link href="/registro">
                  <Button size="lg" className="bg-gradient-to-r from-blue-500 to-cyan-500 h-12 px-8 group">
                    Comenzar ahora <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link href="/contacto">
                  <Button size="lg" variant="outline" className="h-12 px-8">Hablar con ventas</Button>
                </Link>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
              <div className="relative">
                <div className="aspect-video bg-gradient-to-br from-blue-600 to-cyan-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/20">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                    <Play className="h-10 w-10 text-white ml-1" />
                  </div>
                </div>
                <motion.div animate={{ y: [-5, 5, -5] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -bottom-4 -left-4 glass-strong rounded-2xl px-4 py-3 shadow-lg">
                  <div className="text-sm font-semibold">+10K Usuarios</div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="section-padding">
        <div className="container-tight">
          <h2 className="text-3xl font-bold text-center mb-12">Planes de <span className="gradient-text">streaming</span></h2>
          <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
            {plans.map((plan) => (
              <div key={plan.name} className={`relative flex flex-col bg-card border rounded-2xl p-7 ${plan.popular ? 'border-primary shadow-lg shadow-primary/10' : ''}`}>
                {plan.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">Popular</div>}
                <h3 className="font-bold text-lg mb-1">{plan.name}</h3>
                <div className="text-3xl font-bold mb-5">{plan.price}<span className="text-sm text-muted-foreground font-normal">/mes</span></div>
                <ul className="space-y-2 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center text-sm"><CheckCircle className="mr-2 h-4 w-4 text-green-500 shrink-0" />{f}</li>
                  ))}
                </ul>
                <Link href="/registro" className="mt-auto">
                  <Button className="w-full h-11" variant={plan.popular ? 'default' : 'outline'}>Elegir plan</Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
