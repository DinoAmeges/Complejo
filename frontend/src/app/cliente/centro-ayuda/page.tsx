'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  HelpCircle, Search, ChevronDown, ChevronUp, MessageCircle, Phone, Mail, BookOpen, Tv,
  CreditCard, Shield, Headphones, ExternalLink, Send,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { PageHeader } from '@/components/dashboard/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthGuard } from '@/components/auth-guard';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  { category: 'Streaming', question: '¿Cómo puedo renovar mi suscripción de streaming?', answer: 'Puedes renovar tu suscripción desde la sección de Streaming en tu dashboard. Haz clic en el botón "Renovar" junto al servicio que deseas renovar y sigue los pasos de pago.' },
  { category: 'Streaming', question: '¿Qué hago si olvidé mi contraseña de Netflix/Disney+?', answer: 'Puedes copiar la contraseña desde la sección de Streaming o contactar soporte para que te la reseteen. También puedes usar la opción "Olvidé mi contraseña" en el sitio del servicio.' },
  { category: 'Streaming', question: '¿Puedo cambiar de plan en mi suscripción?', answer: 'Sí, puedes cambiar de plan en cualquier momento desde la sección de Suscripciones. El cambio se aplicará en tu próximo ciclo de facturación.' },
  { category: 'Pagos', question: '¿Cómo puedo recargar mi saldo?', answer: 'Ve a la sección "Recargar Saldo" en tu dashboard. Puedes elegir entre transferencia bancaria, MercadoPago o Stripe. Sube tu comprobante y esperá la validación.' },
  { category: 'Pagos', question: '¿Puedo solicitar un reembolso?', answer: 'Sí, los reembolsos se procesan dentro de los primeros 7 días después del pago. Crea un ticket con la categoría "Pagos" explicando el motivo.' },
  { category: 'Pagos', question: '¿Cuánto tarda en procesarse una recarga por transferencia?', answer: 'Las recargas por transferencia bancaria son validadas por un administrador verificando el depósito. El proceso puede tardar hasta 24 horas hábiles.' },
  { category: 'Academia', question: '¿Cómo accedo a mis cursos?', answer: 'Ve a la sección "Academia" en tu dashboard y selecciona el curso que deseas continuar. Puedes seguir tu progreso desde ahí.' },
  { category: 'Academia', question: '¿Cómo descargo mi certificado?', answer: 'Una vez completado un curso, ve a la sección "Descargas" donde encontrarás tu certificado disponible para descargar en formato PDF.' },
  { category: 'Academia', question: '¿Puedo inscribirme a múltiples cursos?', answer: 'Sí, puedes inscribirte a tantos cursos como quieras. No hay límite de cursos simultáneos.' },
  { category: 'Cuenta', question: '¿Cómo cambio mi contraseña?', answer: 'Ve a la sección "Seguridad" en tu configuración. Ahí podrás cambiar tu contraseña actual por una nueva.' },
  { category: 'Cuenta', question: '¿Cómo activo la autenticación de dos factores?', answer: 'En la sección "Seguridad" encontrarás la opción de activar 2FA. Sigue las instrucciones para configurarla con tu teléfono.' },
  { category: 'Soporte', question: '¿Cuánto tarda en responder soporte?', answer: 'Nuestro tiempo promedio de respuesta es de 2-4 horas durante horario laboral (9am-6pm). Los tickets urgentes tienen prioridad.' },
];

const categories = [
  { id: 'all', label: 'Todas', icon: HelpCircle },
  { id: 'Streaming', label: 'Streaming', icon: Tv },
  { id: 'Pagos', label: 'Pagos', icon: CreditCard },
  { id: 'Academia', label: 'Academia', icon: BookOpen },
  { id: 'Cuenta', label: 'Cuenta', icon: Shield },
  { id: 'Soporte', label: 'Soporte', icon: Headphones },
];

const contactMethods = [
  { icon: MessageCircle, label: 'Chat en Vivo', description: 'Respuesta inmediata', color: 'text-green-500', bg: 'bg-green-500/10' },
  { icon: Phone, label: 'Teléfono', description: '+54 11 1234-5678', color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { icon: Mail, label: 'Email', description: 'soporte@complejo.com', color: 'text-purple-500', bg: 'bg-purple-500/10' },
];

export default function HelpCenterPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const filteredFaq = faqData.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Centro de Ayuda" sidebar="client">
        <div className="space-y-6">
          <PageHeader
            title="Centro de Ayuda"
            description="Encuentra respuestas a tus preguntas o contacta a soporte"
            breadcrumbs={[{ label: 'Inicio', href: '/cliente' }, { label: 'Centro de Ayuda' }]}
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-primary/10 via-primary/5 to-background rounded-2xl p-8 border text-center"
          >
            <HelpCircle className="h-12 w-12 mx-auto text-primary mb-4" />
            <h2 className="text-2xl font-bold mb-2">¿Cómo podemos ayudarte?</h2>
            <p className="text-muted-foreground mb-6">Busca en nuestras preguntas frecuentes o contacta a nuestro equipo de soporte</p>
            <div className="max-w-xl mx-auto relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input placeholder="Buscar preguntas frecuentes..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-12 py-6 text-lg" />
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {contactMethods.map((method, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => router.push('/cliente/tickets/nuevo')}>
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full ${method.bg} flex items-center justify-center`}>
                      <method.icon className={`h-6 w-6 ${method.color}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold">{method.label}</h3>
                      <p className="text-sm text-muted-foreground">{method.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Button key={cat.id} variant={selectedCategory === cat.id ? 'default' : 'outline'} size="sm" onClick={() => setSelectedCategory(cat.id)}>
                <cat.icon className="h-4 w-4 mr-2" />{cat.label}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <HelpCircle className="h-5 w-5 text-primary" />
                    <span>Preguntas Frecuentes</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {filteredFaq.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">No se encontraron preguntas</div>
                    ) : (
                      filteredFaq.map((faq, index) => (
                        <div key={index} className="border rounded-lg overflow-hidden">
                          <button className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors" onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}>
                            <div className="flex items-center gap-3">
                              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-secondary/10 text-secondary">{faq.category}</span>
                              <span className="font-medium">{faq.question}</span>
                            </div>
                            {expandedFaq === index ? <ChevronUp className="h-5 w-5 shrink-0 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground" />}
                          </button>
                          {expandedFaq === index && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="px-4 pb-4">
                              <p className="text-muted-foreground">{faq.answer}</p>
                            </motion.div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Enlaces Útiles</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {[
                    { label: 'Mis Tickets', href: '/cliente/tickets' },
                    { label: 'Mis Compras', href: '/cliente/compras' },
                    { label: 'Mi Academia', href: '/cliente/academia' },
                    { label: 'Mis Facturas', href: '/cliente/facturas' },
                    { label: 'Configuración', href: '/cliente/configuracion' },
                  ].map((link, index) => (
                    <a
                      key={index}
                      href={link.href}
                      className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors text-sm"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </a>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
