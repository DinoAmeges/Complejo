'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, Paperclip, AlertTriangle, Info, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { PageHeader } from '@/components/dashboard/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthGuard } from '@/components/auth-guard';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

const categories = [
  { value: 'streaming', label: 'Streaming' },
  { value: 'academia', label: 'Academia' },
  { value: 'pagos', label: 'Pagos y Facturación' },
  { value: 'tecnico', label: 'Soporte Técnico' },
  { value: 'cuenta', label: 'Mi Cuenta' },
  { value: 'otro', label: 'Otro' },
];

const priorities = [
  { value: 'low', label: 'Baja', description: 'Consulta general, sin urgencia' },
  { value: 'medium', label: 'Media', description: 'Problema que afecta el uso normal' },
  { value: 'high', label: 'Alta', description: 'Problema urgente que impide el uso' },
];

export default function NewTicketPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('medium');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState('');

  const createTicket = useMutation({
    mutationFn: async (payload: { subject: string; description: string; category: string; priority: string }) => {
      const { data } = await api.post('/support/tickets', payload);
      return data;
    },
    onSuccess: (data) => {
      const result = data?.data || data;
      setTicketId(result?.id || result?.ticketId || '');
      setSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ['support', 'tickets'] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTicket.mutate({ subject, description, category, priority });
  };

  if (submitted) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Ticket Creado" sidebar="client">
          <div className="flex items-center justify-center min-h-[60vh]">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
              <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                <Send className="h-8 w-8 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Ticket Creado Exitosamente</h2>
              <p className="text-muted-foreground mb-4">
                Tu ticket ha sido registrado. Nuestro equipo de soporte te responderá pronto.
              </p>
              {ticketId && (
                <p className="text-sm text-muted-foreground mb-6">
                  ID del ticket: <span className="font-mono font-medium">{ticketId}</span>
                </p>
              )}
              <Button onClick={() => router.push('/cliente/tickets')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver a Tickets
              </Button>
            </motion.div>
          </div>
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Nuevo Ticket" sidebar="client">
        <div className="space-y-6 max-w-3xl">
          <PageHeader
            title="Crear Nuevo Ticket"
            description="Describe tu consulta o problema para que podamos ayudarte"
            breadcrumbs={[{ label: 'Inicio', href: '/cliente' }, { label: 'Tickets', href: '/cliente/tickets' }, { label: 'Nuevo Ticket' }]}
            actions={
              <Button variant="outline" onClick={() => router.push('/cliente/tickets')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver
              </Button>
            }
          />

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Info className="h-5 w-5 text-primary" />
                <span>Información del Ticket</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="subject">Asunto *</Label>
                  <Input id="subject" placeholder="Ej: Problema con acceso a Netflix" value={subject} onChange={(e) => setSubject(e.target.value)} required />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Categoría *</Label>
                    <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-background text-sm" required>
                      <option value="">Seleccionar categoría</option>
                      {categories.map((cat) => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Prioridad *</Label>
                    <div className="space-y-2">
                      {priorities.map((p) => (
                        <div
                          key={p.value}
                          className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                            priority === p.value ? 'border-primary bg-primary/5' : 'border-muted hover:bg-muted/50'
                          }`}
                          onClick={() => setPriority(p.value)}
                        >
                          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${priority === p.value ? 'border-primary' : 'border-muted-foreground'}`}>
                            {priority === p.value && <div className="w-2 h-2 rounded-full bg-primary" />}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{p.label}</p>
                            <p className="text-xs text-muted-foreground">{p.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descripción *</Label>
                  <textarea
                    id="description"
                    rows={6}
                    placeholder="Describe tu problema o consulta en detalle..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border bg-background text-sm resize-none"
                    required
                  />
                </div>

                <div className="flex items-start gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-muted-foreground">
                    Por favor, sé lo más específico posible para que pueda asistirte de la mejor manera.
                    Nuestro equipo responderá en un máximo de 24 horas hábiles.
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button type="submit" size="lg" disabled={createTicket.isPending}>
                    <Send className="h-4 w-4 mr-2" />
                    {createTicket.isPending ? 'Creando...' : 'Crear Ticket'}
                  </Button>
                  <Button type="button" variant="outline" size="lg" onClick={() => router.push('/cliente/tickets')}>
                    Cancelar
                  </Button>
                </div>

                {createTicket.isError && (
                  <p className="text-sm text-red-500">Error al crear el ticket. Intenta de nuevo.</p>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
