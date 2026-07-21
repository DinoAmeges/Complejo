'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function Contact() {
  return (
    <section className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 hero-gradient opacity-5" />
      <div className="container-tight relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative glass-strong rounded-3xl p-10 sm:p-16 text-center overflow-hidden"
        >
          {/* Decorative elements */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute bottom-0 left-10 w-48 h-48 bg-secondary/10 rounded-full blur-2xl translate-y-1/2" />
          <div className="absolute top-10 right-10 w-32 h-32 bg-accent/10 rounded-full blur-2xl" />

          <div className="relative z-10">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary mb-8 mx-auto"
            >
              <Sparkles className="h-8 w-8 text-white" />
            </motion.div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
              ¿Listo para{' '}
              <span className="gradient-text">crecer</span>?
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-10">
              Únete a miles de empresas que ya están transformando su negocio digital con nuestra plataforma.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
              <Link href="/registro">
                <Button size="lg" className="text-base px-8 h-12 btn-glow group">
                  Comenzar ahora
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/contacto">
                <Button size="lg" variant="outline" className="text-base px-8 h-12">
                  Hablar con ventas
                </Button>
              </Link>
            </div>

            <p className="text-xs text-muted-foreground mt-6">
              Sin tarjeta de crédito requerida · 14 días gratis · Cancela cuando quieras
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
