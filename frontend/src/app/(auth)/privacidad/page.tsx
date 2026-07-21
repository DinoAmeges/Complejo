'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock, Eye, Database, Share2, Cookie, Mail } from 'lucide-react';

const sections = [
  {
    icon: Eye,
    title: '1. Information We Collect',
    content:
      'We collect information you provide directly: name, email, phone number, payment information, and profile data. We automatically collect usage data, device information, IP addresses, and cookies when you use the Platform. This information helps us provide and improve our services.',
  },
  {
    icon: Database,
    title: '2. How We Use Your Information',
    content:
      'Your information is used to provide, maintain, and improve our services; process transactions; send administrative notifications; respond to your requests; monitor usage patterns; detect and prevent fraud; and comply with legal obligations. We may also use your data for analytics and to personalize your experience.',
  },
  {
    icon: Share2,
    title: '3. Information Sharing',
    content:
      'We do not sell your personal information. We may share data with trusted service providers who assist in operating the Platform, when required by law, to protect our rights, or in connection with a merger or acquisition. All third-party providers are contractually obligated to protect your data.',
  },
  {
    icon: Lock,
    title: '4. Data Security',
    content:
      'We implement industry-standard security measures including SSL/TLS encryption, encrypted data storage, regular security audits, access controls, and employee training. While we strive to protect your data, no method of transmission over the Internet is 100% secure.',
  },
  {
    icon: Cookie,
    title: '5. Cookies and Tracking',
    content:
      'We use essential cookies for Platform functionality, analytics cookies to understand usage patterns, and preference cookies to remember your settings. You can control cookie preferences through your browser settings. Disabling certain cookies may affect Platform functionality.',
  },
  {
    icon: Mail,
    title: '6. Your Rights',
    content:
      'You have the right to access, correct, delete, or port your personal data; opt out of marketing communications; restrict processing of your data; and withdraw consent at any time. To exercise these rights, contact our Data Protection Officer at privacy@complejoalfa.com.',
  },
  {
    icon: Database,
    title: '7. Data Retention',
    content:
      'We retain your personal data for as long as your account is active or as needed to provide services. We will also retain data as necessary to comply with legal obligations, resolve disputes, and enforce agreements. Data is securely deleted when no longer required.',
  },
  {
    icon: Lock,
    title: '8. International Transfers',
    content:
      'Your data may be transferred to and processed in countries other than your country of residence. We ensure appropriate safeguards are in place, including Standard Contractual Clauses and adequacy decisions, to protect your data during international transfers.',
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-12 sm:py-20">
        {/* Back */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver
          </Link>
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Lock className="w-5 h-5 text-primary" />
            </div>
            <Badge>Política de Privacidad</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-display mb-4">
            Política de Privacidad
          </h1>
          <p className="text-muted-foreground">
            Última actualización: 1 de enero de 2024
          </p>
        </motion.div>

        {/* Sections */}
        <div className="space-y-6">
          {sections.map((section, i) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-6 sm:p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <section.icon className="w-4 h-4 text-primary" />
                </div>
                <h2 className="text-lg font-semibold">{section.title}</h2>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {section.content}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Contact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12 bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-6 sm:p-8"
        >
          <h2 className="text-lg font-semibold mb-3">Contacto</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4">
            Si tienes preguntas sobre esta Política de Privacidad o sobre el tratamiento de tus datos,
            puedes contactar a nuestro Oficial de Protección de Datos:
          </p>
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Email:</span>{' '}
              <span className="text-foreground font-medium">privacy@complejoalfa.com</span>
            </p>
            <p>
              <span className="text-muted-foreground">Dirección:</span>{' '}
              <span className="text-foreground font-medium">Av. Principal 1234, Ciudad</span>
            </p>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center text-sm text-muted-foreground"
        >
          <p>
            Esta política es parte de nuestros{' '}
            <Link href="/terminos" className="text-foreground font-medium hover:underline">
              Términos y Condiciones
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
      {children}
    </span>
  );
}
