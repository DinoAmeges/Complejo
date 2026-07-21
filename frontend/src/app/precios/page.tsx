'use client';

import { motion } from 'framer-motion';
import { Check, Star, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const plans = [
  {
    name: 'Básico',
    price: '$9.99',
    period: '/mes',
    description: 'Perfecto para empezar',
    features: ['1 usuario', 'Soporte por email', '5GB almacenamiento', 'Acceso básico', '1 servicio'],
    popular: false,
  },
  {
    name: 'Profesional',
    price: '$29.99',
    period: '/mes',
    description: 'Para negocios en crecimiento',
    features: ['10 usuarios', 'Soporte prioritario', '50GB almacenamiento', 'Acceso completo', 'Todos los servicios', 'API access', 'Reportes avanzados'],
    popular: true,
  },
  {
    name: 'Enterprise',
    price: '$99.99',
    period: '/mes',
    description: 'Para grandes organizaciones',
    features: ['Usuarios ilimitados', 'Soporte 24/7', 'Almacenamiento ilimitado', 'Acceso completo', 'Todos los servicios', 'API access', 'Reportes personalizados', 'Manager dedicado', 'SLA garantizado'],
    popular: false,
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

export default function PreciosPage() {
  return (
    <div className="min-h-screen pt-16">
      <section className="relative section-padding overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="absolute inset-0 grid-pattern" />
        <div className="container-tight relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4 text-primary" /> Precios
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold mb-6">
              Planes <span className="gradient-text">transparentes</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Elige el plan perfecto para tus necesidades. Sin sorpresas, sin contratos a largo plazo.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-tight">
          <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <motion.div
                key={plan.name}
                variants={itemVariants}
                className={`relative flex flex-col bg-card border rounded-2xl p-8 ${plan.popular ? 'border-primary shadow-xl shadow-primary/10 scale-[1.02]' : 'card-hover'}`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-sm font-medium shadow-lg">
                      <Star className="h-4 w-4 fill-current" /> Más popular
                    </span>
                  </div>
                )}
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <p className="text-muted-foreground text-sm mb-6">{plan.description}</p>
                <div className="mb-6">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center text-sm">
                      <Check className="mr-3 h-4 w-4 text-green-500 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href="/registro" className="mt-auto">
                  <Button className="w-full h-12" variant={plan.popular ? 'default' : 'outline'} size="lg">
                    Empezar ahora
                  </Button>
                </Link>
              </motion.div>
            ))}
          </motion.div>

          <div className="text-center mt-12">
            <p className="text-muted-foreground">
              ¿Necesitas algo personalizado?{' '}
              <a href="/contacto" className="text-primary font-medium hover:underline">Contacta con nosotros</a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
