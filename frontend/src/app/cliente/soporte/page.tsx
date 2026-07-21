'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Headphones, Plus, MessageSquare, Clock, CheckCircle, AlertTriangle, Send, HelpCircle,
  ChevronDown, ChevronUp, Phone, Mail, Zap,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

const statusConfig: Record<string, { label: string; icon: any; color: string; bg: string }> = {
  open: { label: 'Abierto', icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  in_progress: { label: 'En Progreso', icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  resolved: { label: 'Resuelto', icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10' },
  closed: { label: 'Cerrado', icon: CheckCircle, color: 'text-gray-500', bg: 'bg-gray-500/10' },
};

const faqItems = [
  { question: '¿Cómo puedo renovar mi suscripción?', answer: 'Puedes renovar tu suscripción desde la sección de Streaming haciendo clic en el botón "Renovar" junto a cada servicio.' },
  { question: '¿Qué hago si olvidé mi contraseña de streaming?', answer: 'Puedes copiar la contraseña desde la sección de Streaming o contactar soporte para que te la reseteen.' },
  { question: '¿Puedo solicitar un reembolso?', answer: 'Sí, los reembolsos se procesan dentro de los primeros 7 días después del pago. Crea un ticket con la categoría "Pagos".' },
  { question: '¿Cómo accedo a mis cursos?', answer: 'Ve a la sección "Academia" en tu dashboard y selecciona el curso que deseas continuar.' },
  { question: '¿Cuánto tarda en responder soporte?', answer: 'Nuestro tiempo promedio de respuesta es de 2-4 horas durante horario laboral (9am-6pm).' },
];

export default function SupportPage() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const { data: ticketsData, isLoading } = useQuery({
    queryKey: ['support', 'tickets', 'my'],
    queryFn: async () => {
      const { data } = await api.get('/support/tickets/my');
      return data;
    },
  });

  const tickets = Array.isArray(ticketsData?.data) ? ticketsData.data : Array.isArray(ticketsData) ? ticketsData : [];

  const openCount = tickets.filter((t: any) => t.status === 'open').length;
  const inProgressCount = tickets.filter((t: any) => t.status === 'in_progress').length;
  const resolvedCount = tickets.filter((t: any) => t.status === 'resolved' || t.status === 'closed').length;

  if (isLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Soporte Técnico" sidebar="client">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-64 rounded-xl" />
          </div>
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Soporte Técnico" sidebar="client">
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold">Mis Tickets</h2>
              <p className="text-muted-foreground">Gestiona tus consultas y solicitudes de soporte.</p>
            </div>
            <Button onClick={() => setShowCreateForm(!showCreateForm)}>
              <Plus className="h-4 w-4 mr-2" />Nuevo Ticket
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard title="Tickets abiertos" value={openCount} icon={AlertTriangle} color="text-orange-500" bgColor="bg-orange-500/10" />
            <StatCard title="En progreso" value={inProgressCount} icon={Clock} color="text-blue-500" bgColor="bg-blue-500/10" />
            <StatCard title="Resueltos" value={resolvedCount} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
            <StatCard title="Tiempo promedio" value="2.5h" icon={Zap} color="text-purple-500" bgColor="bg-purple-500/10" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Historial de Tickets</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {tickets.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground">No tienes tickets</div>
                    ) : (
                      tickets.map((ticket: any) => {
                        const status = statusConfig[ticket.status] || statusConfig.open;
                        const StatusIcon = status.icon;
                        return (
                          <motion.div key={ticket.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-lg border hover:shadow-md transition-shadow cursor-pointer">
                            <div className="flex items-start justify-between">
                              <div className="flex items-start space-x-4">
                                <div className={`w-10 h-10 rounded-full ${status.bg} flex items-center justify-center`}>
                                  <StatusIcon className={`h-5 w-5 ${status.color}`} />
                                </div>
                                <div>
                                  <div className="flex items-center space-x-2">
                                    <span className="font-mono text-sm text-muted-foreground">{ticket.id?.slice(0, 8) || 'TK'}</span>
                                    <Badge variant={ticket.status === 'open' ? 'destructive' : ticket.status === 'in_progress' ? 'info' : 'success'} dot>{status.label}</Badge>
                                    {ticket.priority && (
                                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ticket.priority === 'high' ? 'bg-red-100 text-red-700' : ticket.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'}`}>
                                        {ticket.priority === 'high' ? 'Alta' : ticket.priority === 'medium' ? 'Media' : 'Baja'}
                                      </span>
                                    )}
                                  </div>
                                  <h3 className="font-medium mt-1">{ticket.subject || ticket.title}</h3>
                                  <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                                    <span>Creado: {ticket.created || ticket.createdAt}</span>
                                  </div>
                                </div>
                              </div>
                              <Button variant="ghost" size="sm">Ver Detalle</Button>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-primary/20">
                <CardHeader className="bg-gradient-to-r from-primary/5 to-secondary/5">
                  <CardTitle className="flex items-center space-x-2">
                    <MessageSquare className="h-5 w-5 text-primary" />
                    <span>Chat en Vivo</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-4">
                    <div className="bg-muted/50 rounded-lg p-3">
                      <p className="text-sm"><span className="font-medium">Soporte:</span> ¡Hola! ¿En qué puedo ayudarte hoy?</p>
                      <p className="text-xs text-muted-foreground mt-1">Hace 5 min</p>
                    </div>
                    <div className="flex space-x-2">
                      <Input placeholder="Escribe tu mensaje..." value={chatMessage} onChange={(e) => setChatMessage(e.target.value)} className="flex-1" />
                      <Button size="icon"><Send className="h-4 w-4" /></Button>
                    </div>
                    <div className="flex items-center justify-center space-x-4 pt-2 border-t">
                      <div className="flex items-center space-x-1 text-xs text-muted-foreground"><Phone className="h-3 w-3" /><span>+54 11 1234-5678</span></div>
                      <div className="flex items-center space-x-1 text-xs text-muted-foreground"><Mail className="h-3 w-3" /><span>soporte@complejo.com</span></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <HelpCircle className="h-5 w-5 text-primary" />
                    <span>Preguntas Frecuentes</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {faqItems.map((faq, index) => (
                      <div key={index} className="border rounded-lg overflow-hidden">
                        <button className="w-full flex items-center justify-between p-3 text-left hover:bg-muted/50 transition-colors" onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}>
                          <span className="text-sm font-medium pr-2">{faq.question}</span>
                          {expandedFaq === index ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
                        </button>
                        {expandedFaq === index && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="px-3 pb-3">
                            <p className="text-sm text-muted-foreground">{faq.answer}</p>
                          </motion.div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
