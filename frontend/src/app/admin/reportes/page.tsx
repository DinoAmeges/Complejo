'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { DollarSign, Users, TrendingUp, FileText, Download, Calendar, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { AuthGuard } from '@/components/auth-guard';
import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

interface DashboardData {
  totalRevenue?: number;
  newUsers?: number;
  conversionRate?: number;
  churnRate?: number;
  revenueData?: { month: string; ingresos: number; usuarios: number }[];
  reports?: { name: string; description: string; date: string; icon: string }[];
}

interface RevenueData {
  month: string;
  ingresos: number;
  usuarios: number;
}

export default function AdminReportesPage() {
  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState('2026-12-31');

  const { data: dashboard, isLoading: loadingDashboard } = useQuery<DashboardData>({
    queryKey: ['analytics-dashboard', dateFrom, dateTo],
    queryFn: async () => {
      const res = await api.get('/analytics/dashboard', { params: { from: dateFrom, to: dateTo } });
      return res.data?.data ?? res.data ?? {};
    },
  });

  const { data: revenue, isLoading: loadingRevenue } = useQuery<{ data: RevenueData[] }>({
    queryKey: ['analytics-revenue', dateFrom, dateTo],
    queryFn: async () => {
      const res = await api.get('/analytics/revenue', { params: { from: dateFrom, to: dateTo } });
      return res.data?.data ?? res.data ?? { data: [] };
    },
  });

  const revenueData: RevenueData[] = revenue?.data ?? dashboard?.revenueData ?? [];

  const totalRevenue = dashboard?.totalRevenue ?? revenueData.reduce((sum, d) => sum + (d.ingresos || 0), 0);
  const newUsers = dashboard?.newUsers ?? 0;
  const conversionRate = dashboard?.conversionRate ?? 0;
  const churnRate = dashboard?.churnRate ?? 0;

  const summaryCards = [
    { label: 'Ingresos totales', value: `$${(totalRevenue || 0).toLocaleString()}`, change: '+22', trend: 'up' as const },
    { label: 'Nuevos usuarios', value: String(newUsers), change: '+15', trend: 'up' as const },
    { label: 'Tasa de conversión', value: `${conversionRate}%`, change: '+0.5', trend: 'up' as const },
    { label: 'Churn rate', value: `${churnRate}%`, change: '-0.3', trend: 'down' as const },
  ];

  const iconList = [DollarSign, Users, TrendingUp, FileText];
  const colorList = ['text-green-600', 'text-blue-600', 'text-violet-600', 'text-amber-600'];
  const bgList = ['bg-green-500/10', 'bg-blue-500/10', 'bg-violet-500/10', 'bg-amber-500/10'];

  const isLoading = loadingDashboard || loadingRevenue;

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
    <DashboardLayout title="Reportes">
      <div className="space-y-6">
        <div className="bg-card border rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <p className="text-sm text-muted-foreground">Genera y descarga reportes detallados de tu negocio.</p>
          <div className="flex gap-2 flex-wrap items-center">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <input
                type="date"
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
              <span className="text-muted-foreground text-xs">a</span>
              <input
                type="date"
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {summaryCards.map((card, i) => (
                <StatCard
                  key={card.label}
                  title={card.label}
                  value={card.value}
                  icon={iconList[i]}
                  change={card.change}
                  trend={card.trend}
                  color={colorList[i]}
                  bgColor={bgList[i]}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Ingresos mensuales</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="month" className="text-xs" tick={{ fontSize: 12 }} />
                        <YAxis className="text-xs" tick={{ fontSize: 12 }} tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`} />
                        <Tooltip
                          formatter={(value: number) => [`$${value.toLocaleString()}`, 'Ingresos']}
                          contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                        />
                        <Bar dataKey="ingresos" fill="hsl(142, 76%, 36%)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Crecimiento de usuarios</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="month" className="text-xs" tick={{ fontSize: 12 }} />
                        <YAxis className="text-xs" tick={{ fontSize: 12 }} />
                        <Tooltip
                          formatter={(value: number) => [`${value} usuarios`, 'Usuarios']}
                          contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                        />
                        <Area type="monotone" dataKey="usuarios" stroke="hsl(262, 83%, 58%)" fill="hsl(262, 83%, 58%)" fillOpacity={0.15} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Reportes disponibles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  {(dashboard?.reports ?? [
                    { name: 'Reporte de ventas mensual', description: 'Resumen completo de ventas del mes con desglose por producto', date: '2026-07-01', icon: 'DollarSign' },
                    { name: 'Reporte de usuarios', description: 'Crecimiento, actividad y retención de usuarios', date: '2026-07-01', icon: 'Users' },
                    { name: 'Reporte de streaming', description: 'Métricas de servicios de streaming y uso', date: '2026-07-01', icon: 'TrendingUp' },
                    { name: 'Reporte financiero Q2', description: 'Resultados financieros completos del segundo trimestre', date: '2026-06-30', icon: 'FileText' },
                    { name: 'Reporte de soporte', description: 'Tiempo de respuesta, resolución y satisfacción del cliente', date: '2026-07-01', icon: 'FileText' },
                    { name: 'Reporte de academia', description: 'Progreso de cursos, completaciones y feedback de estudiantes', date: '2026-07-01', icon: 'FileText' },
                  ]).map((report: any) => (
                    <div key={report.name} className="flex items-center justify-between p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{report.name}</p>
                          <p className="text-xs text-muted-foreground">{report.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">Última generación: {report.date}</p>
                        </div>
                      </div>
                      <div className="flex gap-1.5 shrink-0 ml-3">
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="bg-card border rounded-xl p-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">Exportar todos los datos del período seleccionado</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm"><FileText className="mr-1.5 h-4 w-4" />PDF</Button>
                  <Button variant="outline" size="sm"><Download className="mr-1.5 h-4 w-4" />Excel</Button>
                  <Button variant="outline" size="sm"><Download className="mr-1.5 h-4 w-4" />CSV</Button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
    </AuthGuard>
  );
}
