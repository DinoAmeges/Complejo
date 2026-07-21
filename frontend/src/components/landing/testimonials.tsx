'use client';

import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';

const testimonials = [
  {
    name: 'Carlos Méndez',
    role: 'CEO, TechStart',
    content: 'Increíble plataforma. Pasamos de no tener presencia digital a tener un ecosistema completo en menos de una semana. El soporte es excepcional.',
    rating: 5,
    avatar: 'CM',
  },
  {
    name: 'Laura Gutiérrez',
    role: 'Directora, Academy Pro',
    content: 'La academia digital transformó nuestra forma de enseñar. Los estudiantes están más enganchados que nunca con el sistema de gamificación.',
    rating: 5,
    avatar: 'LG',
  },
  {
    name: 'Martín López',
    role: 'Fundador, StreamHub',
    content: 'El servicio de streaming es de otro nivel. Calidad 4K sin interrupciones, y el panel de analytics nos da insights que antes era imposible obtener.',
    rating: 5,
    avatar: 'ML',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

export function Testimonials() {
  return (
    <section className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 dot-pattern opacity-30" />
      <div className="container-tight relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 text-amber-600 text-sm font-medium mb-6">
            <Star className="h-4 w-4 fill-amber-500" />
            Testimonios
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Lo que dicen nuestros{' '}
            <span className="gradient-text">clientes</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Miles de empresas ya confían en nosotros para impulsar su negocio digital.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid gap-6 md:grid-cols-3"
        >
          {testimonials.map((testimonial) => (
            <motion.div
              key={testimonial.name}
              variants={itemVariants}
              className="relative bg-card border rounded-2xl p-7 card-hover group"
            >
              <Quote className="absolute top-6 right-6 h-8 w-8 text-primary/10 group-hover:text-primary/20 transition-colors" />

              <div className="flex gap-1 mb-4">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>

              <p className="text-muted-foreground leading-relaxed mb-6">
                &ldquo;{testimonial.content}&rdquo;
              </p>

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-white font-semibold text-sm">
                  {testimonial.avatar}
                </div>
                <div>
                  <div className="font-semibold text-sm">{testimonial.name}</div>
                  <div className="text-xs text-muted-foreground">{testimonial.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
