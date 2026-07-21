'use client';

import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { ChartCard } from '@/components/dashboard/chart-card';
import { PageHeader } from '@/components/dashboard/page-header';
import {
  Wallet, Tv, GraduationCap, Headphones, BookOpen, DollarSign, CheckCircle,
  ArrowUpRight, Zap, Activity, ShoppingCart, CreditCard, Bell, FileText, AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { useAuthStore } from '@/lib/auth-store';
import { useOrders } from '@/hooks/useOrders';
import { useProducts } from '@/hooks/useProducts';
import { useBilling } from '@/hooks/useBilling';
import { useSupport } from '@/hooks/useSupport';

const quickActions = [
  { label: 'Recargar Saldo', icon: Wallet, color: 'bg-blue-500/10 text-blue-500', href: '/cliente/recargar' },
  { label: 'Ver Streaming', icon: Tv, color: 'bg-purple-500/10 text-purple-500', href: '/cliente/streaming' },
  { label: 'Ir a Academia', icon: GraduationCap, color: 'bg-emerald-500/10 text-emerald-500', href: '/cliente/academia' },
  { label: 'Contactar Soporte', icon: Headphones, color: 'bg-orange-500/10 text-orange-500', href: '/cliente/tickets' },
];

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-9 w-44" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-48 rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}

function OrdersSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
          <div className="flex items-center space-x-3">
            <Skeleton className="w-10 h-10 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
          <div className="text-right space-y-2">
            <Skeleton className="h-4 w-16 ml-auto" />
            <Skeleton className="h-5 w-20 ml-auto" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-start space-x-3">
          <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="h-[250px] flex items-center justify-center">
      <Skeleton className="w-full h-full rounded-lg" />
    </div>
  );
}

function InvoiceTableSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-16" />
        </div>
      ))}
    </div>
  );
}

function ErrorCard({ title, message }: { title: string; message?: string }) {
  return (
    <Card>
      <CardContent className="py-12">
        <div className="text-center space-y-2">
          <AlertTriangle className="h-8 w-8 text-destructive mx-auto" />
          <p className="font-medium">{title}</p>
          {message && <p className="text-sm text-muted-foreground">{message}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString('es-AR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

function daysUntil(dateStr: string) {
  try {
    const target = new Date(dateStr);
    const now = new Date();
    const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  } catch {
    return 0;
  }
}

function buildSpendingChart(invoices: any[]) {
  const monthMap: Record<string, number> = {};
  const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  (invoices || []).forEach((inv: any) => {
    try {
      const d = new Date(inv.date || inv.createdAt);
      const key = monthNames[d.getMonth()];
      monthMap[key] = (monthMap[key] || 0) + (inv.amount || inv.total || 0);
    } catch {}
  });

  const last7 = monthNames.filter((m) => monthMap[m] !== undefined).slice(-7);
  if (last7.length === 0) {
    return [
      { month: 'Ene', amount: 0 },
      { month: 'Feb', amount: 0 },
      { month: 'Mar', amount: 0 },
      { month: 'Abr', amount: 0 },
      { month: 'May', amount: 0 },
      { month: 'Jun', amount: 0 },
      { month: 'Jul', amount: 0 },
    ];
  }

  return last7.map((m) => ({ month: m, amount: monthMap[m] || 0 }));
}

export default function ClientDashboard() {
  const user = useAuthStore((s) => s.user);
  const { useGetOrders } = useOrders();
  const { useGetProducts } = useProducts();
  const { useGetInvoices } = useBilling();
  const { useGetTickets } = useSupport();

  const { data: ordersData, isLoading: ordersLoading, error: ordersError } = useGetOrders();
  const { data: productsData, isLoading: productsLoading, error: productsError } = useGetProducts();
  const { data: invoicesData, isLoading: invoicesLoading, error: invoicesError } = useGetInvoices();
  const { data: ticketsData, isLoading: ticketsLoading, error: ticketsError } = useGetTickets();

  const orders = ordersData?.data || ordersData || [];
  const products = productsData?.data || productsData || [];
  const invoices = invoicesData?.data || invoicesData || [];
  const tickets = ticketsData?.data || ticketsData || [];

  const isLoading = ordersLoading || productsLoading || invoicesLoading || ticketsLoading;
  const hasError = ordersError || productsError || invoicesError || ticketsError;

  const recentOrders = Array.isArray(orders) ? orders.slice(0, 3) : [];
  const recentInvoices = Array.isArray(invoices) ? invoices.slice(0, 3) : [];
  const openTickets = Array.isArray(tickets)
    ? tickets.filter((t: any) => t.status === 'open' || t.status === 'in_progress')
    : [];
  const activeProducts = Array.isArray(products) ? products.filter((p: any) => p.status === 'active') : [];

  const spendingData = buildSpendingChart(invoices);

  if (isLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Mi Dashboard" sidebar="client">
          <DashboardSkeleton />
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Mi Dashboard" sidebar="client">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">
                ¡Bienvenido, {user?.firstName || 'Cliente'}!
              </h2>
              <p className="text-muted-foreground">
                Aquí tienes un resumen de tus servicios y actividad reciente.
              </p>
            </div>
            <Link href="/cliente/streaming">
              <Button size="sm">
                <Zap className="h-4 w-4 mr-2" />
                Explorar Servicios
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Suscripciones activas"
              value={activeProducts.length}
              icon={Tv}
              color="text-blue-500"
              bgColor="bg-blue-500/10"
              loading={productsLoading}
            />
            <StatCard
              title="Pedidos recientes"
              value={recentOrders.length}
              icon={ShoppingCart}
              color="text-purple-500"
              bgColor="bg-purple-500/10"
              loading={ordersLoading}
            />
            <StatCard
              title="Tickets abiertos"
              value={openTickets.length}
              icon={Headphones}
              color="text-orange-500"
              bgColor="bg-orange-500/10"
              loading={ticketsLoading}
            />
            <StatCard
              title="Facturas pendientes"
              value={Array.isArray(invoices) ? invoices.filter((i: any) => i.status === 'pending').length : 0}
              icon={FileText}
              color="text-emerald-500"
              bgColor="bg-emerald-500/10"
              loading={invoicesLoading}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-primary" />
                <span>Acciones Rápidas</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {quickActions.map((action, index) => (
                  <Link key={index} href={action.href}>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border bg-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 text-center w-full">
                      <div className={`w-12 h-12 rounded-full ${action.color} flex items-center justify-center mb-3`}>
                        <action.icon className="h-6 w-6" />
                      </div>
                      <span className="text-sm font-medium text-center">{action.label}</span>
                    </button>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Tv className="h-5 w-5 text-primary" />
                  <span>Mis Productos</span>
                </CardTitle>
                <Link href="/cliente/suscripciones">
                  <Button variant="outline" size="sm">Ver Todos</Button>
                </Link>
              </CardHeader>
              <CardContent>
                {productsLoading ? (
                  <OrdersSkeleton />
                ) : productsError ? (
                  <ErrorCard title="Error al cargar productos" message="Intenta recargar la página" />
                ) : activeProducts.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No tienes productos activos.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeProducts.slice(0, 3).map((product: any, index: number) => (
                      <div key={product.id || index} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                            <CheckCircle className="h-5 w-5 text-emerald-500" />
                          </div>
                          <div>
                            <p className="font-medium">{product.name || product.title || 'Producto'}</p>
                            <p className="text-sm text-muted-foreground">
                              ${product.price || product.amount || 0}
                              {product.category && ` · ${product.category}`}
                            </p>
                          </div>
                        </div>
                        <Badge variant="success" dot>Activo</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5 text-primary" />
                  <span>Últimos Pedidos</span>
                </CardTitle>
                <Link href="/cliente/pedidos">
                  <Button variant="outline" size="sm">Ver Todos</Button>
                </Link>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <OrdersSkeleton />
                ) : ordersError ? (
                  <ErrorCard title="Error al cargar pedidos" message="Intenta recargar la página" />
                ) : recentOrders.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No tienes pedidos recientes.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentOrders.map((order: any, index: number) => (
                      <div key={order.id || index} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <ShoppingCart className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {order.product?.name || order.product_name || order.description || `Orden #${index + 1}`}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {order.id?.slice(0, 8) || ''} · {formatDate(order.date || order.createdAt)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${order.amount || order.total || 0}</p>
                          <Badge
                            variant={
                              order.status === 'delivered' || order.status === 'completed' || order.status === 'paid'
                                ? 'success'
                                : order.status === 'processing' || order.status === 'pending'
                                ? 'info'
                                : order.status === 'cancelled'
                                ? 'destructive'
                                : 'secondary'
                            }
                            dot
                          >
                            {order.status === 'delivered' ? 'Entregado' :
                             order.status === 'completed' ? 'Completado' :
                             order.status === 'paid' ? 'Pagado' :
                             order.status === 'processing' ? 'Procesando' :
                             order.status === 'pending' ? 'Pendiente' :
                             order.status === 'cancelled' ? 'Cancelado' :
                             order.status || 'Desconocido'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="Gasto Mensual" description="Basado en tus facturas">
              {invoicesLoading ? (
                <ChartSkeleton />
              ) : (
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={spendingData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-sm" />
                      <YAxis className="text-sm" />
                      <Tooltip formatter={(value: number) => [`$${value}`, 'Gasto']} />
                      <Area
                        type="monotone"
                        dataKey="amount"
                        stroke="hsl(var(--primary))"
                        fill="hsl(var(--primary))"
                        fillOpacity={0.1}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5 text-primary" />
                  <span>Tickets de Soporte</span>
                </CardTitle>
                <Link href="/cliente/tickets">
                  <Button variant="outline" size="sm">Ver Todos</Button>
                </Link>
              </CardHeader>
              <CardContent>
                {ticketsLoading ? (
                  <ActivitySkeleton />
                ) : ticketsError ? (
                  <ErrorCard title="Error al cargar tickets" message="Intenta recargar la página" />
                ) : openTickets.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No tienes tickets abiertos.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {openTickets.slice(0, 4).map((ticket: any, index: number) => (
                      <div key={ticket.id || index} className="flex items-start space-x-3">
                        <div className="relative">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            ticket.status === 'open' ? 'bg-orange-500/10' : 'bg-blue-500/10'
                          }`}>
                            <Headphones className={`h-4 w-4 ${
                              ticket.status === 'open' ? 'text-orange-500' : 'text-blue-500'
                            }`} />
                          </div>
                          {index < openTickets.slice(0, 4).length - 1 && (
                            <div className="absolute top-8 left-1/2 -translate-x-1/2 w-px h-4 bg-muted" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{ticket.subject || ticket.title || 'Ticket'}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {ticket.status === 'open' ? 'Abierto' :
                             ticket.status === 'in_progress' ? 'En progreso' :
                             ticket.status || 'Desconocido'}
                            {ticket.priority && ` · ${ticket.priority === 'high' ? 'Alta' : ticket.priority === 'medium' ? 'Media' : 'Baja'} prioridad`}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Últimas Facturas</CardTitle>
              <Link href="/cliente/facturas">
                <Button variant="outline" size="sm">Ver Todas</Button>
              </Link>
            </CardHeader>
            <CardContent>
              {invoicesLoading ? (
                <InvoiceTableSkeleton />
              ) : invoicesError ? (
                <ErrorCard title="Error al cargar facturas" message="Intenta recargar la página" />
              ) : recentInvoices.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No tienes facturas recientes.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Factura</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Servicio</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Monto</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Fecha</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Estado</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentInvoices.map((invoice: any) => (
                        <tr key={invoice.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                          <td className="py-3 px-4 font-mono text-xs">{invoice.invoiceNumber || invoice.id?.slice(0, 8) || 'N/A'}</td>
                          <td className="py-3 px-4">{invoice.service || invoice.product?.name || invoice.description || 'Servicio'}</td>
                          <td className="py-3 px-4 font-medium">${invoice.amount || invoice.total || 0}</td>
                          <td className="py-3 px-4 text-muted-foreground">{formatDate(invoice.date || invoice.createdAt)}</td>
                          <td className="py-3 px-4">
                            <Badge
                              variant={
                                invoice.status === 'paid' ? 'success' :
                                invoice.status === 'pending' ? 'info' :
                                'secondary'
                              }
                              dot
                            >
                              {invoice.status === 'paid' ? 'Pagada' :
                               invoice.status === 'pending' ? 'Pendiente' :
                               invoice.status || 'Desconocido'}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <Button variant="ghost" size="sm">Descargar</Button>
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
      </DashboardLayout>
    </AuthGuard>
  );
}
