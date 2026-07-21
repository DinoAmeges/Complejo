'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { AuthGuard } from '@/components/auth-guard';
import { TicketDetail } from '@/components/tickets/ticket-detail';
import { Ticket } from '@/components/tickets/ticket-card';

const mockTicket: Ticket = {
  id: 'TK-001',
  subject: 'No puedo acceder a mi cuenta de Netflix',
  description: 'Cuando intento iniciar sesión me sale error de credenciales, pero estoy seguro de que la contraseña es correcta. Ya intenté resetear la contraseña pero no me llega el email de recuperación.',
  client: 'Carlos Méndez',
  clientEmail: 'carlos.mendez@email.com',
  priority: 'Alta',
  status: 'En progreso',
  category: 'Acceso',
  date: '2026-07-08 09:15',
  lastUpdate: 'Hace 2h',
  messages: 7,
  attachments: 1,
  assignee: 'Pedro Álvarez',
  tags: ['Netflix', 'Acceso', 'Urgente'],
};

export default function AdminTicketDetailPage() {
  const [ticket] = useState<Ticket>(mockTicket);

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
      <DashboardLayout title="Detalle de Ticket">
        <TicketDetail
          ticket={ticket}
          onBack={() => window.history.back()}
        />
      </DashboardLayout>
    </AuthGuard>
  );
}
