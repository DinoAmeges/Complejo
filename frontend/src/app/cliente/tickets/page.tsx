'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Headphones, Plus, Search, MessageSquare, Clock, CheckCircle, AlertTriangle, ChevronRight,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { PageHeader } from '@/components/dashboard/page-header';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

const priorityConfig: Record<string, { label: string; className: string }> = {
  high: { label: 'Alta', className: 'bg-red-100 text-red-700' },
  medium: { label: 'Media', className: 'bg-yellow-100 text-yellow-700' },
  low: { label: 'Baja', className: 'bg-gray-100 text-gray-700' },
};

export default function TicketsPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const { data: ticketsData, isLoading } = useQuery({
    queryKey: ['support', 'tickets', 'my'],
    queryFn: async () => {
      const { data } = await api.get('/support/tickets/my');
      return data;
    },
  });

  const tickets = Array.isArray(ticketsData?.data) ? ticketsData.data : Array.isArray(ticketsData) ? ticketsData : [];

  const filteredTickets = tickets.filter((t: any) => {
    const matchesSearch =
      (t.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.subject || t.title || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || t.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const openCount = tickets.filter((t: any) => t.status === 'open').length;
  const inProgressCount = tickets.filter((t: any) => t.status === 'in_progress').length;
  const resolvedCount = tickets.filter((t: any) => t.status === 'resolved' || t.status === 'closed').length;

  if (isLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Tickets de Soporte" sidebar="client">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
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
      <DashboardLayout title="Tickets de Soporte" sidebar="client">
        <div className="space-y-6">
          <PageHeader
            title="Tickets de Soporte"
            description="Gestiona tus consultas y solicitudes de soporte"
            breadcrumbs={[{ label: 'Inicio', href: '/cliente' }, { label: 'Soporte', href: '/cliente/soporte' }, { label: 'Tickets' }]}
            actions={
              <Button onClick={() => router.push('/cliente/tickets/nuevo')}>
                <Plus className="h-4 w-4 mr-2" />
                Nuevo Ticket
              </Button>
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard title="Tickets abiertos" value={openCount} icon={AlertTriangle} color="text-orange-500" bgColor="bg-orange-500/10" />
            <StatCard title="En progreso" value={inProgressCount} icon={Clock} color="text-blue-500" bgColor="bg-blue-500/10" />
            <StatCard title="Resueltos" value={resolvedCount} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Buscar por ID o asunto..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                </div>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-4 py-2 rounded-lg border bg-background text-sm">
                  <option value="all">Todos los estados</option>
                  <option value="open">Abiertos</option>
                  <option value="in_progress">En progreso</option>
                  <option value="resolved">Resueltos</option>
                  <option value="closed">Cerrados</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Headphones className="h-5 w-5 text-primary" />
                <span>Mis Tickets</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredTickets.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">No se encontraron tickets</div>
                ) : (
                  filteredTickets.map((ticket: any, index: number) => {
                    const status = statusConfig[ticket.status] || statusConfig.open;
                    const StatusIcon = status.icon;
                    return (
                      <motion.div
                        key={ticket.id || index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border rounded-xl p-4 hover:shadow-md transition-shadow cursor-pointer"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4">
                            <div className={`w-10 h-10 rounded-full ${status.bg} flex items-center justify-center`}>
                              <StatusIcon className={`h-5 w-5 ${status.color}`} />
                            </div>
                            <div>
                              <div className="flex items-center space-x-2 flex-wrap">
                                <span className="font-mono text-sm text-muted-foreground">{ticket.id?.slice(0, 8) || 'TK'}</span>
                                <Badge variant={ticket.status === 'open' ? 'destructive' : ticket.status === 'in_progress' ? 'info' : 'success'} dot>
                                  {status.label}
                                </Badge>
                                {ticket.priority && (
                                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${priorityConfig[ticket.priority]?.className || 'bg-gray-100 text-gray-700'}`}>
                                    {priorityConfig[ticket.priority]?.label || ticket.priority}
                                  </span>
                                )}
                              </div>
                              <h3 className="font-medium mt-1">{ticket.subject || ticket.title}</h3>
                              <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                                <span>Creado: {ticket.created || ticket.createdAt}</span>
                                {ticket.lastUpdate && (
                                  <>
                                    <span>•</span>
                                    <span>Actualización: {ticket.lastUpdate}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
