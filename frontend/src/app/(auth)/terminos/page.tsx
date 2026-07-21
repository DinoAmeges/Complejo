'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, FileText, Scale, Shield, Users, AlertTriangle } from 'lucide-react';

const sections = [
  {
    icon: FileText,
    title: '1. Acceptance of Terms',
    content:
      'By accessing and using Complejo Alpha ("the Platform"), you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you may not access the Platform. These terms constitute a legally binding agreement between you ("User", "you") and Complejo Alpha ("we", "us", "the Company").',
  },
  {
    icon: Users,
    title: '2. User Accounts',
    content:
      'You must be at least 18 years old to create an account. You are responsible for maintaining the confidentiality of your credentials. You must provide accurate and complete information during registration. We reserve the right to suspend or terminate accounts that violate these terms. You are solely responsible for all activities that occur under your account.',
  },
  {
    icon: Shield,
    title: '3. Privacy and Data Protection',
    content:
      'Your use of the Platform is also governed by our Privacy Policy. We collect and process personal data in accordance with applicable data protection laws, including GDPR and local regulations. We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.',
  },
  {
    icon: Scale,
    title: '4. Services and Fees',
    content:
      'Complejo Alpha provides digital management services for sports complexes, including but not limited to reservations, streaming, hosting, and academy management. Fees for premium services are clearly displayed before purchase. All prices are in local currency and include applicable taxes unless stated otherwise. We reserve the right to modify fees with 30 days prior notice.',
  },
  {
    icon: AlertTriangle,
    title: '5. Limitation of Liability',
    content:
      'Complejo Alpha shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the Platform. Our total liability shall not exceed the amount paid by you in the twelve (12) months preceding the claim. We do not guarantee uninterrupted or error-free operation of the Platform.',
  },
  {
    icon: FileText,
    title: '6. Intellectual Property',
    content:
      'All content, trademarks, logos, and intellectual property on the Platform are owned by or licensed to Complejo Alpha. You may not reproduce, distribute, modify, or create derivative works without our express written permission. User-generated content remains your property, but you grant us a non-exclusive license to use it in connection with the Platform.',
  },
  {
    icon: Scale,
    title: '7. Termination',
    content:
      'We may terminate or suspend your account at any time, with or without cause, with or without notice. Upon termination, your right to use the Platform ceases immediately. You may request account deletion by contacting our support team. Certain provisions of these terms will survive termination.',
  },
  {
    icon: FileText,
    title: '8. Changes to Terms',
    content:
      'We reserve the right to modify these Terms and Conditions at any time. Material changes will be communicated via email or Platform notification at least 30 days before they take effect. Continued use of the Platform after changes constitute acceptance of the new terms.',
  },
];

export default function TermsPage() {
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
              <Scale className="w-5 h-5 text-primary" />
            </div>
            <Badge>Términos y Condiciones</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-display mb-4">
            Términos y Condiciones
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

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-12 text-center text-sm text-muted-foreground"
        >
          <p>
            Si tienes preguntas sobre estos términos, contacta a{' '}
            <span className="text-foreground font-medium">legal@complejoalfa.com</span>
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
