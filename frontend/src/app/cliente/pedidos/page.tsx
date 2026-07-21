'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Package, Search, Truck, CheckCircle, Clock, XCircle, Eye, Download, MapPin, Calendar,
} from 'lucide-react';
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
import { useAuthStore } from '@/lib/auth-store';
import api from '@/lib/api';

const statusConfig: Record<string, { label: string; icon: any; color: string; bg: string }> = {
  delivered: { label: 'Entregado', icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10' },
  shipped: { label: 'Enviado', icon: Truck, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  processing: { label: 'Procesando', icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  cancelled: { label: 'Cancelado', icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10' },
};

function formatDate(dateStr: string) {
  try { return new Date(dateStr).toLocaleDateString('es-AR'); } catch { return dateStr; }
}

export default function OrdersPage() {
  const user = useAuthStore((s) => s.user);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const { data: ordersData, isLoading } = useQuery({
    queryKey: ['orders', 'user', user?.id],
    queryFn: async () => {
      const { data } = await api.get(`/orders/user/${user?.id}`);
      return data;
    },
    enabled: !!user?.id,
  });

  const orders = Array.isArray(ordersData?.data) ? ordersData.data : Array.isArray(ordersData) ? ordersData : [];

  const filteredOrders = orders.filter((o: any) => {
    const matchesSearch =
      (o.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.product?.name || o.product_name || o.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || o.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Mis Pedidos" sidebar="client">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
      <DashboardLayout title="Mis Pedidos" sidebar="client">
        <div className="space-y-6">
          <PageHeader
            title="Mis Pedidos"
            description="Realiza seguimiento de tus pedidos y compras físicas"
            breadcrumbs={[{ label: 'Inicio', href: '/cliente' }, { label: 'Pedidos' }]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total pedidos" value={orders.length} icon={Package} color="text-blue-500" bgColor="bg-blue-500/10" />
            <StatCard title="Entregados" value={orders.filter((o: any) => o.status === 'delivered').length} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
            <StatCard title="En camino" value={orders.filter((o: any) => o.status === 'shipped').length} icon={Truck} color="text-orange-500" bgColor="bg-orange-500/10" />
            <StatCard title="Procesando" value={orders.filter((o: any) => o.status === 'processing').length} icon={Clock} color="text-purple-500" bgColor="bg-purple-500/10" />
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Buscar por ID o producto..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                </div>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-4 py-2 rounded-lg border bg-background text-sm">
                  <option value="all">Todos los estados</option>
                  <option value="processing">Procesando</option>
                  <option value="shipped">Enviados</option>
                  <option value="delivered">Entregados</option>
                  <option value="cancelled">Cancelados</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5 text-primary" />
                <span>Historial de Pedidos</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">No se encontraron pedidos</div>
                ) : (
                  filteredOrders.map((order: any, index: number) => {
                    const status = statusConfig[order.status] || statusConfig.processing;
                    const StatusIcon = status.icon;
                    return (
                      <motion.div
                        key={order.id || index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border rounded-xl p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex items-start space-x-4">
                            <div className={`w-10 h-10 rounded-full ${status.bg} flex items-center justify-center`}>
                              <StatusIcon className={`h-5 w-5 ${status.color}`} />
                            </div>
                            <div>
                              <div className="flex items-center space-x-2 flex-wrap">
                                <span className="font-mono text-sm font-medium">{order.id?.slice(0, 8) || 'PED'}</span>
                                <Badge variant={order.status === 'delivered' ? 'success' : order.status === 'shipped' ? 'info' : order.status === 'cancelled' ? 'destructive' : 'secondary'} dot>
                                  {status.label}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mt-1 flex items-center">
                                <Calendar className="h-3 w-3 mr-1" />
                                {formatDate(order.date || order.createdAt)}
                              </p>
                              <p className="text-sm mt-1">
                                {order.product?.name || order.product_name || order.description || 'Producto'}
                              </p>
                              {order.address && (
                                <p className="text-xs text-muted-foreground mt-2 flex items-center">
                                  <MapPin className="h-3 w-3 mr-1" />
                                  {order.address}
                                </p>
                              )}
                              {order.tracking && (
                                <p className="text-xs text-muted-foreground mt-1">Tracking: <span className="font-mono">{order.tracking}</span></p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-4 md:flex-col md:items-end md:space-x-0 md:space-y-2">
                            <p className="text-lg font-bold">${(order.amount || order.total || 0).toFixed(2)}</p>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4 mr-1" />Detalle
                            </Button>
                          </div>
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
