'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useOrders } from '@/hooks/useOrders';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ShoppingCart, Search, Download, CheckCircle, Clock, XCircle, Truck, Eye, DollarSign, Package, Loader2 } from 'lucide-react';

interface Order {
  id: string;
  client?: string;
  clientEmail?: string;
  products?: string;
  total?: number;
  amount?: number;
  date?: string;
  created_at?: string;
  status: string;
  paymentMethod?: string;
}

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  pending: { label: 'Pendiente', color: 'text-yellow-600', bg: 'bg-yellow-500/10', icon: Clock },
  processing: { label: 'Procesando', color: 'text-blue-600', bg: 'bg-blue-500/10', icon: Package },
  shipped: { label: 'Enviado', color: 'text-purple-600', bg: 'bg-purple-500/10', icon: Truck },
  completed: { label: 'Completado', color: 'text-green-600', bg: 'bg-green-500/10', icon: CheckCircle },
  cancelled: { label: 'Cancelado', color: 'text-red-600', bg: 'bg-red-500/10', icon: XCircle },
};

export default function PedidosPage() {
  const { useGetOrders, useUpdateOrderStatus } = useOrders();
  const updateStatusMutation = useUpdateOrderStatus();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const { data: ordersRes, isLoading } = useGetOrders();
  const orders: Order[] = useMemo(
    () => ordersRes?.data ?? ordersRes ?? [],
    [ordersRes]
  );

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (o.client ?? '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || o.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, filterStatus, orders]);

  const updateStatus = (id: string, newStatus: string) => {
    updateStatusMutation.mutate({ id, status: newStatus });
  };

  const stats = useMemo(() => ({
    total: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    completed: orders.filter((o) => o.status === 'completed').length,
    revenue: orders.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + (o.total ?? o.amount ?? 0), 0),
  }), [orders]);

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Pedidos">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Total Pedidos" value={stats.total} icon={ShoppingCart} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Pendientes" value={stats.pending} icon={Clock} color="text-yellow-500" bgColor="bg-yellow-500/10" />
                <StatCard title="Completados" value={stats.completed} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Ingresos" value={`$${stats.revenue}`} icon={DollarSign} color="text-purple-500" bgColor="bg-purple-500/10" />
              </>
            )}
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Buscar por ID o cliente..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
                    <option value="all">Todos los estados</option>
                    <option value="pending">Pendientes</option>
                    <option value="processing">Procesando</option>
                    <option value="shipped">Enviados</option>
                    <option value="completed">Completados</option>
                    <option value="cancelled">Cancelados</option>
                  </select>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Exportar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lista de Pedidos</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">ID</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Cliente</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Total</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Fecha</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Estado</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((order) => {
                        const status = statusConfig[order.status] ?? statusConfig.pending;
                        const StatusIcon = status.icon;
                        return (
                          <tr key={order.id} className="border-b last:border-0 hover:bg-muted/50">
                            <td className="py-3 px-4 text-sm font-mono">{order.id}</td>
                            <td className="py-3 px-4">
                              <p className="font-medium">{order.client ?? '—'}</p>
                            </td>
                            <td className="py-3 px-4 font-medium text-green-500">${order.total ?? order.amount ?? 0}</td>
                            <td className="py-3 px-4 text-sm text-muted-foreground">
                              {order.created_at ? new Date(order.created_at).toLocaleDateString('es-AR') : order.date ?? '—'}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
                                <StatusIcon className="h-3 w-3" />
                                {status.label}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1">
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                  <Eye className="h-4 w-4" />
                                </Button>
                                {order.status === 'pending' && (
                                  <Button variant="ghost" size="sm" className="h-8 text-green-600" onClick={() => updateStatus(order.id, 'processing')} disabled={updateStatusMutation.isPending}>
                                    {updateStatusMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Procesar'}
                                  </Button>
                                )}
                                {order.status === 'processing' && (
                                  <Button variant="ghost" size="sm" className="h-8 text-blue-600" onClick={() => updateStatus(order.id, 'shipped')} disabled={updateStatusMutation.isPending}>
                                    Enviar
                                  </Button>
                                )}
                                {order.status === 'shipped' && (
                                  <Button variant="ghost" size="sm" className="h-8 text-green-600" onClick={() => updateStatus(order.id, 'completed')} disabled={updateStatusMutation.isPending}>
                                    Completar
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredOrders.length === 0 && (
                        <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">No hay pedidos.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
