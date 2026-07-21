'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';

const faqs = [
  {
    question: '¿Cómo funciona el período de prueba?',
    answer: 'Ofrecemos 14 días de prueba gratuita sin tarjeta de crédito. Tienes acceso completo a todas las funcionalidades del plan que elijas.',
  },
  {
    question: '¿Puedo cambiar de plan en cualquier momento?',
    answer: 'Sí, puedes actualizar o cambiar tu plan en cualquier momento desde tu panel de control. Los cambios se aplican inmediatamente con prorrateo.',
  },
  {
    question: '¿Qué métodos de pago aceptan?',
    answer: 'Aceptamos todas las tarjetas de crédito y débito, transferencia bancaria, Mercado Pago y criptomonedas.',
  },
  {
    question: '¿Mis datos están seguros?',
    answer: 'Absolutamente. Utilizamos encriptación de extremo a extremo, backups diarios y cumplimos con GDPR y todas las normativas de protección de datos.',
  },
  {
    question: '¿Ofrecen soporte en español?',
    answer: 'Sí, nuestro equipo de soporte habla español y está disponible 24/7 por chat, email y teléfono.',
  },
  {
    question: '¿Puedo cancelar mi suscripción?',
    answer: 'Sí, puedes cancelar en cualquier momento sin penalizaciones. Mantienes el acceso hasta el final de tu período de facturación.',
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="section-padding relative">
      <div className="container-tight">
        <div className="grid gap-16 lg:grid-cols-2">
          {/* Left */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <HelpCircle className="h-4 w-4" />
              FAQ
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">
              Preguntas{' '}
              <span className="gradient-text">frecuentes</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              ¿Tienes alguna pregunta? Encuentra la respuesta aquí o contacta a nuestro equipo de soporte.
            </p>
            <div className="glass rounded-2xl p-6">
              <h3 className="font-semibold mb-2">¿No encontraste tu respuesta?</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Nuestro equipo está disponible 24/7 para ayudarte.
              </p>
              <a href="/contacto" className="text-sm font-medium text-primary hover:underline">
                Contactar soporte →
              </a>
            </div>
          </motion.div>

          {/* Right - FAQ items */}
          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <motion.div
                key={faq.question}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
              >
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="w-full text-left bg-card border rounded-xl p-5 hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-semibold text-sm">{faq.question}</h3>
                    <ChevronDown
                      className={`h-5 w-5 text-muted-foreground flex-shrink-0 transition-transform duration-200 ${
                        openIndex === index ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                  <AnimatePresence>
                    {openIndex === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
