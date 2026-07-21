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
import { DollarSign, TrendingUp, Calendar, ShoppingBag, Search, Download, Zap, Target } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface OrderData {
  id: string;
  client?: string;
  total?: number;
  amount?: number;
  status: string;
  created_at?: string;
  service_name?: string;
}

export default function SalesPage() {
  const { useGetOrders } = useOrders();
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('all');

  const { data: ordersRes, isLoading } = useGetOrders();
  const orders: OrderData[] = useMemo(
    () => ordersRes?.data ?? ordersRes ?? [],
    [ordersRes]
  );

  const filteredSales = useMemo(() => {
    return orders.filter((sale) => {
      const matchesSearch =
        (sale.service_name ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (sale.client ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.id.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [searchTerm, orders]);

  const today = new Date().toISOString().split('T')[0];
  const todaySales = orders.filter((o) => o.created_at?.startsWith(today)).length;
  const totalRevenue = orders.filter((o) => o.status === 'completed').reduce((sum, o) => sum + (o.total ?? o.amount ?? 0), 0);
  const completedOrders = orders.filter((o) => o.status === 'completed').length;
  const avgOrder = completedOrders > 0 ? (totalRevenue / completedOrders).toFixed(2) : '0';

  const salesChartData = useMemo(() => {
    const monthlyMap = new Map<string, { ventas: number; ingresos: number }>();
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthlyMap.set(months[d.getMonth()], { ventas: 0, ingresos: 0 });
    }
    orders.forEach((o) => {
      if (o.created_at) {
        const d = new Date(o.created_at);
        const key = months[d.getMonth()];
        if (monthlyMap.has(key)) {
          const entry = monthlyMap.get(key)!;
          entry.ventas += 1;
          entry.ingresos += (o.total ?? o.amount ?? 0);
        }
      }
    });
    return Array.from(monthlyMap.entries()).map(([date, data]) => ({ date, ...data }));
  }, [orders]);

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Ventas">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Ventas Hoy" value={todaySales} icon={ShoppingBag} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Total Ventas" value={orders.length} icon={Calendar} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Completadas" value={completedOrders} icon={TrendingUp} color="text-purple-500" bgColor="bg-purple-500/10" />
                <StatCard title="Ticket Promedio" value={`$${avgOrder}`} icon={DollarSign} color="text-orange-500" bgColor="bg-orange-500/10" />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Tendencia de Ventas</CardTitle>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Exportar
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? (
                    <Skeleton className="w-full h-full" />
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={salesChartData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="date" className="text-sm" />
                        <YAxis className="text-sm" />
                        <Tooltip />
                        <Line type="monotone" dataKey="ventas" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} name="Ventas" />
                        <Line type="monotone" dataKey="ingresos" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6' }} name="Ingresos" />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" />
                  Resumen
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm text-muted-foreground">Ingresos Totales</span>
                      <span className="font-medium text-green-500">${totalRevenue.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm text-muted-foreground">Pendientes</span>
                      <span className="font-medium text-orange-500">{orders.filter((o) => o.status === 'pending').length}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm text-muted-foreground">Procesando</span>
                      <span className="font-medium text-blue-500">{orders.filter((o) => o.status === 'processing').length}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm text-muted-foreground">Total Pedidos</span>
                      <span className="font-medium">{orders.length}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Buscar por ID, servicio o cliente..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
                    <option value="all">Todas las fechas</option>
                    <option value="today">Hoy</option>
                    <option value="week">Esta semana</option>
                    <option value="month">Este mes</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Historial de Ventas</CardTitle>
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
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Servicio</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Cliente</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Monto</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Fecha</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSales.map((sale) => (
                        <tr key={sale.id} className="border-b last:border-0 hover:bg-muted/50">
                          <td className="py-3 px-4 text-sm font-mono">{sale.id}</td>
                          <td className="py-3 px-4 font-medium">{sale.service_name ?? '—'}</td>
                          <td className="py-3 px-4 text-muted-foreground">{sale.client ?? '—'}</td>
                          <td className="py-3 px-4 font-medium text-green-500">${sale.total ?? sale.amount ?? 0}</td>
                          <td className="py-3 px-4 text-sm text-muted-foreground">
                            {sale.created_at ? new Date(sale.created_at).toLocaleDateString('es-AR') : '—'}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              sale.status === 'completed' ? 'bg-green-500/10 text-green-600' :
                              sale.status === 'pending' ? 'bg-yellow-500/10 text-yellow-600' :
                              'bg-blue-500/10 text-blue-600'
                            }`}>
                              {sale.status === 'completed' ? 'Completada' : sale.status === 'pending' ? 'Pendiente' : sale.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {filteredSales.length === 0 && (
                        <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">No hay ventas registradas.</td></tr>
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
