'use client';

import { motion } from 'framer-motion';
import { GraduationCap, CheckCircle, ArrowRight, BookOpen, Users, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const features = [
  'Cursos en vivo con instructores expertos',
  'Biblioteca de contenido bajo demanda',
  'Sistema de progreso y gamificación',
  'Certificados avalados',
  'Comunidad de estudiantes activa',
  'Tutoría personalizada',
];

const stats = [
  { icon: BookOpen, value: '500+', label: 'Cursos' },
  { icon: Users, value: '10K+', label: 'Estudiantes' },
  { icon: Award, value: '95%', label: 'Satisfacción' },
  { icon: GraduationCap, value: '50+', label: 'Instructores' },
];

export default function ServiciosAcademiaPage() {
  return (
    <div className="min-h-screen pt-16">
      <section className="relative section-padding overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 via-transparent to-purple-500/5" />
        <div className="absolute inset-0 grid-pattern" />
        <div className="container-tight relative z-10">
          <div className="grid gap-16 lg:grid-cols-2 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 text-violet-600 text-sm font-medium mb-6">
                <GraduationCap className="h-4 w-4" /> Academia Digital
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold mb-6">
                Aprende sin <span className="gradient-text">límites</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                Plataforma educativa completa con cursos, certificaciones y seguimiento de progreso.
              </p>
              <ul className="space-y-3 mb-10">
                {features.map((f) => (
                  <li key={f} className="flex items-center"><CheckCircle className="mr-3 h-5 w-5 text-green-500 shrink-0" />{f}</li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-4 max-w-md">
                <Link href="/registro"><Button size="lg" className="bg-gradient-to-r from-violet-500 to-purple-500 h-12 px-8 group">Explorar cursos<ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" /></Button></Link>
                <Link href="/contacto"><Button size="lg" variant="outline" className="h-12 px-8">Contactar</Button></Link>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
              <div className="grid grid-cols-2 gap-4">
                {stats.map((s) => (
                  <div key={s.label} className="bg-card border rounded-2xl p-6 text-center card-hover">
                    <s.icon className="h-8 w-8 mx-auto mb-3 text-violet-500" />
                    <div className="text-2xl font-bold gradient-text">{s.value}</div>
                    <div className="text-sm text-muted-foreground">{s.label}</div>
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
