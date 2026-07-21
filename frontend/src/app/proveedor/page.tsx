'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useOrders } from '@/hooks/useOrders';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { ChartCard } from '@/components/dashboard/chart-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import {
  DollarSign, ShoppingCart, Package, Users, Briefcase,
  CheckCircle, Clock, ArrowUpRight,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

interface StreamingAccount {
  id: string;
  service_id: string;
  service?: { id: string; name: string; [key: string]: unknown };
  email: string;
  profile_name?: string;
  status: string;
  purchase_price?: number;
  selling_price?: number;
  expires_at?: string;
  created_at: string;
}

interface OrderData {
  id: string;
  client?: string;
  total?: number;
  amount?: number;
  status: string;
  created_at?: string;
  service_name?: string;
}

const statusColors: Record<string, string> = {
  completed: 'success',
  pending: 'warning',
  processing: 'info',
};

export default function ProviderDashboard() {
  const { useGetOrders } = useOrders();

  const { data: accountsRes, isLoading: loadingAccounts, error: accountsError } = useQuery({
    queryKey: ['streaming-accounts'],
    queryFn: async () => {
      const { data } = await api.get('/streaming/accounts');
      return data;
    },
  });

  const { data: ordersRes, isLoading: loadingOrders, error: ordersError } = useGetOrders();

  const accounts: StreamingAccount[] = useMemo(
    () => accountsRes?.data ?? accountsRes ?? [],
    [accountsRes]
  );

  const orders: OrderData[] = useMemo(
    () => ordersRes?.data ?? ordersRes ?? [],
    [ordersRes]
  );

  const stats = useMemo(() => {
    const totalAccounts = accounts.length;
    const activeAccounts = accounts.filter((a) => a.status === 'active').length;
    const availableAccounts = accounts.filter((a) => a.status === 'available').length;
    const pendingOrders = orders.filter((o) => o.status === 'pending').length;
    const completedOrders = orders.filter((o) => o.status === 'completed').length;
    const totalEarnings = orders
      .filter((o) => o.status === 'completed')
      .reduce((sum, o) => sum + (o.total ?? o.amount ?? 0), 0);

    const serviceBreakdown = accounts.reduce<Record<string, number>>((acc, a) => {
      const name = a.service?.name ?? 'Desconocido';
      acc[name] = (acc[name] || 0) + 1;
      return acc;
    }, {});

    const topServices = Object.entries(serviceBreakdown)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5);

    return {
      totalAccounts,
      activeAccounts,
      availableAccounts,
      pendingOrders,
      completedOrders,
      totalEarnings,
      topServices,
    };
  }, [accounts, orders]);

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);

  const earningsChartData = useMemo(() => {
    const monthlyMap = new Map<string, number>();
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthlyMap.set(months[d.getMonth()], 0);
    }
    orders.forEach((o) => {
      if (o.status === 'completed' && o.created_at) {
        const d = new Date(o.created_at);
        const key = months[d.getMonth()];
        if (monthlyMap.has(key)) {
          monthlyMap.set(key, monthlyMap.get(key)! + (o.total ?? o.amount ?? 0));
        }
      }
    });
    return Array.from(monthlyMap.entries()).map(([month, ganancia]) => ({ month, ganancia }));
  }, [orders]);

  const isLoading = loadingAccounts || loadingOrders;
  const hasError = accountsError || ordersError;

  if (hasError && !isLoading) {
    return (
      <AuthGuard allowedRoles={['provider']}>
        <DashboardLayout title="Dashboard">
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <p className="text-destructive text-lg font-medium">Error al cargar los datos</p>
            <p className="text-muted-foreground text-sm">Por favor, intenta recargar la página.</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Reintentar
            </Button>
          </div>
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Dashboard">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">¡Bienvenido!</h2>
              <p className="text-muted-foreground">Resumen de tu actividad como proveedor.</p>
            </div>
            <Badge variant="purple" className="text-sm px-3 py-1">
              <Users className="h-3.5 w-3.5 mr-1.5" /> Proveedor Externo
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Cuentas Totales"
              value={isLoading ? '—' : stats.totalAccounts}
              icon={Package}
              color="text-blue-500"
              bgColor="bg-blue-500/10"
              loading={loadingAccounts}
            />
            <StatCard
              title="Cuentas Activas"
              value={isLoading ? '—' : stats.activeAccounts}
              icon={CheckCircle}
              color="text-emerald-500"
              bgColor="bg-emerald-500/10"
              loading={loadingAccounts}
            />
            <StatCard
              title="Pedidos Pendientes"
              value={isLoading ? '—' : stats.pendingOrders}
              icon={Clock}
              color="text-orange-500"
              bgColor="bg-orange-500/10"
              loading={loadingOrders}
            />
            <StatCard
              title="Ganancias Totales"
              value={isLoading ? '—' : `$${stats.totalEarnings.toLocaleString()}`}
              icon={DollarSign}
              color="text-yellow-500"
              bgColor="bg-yellow-500/10"
              loading={loadingOrders}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <ChartCard
              title="Tendencia de Ganancias"
              className="lg:col-span-2"
              actions={
                <Link href="/proveedor/pedidos">
                  <Button variant="outline" size="sm">Ver Detalle</Button>
                </Link>
              }
            >
              <div className="h-[300px]">
                {loadingOrders ? (
                  <Skeleton className="w-full h-full" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={earningsChartData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-sm" />
                      <YAxis className="text-sm" />
                      <Tooltip formatter={(value) => [`$${value}`, 'Ganancia']} />
                      <Area
                        type="monotone"
                        dataKey="ganancia"
                        stroke="hsl(var(--primary))"
                        fill="hsl(var(--primary))"
                        fillOpacity={0.2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </ChartCard>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5 text-primary" />
                  Resumen de Pedidos
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingOrders ? (
                  <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-14 w-full" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm text-muted-foreground">Completados</span>
                      <span className="font-medium text-emerald-500">{stats.completedOrders}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm text-muted-foreground">Pendientes</span>
                      <span className="font-medium text-orange-500">{stats.pendingOrders}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm text-muted-foreground">Total Pedidos</span>
                      <span className="font-medium">{orders.length}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <span className="text-sm text-muted-foreground">Cuentas Disponibles</span>
                      <span className="font-medium text-blue-500">{stats.availableAccounts}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Top Servicios</CardTitle>
                <Link href="/proveedor/productos">
                  <Button variant="ghost" size="sm">Ver todos</Button>
                </Link>
              </CardHeader>
              <CardContent>
                {loadingAccounts ? (
                  <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : stats.topServices.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">No hay cuentas registradas.</p>
                ) : (
                  <div className="space-y-3">
                    {stats.topServices.map(([name, count], index) => (
                      <div key={name} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-muted-foreground w-5">{index + 1}</span>
                          <div>
                            <p className="font-medium text-sm">{name}</p>
                            <p className="text-xs text-muted-foreground">Cuentas: {count}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Pedidos Recientes</CardTitle>
                <Link href="/proveedor/pedidos">
                  <Button variant="ghost" size="sm">Ver Todos</Button>
                </Link>
              </CardHeader>
              <CardContent>
                {loadingOrders ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : recentOrders.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">No hay pedidos recientes.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-2 text-xs font-medium text-muted-foreground">ID</th>
                          <th className="text-left py-3 px-2 text-xs font-medium text-muted-foreground">Servicio</th>
                          <th className="text-left py-3 px-2 text-xs font-medium text-muted-foreground">Cliente</th>
                          <th className="text-left py-3 px-2 text-xs font-medium text-muted-foreground">Monto</th>
                          <th className="text-left py-3 px-2 text-xs font-medium text-muted-foreground">Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.map((order) => (
                          <tr key={order.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                            <td className="py-3 px-2 text-xs font-mono">{order.id}</td>
                            <td className="py-3 px-2 text-sm font-medium">{order.service_name ?? '—'}</td>
                            <td className="py-3 px-2 text-sm text-muted-foreground">{order.client ?? '—'}</td>
                            <td className="py-3 px-2 text-sm font-medium text-emerald-500">
                              ${order.total ?? order.amount ?? 0}
                            </td>
                            <td className="py-3 px-2">
                              <Badge variant={(statusColors[order.status] as any) || 'info'} dot>
                                {order.status === 'completed' ? 'Completada' :
                                 order.status === 'pending' ? 'Pendiente' :
                                 order.status === 'processing' ? 'Procesando' : order.status}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
