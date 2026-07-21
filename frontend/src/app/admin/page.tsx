'use client';

import { useState, useMemo } from 'react';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { ChartCard } from '@/components/dashboard/chart-card';
import {
  DollarSign, Users, ShoppingCart, Headphones, AlertTriangle,
  BarChart3, UserPlus, Package, Bell,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';

import Link from 'next/link';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';

import { useUsers } from '@/hooks/useUsers';
import { useOrders } from '@/hooks/useOrders';
import { useProducts } from '@/hooks/useProducts';
import { useSupport } from '@/hooks/useSupport';
import { useBilling } from '@/hooks/useBilling';
import { getApiError } from '@/lib/errors';

const COLORS = ['#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#E50914', '#113CCF', '#B432E8', '#1DB954'];

const statusConfig: Record<string, { label: string; variant: 'success' | 'warning' | 'error' | 'info' | 'default' }> = {
  completed: { label: 'Completada', variant: 'success' },
  pending: { label: 'Pendiente', variant: 'warning' },
  processing: { label: 'Procesando', variant: 'info' },
  active: { label: 'Activo', variant: 'success' },
  inactive: { label: 'Inactivo', variant: 'error' },
};

const alertColors: Record<string, string> = {
  warning: 'border-l-amber-500 bg-amber-500/5',
  error: 'border-l-red-500 bg-red-500/5',
  info: 'border-l-blue-500 bg-blue-500/5',
};

const alertIconColors: Record<string, string> = {
  warning: 'text-amber-500',
  error: 'text-red-500',
  info: 'text-blue-500',
};

export default function AdminDashboard() {
  const [chartPeriod, setChartPeriod] = useState<'semana' | 'mes' | 'trimestre'>('mes');

  const { useGetUsers } = useUsers();
  const { useGetOrders } = useOrders();
  const { useGetProducts } = useProducts();
  const { useGetTickets } = useSupport();
  const { useGetInvoices } = useBilling();

  const { data: usersData, isLoading: usersLoading, error: usersError } = useGetUsers();
  const { data: ordersData, isLoading: ordersLoading, error: ordersError } = useGetOrders();
  const { data: productsData, isLoading: productsLoading, error: productsError } = useGetProducts();
  const { data: ticketsData, isLoading: ticketsLoading, error: ticketsError } = useGetTickets();
  const { data: invoicesData, isLoading: invoicesLoading, error: invoicesError } = useGetInvoices();

  const isLoading = usersLoading || ordersLoading || productsLoading || ticketsLoading || invoicesLoading;
  const firstError = usersError || ordersError || productsError || ticketsError || invoicesError;

  const users = usersData?.data ?? usersData ?? [];
  const orders = ordersData?.data ?? ordersData ?? [];
  const products = productsData?.data ?? productsData ?? [];
  const tickets = ticketsData?.data ?? ticketsData ?? [];
  const invoices = invoicesData?.data ?? invoicesData ?? [];

  const stats = useMemo(() => {
    const userList = Array.isArray(users) ? users : [];
    const orderList = Array.isArray(orders) ? orders : [];
    const productList = Array.isArray(products) ? products : [];
    const ticketList = Array.isArray(tickets) ? tickets : [];

    const activeUsers = userList.filter((u: any) => u.status === 'active').length || userList.length;
    const pendingTickets = ticketList.filter((t: any) => t.status === 'open' || t.status === 'pending').length;

    const completedOrders = orderList.filter((o: any) => o.status === 'completed');
    const totalRevenue = completedOrders.reduce((sum: number, o: any) => sum + (o.amount || o.total || 0), 0);
    const todayStr = new Date().toISOString().split('T')[0];
    const todayOrders = orderList.filter((o: any) => o.createdAt?.startsWith(todayStr) || o.date === todayStr);

    return {
      totalRevenue,
      activeUsers,
      todaySales: todayOrders.length,
      pendingTickets,
    };
  }, [users, orders, products, tickets]);

  const recentOrders = useMemo(() => {
    const orderList = Array.isArray(orders) ? orders : [];
    return orderList
      .slice()
      .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 5);
  }, [orders]);

  const recentClients = useMemo(() => {
    const userList = Array.isArray(users) ? users : [];
    return userList
      .slice()
      .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 5);
  }, [users]);

  const topProducts = useMemo(() => {
    const productList = Array.isArray(products) ? products : [];
    return productList
      .slice()
      .sort((a: any, b: any) => (b.sales || 0) - (a.sales || 0))
      .slice(0, 5);
  }, [products]);

  const ordersByStatus = useMemo(() => {
    const orderList = Array.isArray(orders) ? orders : [];
    const statusCounts: Record<string, number> = {};
    orderList.forEach((o: any) => {
      const status = o.status || 'unknown';
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });
    return Object.entries(statusCounts).map(([name, value], i) => ({
      name: statusConfig[name]?.label || name,
      value,
      color: COLORS[i % COLORS.length],
    }));
  }, [orders]);

  const salesByService = useMemo(() => {
    const productList = Array.isArray(products) ? products : [];
    return productList.map((p: any, i: number) => ({
      service: p.name || p.title,
      ventas: p.sales || 0,
      color: COLORS[i % COLORS.length],
    }));
  }, [products]);

  const revenueData = useMemo(() => {
    const invoiceList = Array.isArray(invoices) ? invoices : [];
    const monthMap: Record<string, { ingresos: number; gastos: number }> = {};
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    invoiceList.forEach((inv: any) => {
      const date = new Date(inv.createdAt || inv.date);
      const key = monthNames[date.getMonth()];
      if (!monthMap[key]) monthMap[key] = { ingresos: 0, gastos: 0 };
      monthMap[key].ingresos += inv.amount || inv.total || 0;
      if (inv.expenses) monthMap[key].gastos += inv.expenses;
    });
    return Object.entries(monthMap).map(([month, values]) => ({ month, ...values }));
  }, [invoices]);

  const userGrowth = useMemo(() => {
    const userList = Array.isArray(users) ? users : [];
    const monthMap: Record<string, number> = {};
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    userList.forEach((u: any) => {
      const date = new Date(u.createdAt);
      const key = monthNames[date.getMonth()];
      monthMap[key] = (monthMap[key] || 0) + 1;
    });
    return Object.entries(monthMap).map(([month, usuarios]) => ({ month, usuarios }));
  }, [users]);

  const systemAlerts = useMemo(() => {
    const ticketList = Array.isArray(tickets) ? tickets : [];
    return ticketList
      .filter((t: any) => t.status === 'open' || t.priority === 'high' || t.priority === 'urgent')
      .slice(0, 4)
      .map((t: any, i: number) => ({
        id: i,
        type: t.priority === 'urgent' || t.priority === 'high' ? 'error' : 'warning',
        message: t.subject || t.description || 'Ticket de soporte',
        time: t.createdAt ? new Date(t.createdAt).toLocaleString() : '',
      }));
  }, [tickets]);

  if (firstError && !isLoading) {
    return (
      <AuthGuard allowedRoles={['admin', 'super_admin']}>
        <DashboardLayout title="Dashboard Administrativo">
          <Card className="border-red-200 bg-red-50/50">
            <CardContent className="flex items-center gap-3 py-4">
              <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-700">Error al cargar datos</p>
                <p className="text-xs text-red-600 mt-1">{getApiError(firstError)}</p>
              </div>
            </CardContent>
          </Card>
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
      <DashboardLayout title="Dashboard Administrativo">
        <div className="space-y-6">
          {/* Welcome */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">¡Bienvenido, Admin!</h2>
              <p className="text-muted-foreground">Aquí tienes un resumen de tu plataforma.</p>
            </div>
            <div className="flex gap-2">
              <Link href="/admin/clientes">
                <Button size="sm">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Nuevo Cliente
                </Button>
              </Link>
              <Link href="/admin/productos">
                <Button size="sm" variant="outline">
                  <Package className="h-4 w-4 mr-2" />
                  Nuevo Producto
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Ingresos del mes"
              value={`$${stats.totalRevenue.toLocaleString()}`}
              change={12}
              changeLabel="vs mes anterior"
              icon={DollarSign}
              color="text-emerald-600"
              bgColor="bg-emerald-500/10"
              trend="up"
              loading={isLoading}
            />
            <StatCard
              title="Clientes activos"
              value={stats.activeUsers}
              change={8}
              changeLabel="vs mes anterior"
              icon={Users}
              color="text-blue-600"
              bgColor="bg-blue-500/10"
              trend="up"
              loading={isLoading}
            />
            <StatCard
              title="Ventas hoy"
              value={stats.todaySales}
              change={15}
              changeLabel="vs ayer"
              icon={ShoppingCart}
              color="text-violet-600"
              bgColor="bg-violet-500/10"
              trend="up"
              loading={isLoading}
            />
            <StatCard
              title="Tickets pendientes"
              value={stats.pendingTickets}
              change={-20}
              changeLabel="vs ayer"
              icon={Headphones}
              color="text-amber-600"
              bgColor="bg-amber-500/10"
              trend="down"
              loading={isLoading}
            />
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <ChartCard
              title="Ingresos vs Gastos"
              className="lg:col-span-2"
              actions={
                <div className="flex gap-1">
                  {(['semana', 'mes', 'trimestre'] as const).map((period) => (
                    <Button
                      key={period}
                      variant={chartPeriod === period ? 'default' : 'ghost'}
                      size="sm"
                      className="h-7 text-xs px-2"
                      onClick={() => setChartPeriod(period)}
                    >
                      {period.charAt(0).toUpperCase() + period.slice(1)}
                    </Button>
                  ))}
                </div>
              }
            >
              <div className="h-[300px]">
                {isLoading ? (
                  <div className="h-full flex items-center justify-center">
                    <Skeleton className="h-full w-full" />
                  </div>
                ) : revenueData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-xs" tick={{ fontSize: 12 }} />
                      <YAxis className="text-xs" tick={{ fontSize: 12 }} tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`} />
                      <Tooltip
                        formatter={(value: number) => [`$${value.toLocaleString()}`, undefined]}
                        contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                      />
                      <Area type="monotone" dataKey="ingresos" stackId="1" stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} name="Ingresos" />
                      <Area type="monotone" dataKey="gastos" stackId="2" stroke="#ef4444" fill="#ef4444" fillOpacity={0.1} name="Gastos" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                    Sin datos de ingresos disponibles
                  </div>
                )}
              </div>
            </ChartCard>

            <ChartCard title="Distribución de Órdenes">
              <div className="h-[300px] flex items-center justify-center">
                {isLoading ? (
                  <Skeleton className="h-full w-full" />
                ) : ordersByStatus.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={ordersByStatus}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {ordersByStatus.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-muted-foreground text-sm">Sin datos de órdenes</div>
                )}
              </div>
              <div className="flex justify-center gap-4 mt-2">
                {ordersByStatus.map((item) => (
                  <div key={item.name} className="flex items-center gap-2 text-xs">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-muted-foreground">{item.name}</span>
                    <span className="font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="Ventas por Servicio">
              <div className="h-[280px]">
                {isLoading ? (
                  <Skeleton className="h-full w-full" />
                ) : salesByService.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesByService} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis type="number" className="text-xs" tick={{ fontSize: 12 }} />
                      <YAxis dataKey="service" type="category" className="text-xs" tick={{ fontSize: 12 }} width={80} />
                      <Tooltip
                        formatter={(value: number) => [`${value} ventas`, 'Ventas']}
                        contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                      />
                      <Bar dataKey="ventas" radius={[0, 4, 4, 0]}>
                        {salesByService.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                    Sin datos de ventas
                  </div>
                )}
              </div>
            </ChartCard>

            <ChartCard title="Crecimiento de Usuarios">
              <div className="h-[280px]">
                {isLoading ? (
                  <Skeleton className="h-full w-full" />
                ) : userGrowth.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={userGrowth}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-xs" tick={{ fontSize: 12 }} />
                      <YAxis className="text-xs" tick={{ fontSize: 12 }} />
                      <Tooltip
                        formatter={(value: number) => [`${value} usuarios`, 'Usuarios']}
                        contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                      />
                      <Line type="monotone" dataKey="usuarios" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6' }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                    Sin datos de usuarios
                  </div>
                )}
              </div>
            </ChartCard>
          </div>

          {/* Tables & Lists */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Orders */}
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Órdenes Recientes</CardTitle>
                <Link href="/admin/ordenes">
                  <Button variant="ghost" size="sm">Ver todas</Button>
                </Link>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="pb-3 font-medium">ID</th>
                        <th className="pb-3 font-medium">Cliente</th>
                        <th className="pb-3 font-medium">Producto</th>
                        <th className="pb-3 font-medium">Monto</th>
                        <th className="pb-3 font-medium">Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i} className="border-b last:border-0">
                            <td className="py-3"><Skeleton className="h-4 w-16" /></td>
                            <td className="py-3"><Skeleton className="h-4 w-24" /></td>
                            <td className="py-3"><Skeleton className="h-4 w-28" /></td>
                            <td className="py-3"><Skeleton className="h-4 w-12" /></td>
                            <td className="py-3"><Skeleton className="h-5 w-20" /></td>
                          </tr>
                        ))
                      ) : recentOrders.length > 0 ? (
                        recentOrders.map((order: any) => (
                          <tr key={order.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                            <td className="py-3 font-mono text-xs">{order.id?.toString().slice(0, 8) || '-'}</td>
                            <td className="py-3">{order.client?.name || order.clientName || '-'}</td>
                            <td className="py-3">{order.product?.name || order.productName || '-'}</td>
                            <td className="py-3 font-medium">${order.amount || order.total || 0}</td>
                            <td className="py-3">
                              <Badge variant={statusConfig[order.status]?.variant || 'info'} dot>
                                {statusConfig[order.status]?.label || order.status}
                              </Badge>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-muted-foreground">
                            No hay órdenes registradas
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Top Products */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Top Productos</CardTitle>
                <Link href="/admin/productos">
                  <Button variant="ghost" size="sm">Ver todos</Button>
                </Link>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <Skeleton className="h-4 w-5" />
                        <div className="flex-1">
                          <Skeleton className="h-4 w-32 mb-1" />
                          <Skeleton className="h-3 w-24" />
                        </div>
                      </div>
                    ))
                  ) : topProducts.length > 0 ? (
                    topProducts.map((product: any, index: number) => (
                      <div key={product.id || product.name} className="flex items-center gap-3">
                        <span className="text-xs font-bold text-muted-foreground w-5">{index + 1}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{product.name || product.title}</p>
                          <p className="text-xs text-muted-foreground">{product.sales || 0} ventas · ${product.revenue || product.price || 0}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No hay productos registrados</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Clients & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Clientes Recientes</CardTitle>
                <Link href="/admin/clientes">
                  <Button variant="ghost" size="sm">Ver todos</Button>
                </Link>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="pb-3 font-medium">Cliente</th>
                        <th className="pb-3 font-medium">Plan</th>
                        <th className="pb-3 font-medium">Estado</th>
                        <th className="pb-3 font-medium">Registro</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i} className="border-b last:border-0">
                            <td className="py-3"><Skeleton className="h-8 w-32" /></td>
                            <td className="py-3"><Skeleton className="h-5 w-16" /></td>
                            <td className="py-3"><Skeleton className="h-5 w-16" /></td>
                            <td className="py-3"><Skeleton className="h-4 w-20" /></td>
                          </tr>
                        ))
                      ) : recentClients.length > 0 ? (
                        recentClients.map((client: any) => {
                          const clientName = client.name || `${client.firstName || ''} ${client.lastName || ''}`.trim();
                          const initials = clientName.split(' ').map((n: string) => n[0]).join('').slice(0, 2);
                          return (
                            <tr key={client.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                              <td className="py-3">
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                      {initials}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <p className="font-medium">{clientName}</p>
                                    <p className="text-xs text-muted-foreground">{client.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3">
                                <Badge variant="info" className={client.plan ? 'bg-purple-500/10 text-purple-600' : ''}>
                                  {client.plan || 'Sin plan'}
                                </Badge>
                              </td>
                              <td className="py-3">
                                <Badge variant={statusConfig[client.status]?.variant || 'info'} dot>
                                  {statusConfig[client.status]?.label || client.status}
                                </Badge>
                              </td>
                              <td className="py-3 text-muted-foreground text-xs">
                                {client.createdAt ? new Date(client.createdAt).toLocaleDateString() : '-'}
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-muted-foreground">
                            No hay clientes registrados
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Acciones Rápidas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Nuevo cliente', icon: UserPlus, color: 'bg-blue-500/10 text-blue-600', href: '/admin/clientes' },
                    { label: 'Crear producto', icon: Package, color: 'bg-violet-500/10 text-violet-600', href: '/admin/productos' },
                    { label: 'Ver reportes', icon: BarChart3, color: 'bg-emerald-500/10 text-emerald-600', href: '/admin/reportes' },
                    { label: 'Configurar', icon: Bell, color: 'bg-amber-500/10 text-amber-600', href: '/admin/configuracion' },
                  ].map((action) => (
                    <Link key={action.label} href={action.href}>
                      <button className="flex flex-col items-center gap-2 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-all duration-200 hover:-translate-y-0.5 text-center w-full">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${action.color}`}>
                          <action.icon className="h-5 w-5" />
                        </div>
                        <span className="text-xs font-medium">{action.label}</span>
                      </button>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* System Alerts */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Alertas del Sistema
              </CardTitle>
              <Link href="/admin/soporte">
                <Button variant="ghost" size="sm">Ver todas</Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="p-3 rounded-lg border-l-4 border-l-muted bg-muted/10">
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  ))
                ) : systemAlerts.length > 0 ? (
                  systemAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`flex items-start gap-3 p-3 rounded-lg border-l-4 ${alertColors[alert.type]}`}
                    >
                      <AlertTriangle className={`h-4 w-4 mt-0.5 shrink-0 ${alertIconColors[alert.type]}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm">{alert.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">{alert.time}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No hay alertas activas</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
