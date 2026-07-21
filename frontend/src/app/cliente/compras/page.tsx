'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShoppingCart, Search, Download, Eye, Calendar, Package, DollarSign,
  CheckCircle, Clock, Truck, XCircle,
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
  completed: { label: 'Completada', icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10' },
  paid: { label: 'Pagada', icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10' },
  pending: { label: 'Pendiente', icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  processing: { label: 'Procesando', icon: Truck, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  cancelled: { label: 'Cancelada', icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10' },
};

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString('es-AR', { year: 'numeric', month: '2-digit', day: '2-digit' });
  } catch { return dateStr; }
}

export default function PurchasesPage() {
  const user = useAuthStore((s) => s.user);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const { data: ordersData, isLoading } = useQuery({
    queryKey: ['orders', 'user', user?.id],
    queryFn: async () => {
      const { data } = await api.get(`/orders/user/${user?.id}`);
      return data;
    },
    enabled: !!user?.id,
  });

  const purchases = Array.isArray(ordersData?.data) ? ordersData.data : Array.isArray(ordersData) ? ordersData : [];

  const filteredPurchases = purchases.filter((p: any) => {
    const matchesSearch =
      (p.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.product?.name || p.product_name || p.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const totalSpent = purchases
    .filter((p: any) => p.status === 'completed' || p.status === 'paid')
    .reduce((sum: number, p: any) => sum + (p.amount || p.total || 0), 0);

  if (isLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Mis Compras" sidebar="client">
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
      <DashboardLayout title="Mis Compras" sidebar="client">
        <div className="space-y-6">
          <PageHeader
            title="Historial de Compras"
            description="Revisa todas tus compras realizadas en la plataforma"
            breadcrumbs={[{ label: 'Inicio', href: '/cliente' }, { label: 'Compras' }]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total compras" value={purchases.length} icon={ShoppingCart} color="text-blue-500" bgColor="bg-blue-500/10" />
            <StatCard title="Completadas" value={purchases.filter((p: any) => p.status === 'completed' || p.status === 'paid').length} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
            <StatCard title="Total gastado" value={`$${totalSpent.toFixed(2)}`} icon={DollarSign} color="text-purple-500" bgColor="bg-purple-500/10" />
            <StatCard title="En proceso" value={purchases.filter((p: any) => p.status === 'processing').length} icon={Truck} color="text-orange-500" bgColor="bg-orange-500/10" />
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Buscar por ID o producto..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                </div>
                <div className="flex gap-2">
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-4 py-2 rounded-lg border bg-background text-sm">
                    <option value="all">Todos los estados</option>
                    <option value="completed">Completadas</option>
                    <option value="pending">Pendientes</option>
                    <option value="processing">Procesando</option>
                    <option value="cancelled">Canceladas</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5 text-primary" />
                <span>Historial de Compras</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredPurchases.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">No se encontraron compras</div>
              ) : (
                <div className="space-y-4">
                  {filteredPurchases.map((purchase: any, index: number) => {
                    const status = statusConfig[purchase.status] || statusConfig.pending;
                    const StatusIcon = status.icon;
                    return (
                      <motion.div
                        key={purchase.id || index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border rounded-xl p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-start space-x-4">
                            <div className={`w-10 h-10 rounded-full ${status.bg} flex items-center justify-center`}>
                              <StatusIcon className={`h-5 w-5 ${status.color}`} />
                            </div>
                            <div>
                              <div className="flex items-center space-x-2 flex-wrap">
                                <span className="font-mono text-sm font-medium">{purchase.id?.slice(0, 8) || 'N/A'}</span>
                                <Badge variant={purchase.status === 'completed' || purchase.status === 'paid' ? 'success' : purchase.status === 'processing' ? 'info' : 'secondary'} dot>
                                  {status.label}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mt-1 flex items-center">
                                <Calendar className="h-3 w-3 mr-1" />
                                {formatDate(purchase.date || purchase.createdAt)}
                              </p>
                              <p className="text-sm mt-1">
                                {purchase.product?.name || purchase.product_name || purchase.description || 'Producto'}
                              </p>
                              {purchase.paymentMethod && (
                                <p className="text-xs text-muted-foreground mt-1">Método: {purchase.paymentMethod}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-4 md:flex-col md:items-end md:space-x-0 md:space-y-2">
                            <p className="text-lg font-bold">${(purchase.amount || purchase.total || 0).toFixed(2)}</p>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4 mr-1" />
                              Detalle
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
