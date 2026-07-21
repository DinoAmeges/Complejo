'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Headphones, MessageSquare, Clock, CheckCircle, Search, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthGuard } from '@/components/auth-guard';
import { useSupport } from '@/hooks/useSupport';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const priorityColors: Record<string, string> = {
  low: 'bg-gray-500/10 text-gray-500',
  medium: 'bg-blue-500/10 text-blue-600',
  high: 'bg-orange-500/10 text-orange-600',
  urgent: 'bg-red-500/10 text-red-600',
};

const statusColors: Record<string, string> = {
  open: 'bg-green-500/10 text-green-600',
  in_progress: 'bg-blue-500/10 text-blue-600',
  waiting: 'bg-yellow-500/10 text-yellow-600',
  resolved: 'bg-violet-500/10 text-violet-600',
  closed: 'bg-gray-500/10 text-gray-500',
};

export default function AdminSoportePage() {
  const { useGetTickets, useUpdateTicketStatus } = useSupport();
  const { data: ticketsData, isLoading } = useGetTickets();
  const updateStatus = useUpdateTicketStatus();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewTicket, setViewTicket] = useState<any>(null);
  const ITEMS_PER_PAGE = 10;

  const tickets = Array.isArray(ticketsData) ? ticketsData : (ticketsData?.data || []);

  const filteredTickets = tickets.filter((t: any) => {
    const matchSearch = !searchQuery || t.subject?.toLowerCase().includes(searchQuery.toLowerCase()) || t.ticket_number?.includes(searchQuery);
    const matchStatus = filterStatus === 'Todos' || t.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalPages = Math.ceil(filteredTickets.length / ITEMS_PER_PAGE);
  const paginatedTickets = filteredTickets.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const totalTickets = tickets.length;
  const openTickets = tickets.filter((t: any) => t.status === 'open').length;
  const inProgressTickets = tickets.filter((t: any) => t.status === 'in_progress').length;
  const resolvedTickets = tickets.filter((t: any) => t.status === 'resolved' || t.status === 'closed').length;

  const handleStatusChange = async (ticketId: string, newStatus: string) => {
    await updateStatus.mutateAsync({ id: ticketId, status: newStatus as any });
  };

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
      <DashboardLayout title="Soporte al Cliente">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total tickets" value={totalTickets} icon={Headphones} color="text-blue-600" bgColor="bg-blue-500/10" />
            <StatCard title="Abiertos" value={openTickets} icon={MessageSquare} color="text-green-600" bgColor="bg-green-500/10" />
            <StatCard title="En progreso" value={inProgressTickets} icon={Clock} color="text-yellow-600" bgColor="bg-yellow-500/10" />
            <StatCard title="Resueltos" value={resolvedTickets} icon={CheckCircle} color="text-violet-600" bgColor="bg-violet-500/10" />
          </div>

          <div className="bg-card border rounded-xl p-4">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="flex gap-2 flex-wrap">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Buscar ticket..." className="pl-9 h-9 w-56" value={searchQuery} onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }} />
                </div>
                <select className="h-9 rounded-lg border bg-background px-3 text-sm" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setCurrentPage(1); }}>
                  <option>Todos</option>
                  <option value="open">Abierto</option>
                  <option value="in_progress">En progreso</option>
                  <option value="waiting">Esperando</option>
                  <option value="resolved">Resuelto</option>
                  <option value="closed">Cerrado</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-card border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="p-4 font-medium">Ticket</th>
                    <th className="p-4 font-medium">Asunto</th>
                    <th className="p-4 font-medium">Prioridad</th>
                    <th className="p-4 font-medium">Estado</th>
                    <th className="p-4 font-medium hidden md:table-cell">Fecha</th>
                    <th className="p-4 font-medium text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Cargando...</td></tr>
                  ) : paginatedTickets.length === 0 ? (
                    <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No se encontraron tickets</td></tr>
                  ) : paginatedTickets.map((ticket: any) => (
                    <tr key={ticket.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="p-4 font-mono text-xs">{ticket.ticket_number || ticket.id?.slice(0, 8)}</td>
                      <td className="p-4">{ticket.subject}</td>
                      <td className="p-4">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${priorityColors[ticket.priority] || ''}`}>
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="p-4">
                        <select
                          className="h-7 rounded border bg-background px-2 text-xs"
                          value={ticket.status}
                          onChange={e => handleStatusChange(ticket.id, e.target.value)}
                        >
                          <option value="open">Abierto</option>
                          <option value="in_progress">En progreso</option>
                          <option value="waiting">Esperando</option>
                          <option value="resolved">Resuelto</option>
                          <option value="closed">Cerrado</option>
                        </select>
                      </td>
                      <td className="p-4 text-muted-foreground text-xs hidden md:table-cell">
                        {new Date(ticket.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewTicket(ticket)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {(currentPage - 1) * ITEMS_PER_PAGE + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, filteredTickets.length)} de {filteredTickets.length}
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        <Dialog open={!!viewTicket} onOpenChange={() => setViewTicket(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{viewTicket?.subject}</DialogTitle>
            </DialogHeader>
            {viewTicket && (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Número:</span><span className="font-mono">{viewTicket.ticket_number}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Estado:</span><span>{viewTicket.status}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Prioridad:</span><span>{viewTicket.priority}</span></div>
                {viewTicket.user && (
                  <div className="flex justify-between"><span className="text-muted-foreground">Cliente:</span><span>{viewTicket.user.email}</span></div>
                )}
                <div className="pt-2 border-t">
                  <p className="font-medium mb-1">Descripción:</p>
                  <p className="text-muted-foreground">{viewTicket.description}</p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </DashboardLayout>
    </AuthGuard>
  );
}
