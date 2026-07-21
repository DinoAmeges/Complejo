'use client';

import { motion } from 'framer-motion';
import { Shield, Zap, Headphones, RefreshCw, Lock, BarChart3 } from 'lucide-react';

const reasons = [
  {
    icon: Shield,
    title: 'Seguridad garantizada',
    description: 'Encriptación de extremo a extremo y cumplimiento con todas las normativas de protección de datos.',
  },
  {
    icon: Zap,
    title: 'Ultra rápido',
    description: 'Infraestructura optimizada con CDN global para tiempos de carga mínimos.',
  },
  {
    icon: Headphones,
    title: 'Soporte 24/7',
    description: 'Equipo de soporte disponible todo el día, todos los días del año.',
  },
  {
    icon: RefreshCw,
    title: 'Escalable',
    description: 'Crece sin límites. Nuestra infraestructura se adapta a tu demanda.',
  },
  {
    icon: Lock,
    title: 'Datos seguros',
    description: 'Backups automáticos diarios y recuperación de datos garantizada.',
  },
  {
    icon: BarChart3,
    title: 'Analytics avanzado',
    description: 'Dashboards en tiempo real con métricas que importan para tu negocio.',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

export function WhyChooseUs() {
  return (
    <section className="section-padding relative">
      <div className="container-tight">
        <div className="grid gap-16 lg:grid-cols-2 items-center">
          {/* Left */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-6">
              ¿Por qué nosotros?
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">
              La plataforma que{' '}
              <span className="gradient-text">confían</span>{' '}
              miles de empresas
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              No somos solo otra plataforma más. Somos tu socio estratégico en el crecimiento digital, con tecnología de vanguardia y soporte excepcional.
            </p>

            <div className="space-y-4">
              {[
                'Más de 10,000 empresas confían en nosotros',
                '99.9% de uptime garantizado',
                'Soporte en español las 24 horas',
                'Sin contratos a largo plazo',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500/10">
                    <svg className="h-3.5 w-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-4"
          >
            {reasons.map((reason) => (
              <motion.div
                key={reason.title}
                variants={itemVariants}
                className="bg-card border rounded-2xl p-5 card-hover group"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 mb-3 group-hover:bg-primary/20 transition-colors">
                  <reason.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold text-sm mb-1">{reason.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{reason.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
