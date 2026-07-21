'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, TrendingUp, DollarSign, BarChart3, PieChart, Filter, FileDown, FileSpreadsheet, FileText } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPie, Pie, Cell, Legend, AreaChart, Area, Line } from 'recharts';

export default function ReportsPage() {
  const [period, setPeriod] = useState('monthly');
  const [dateRange, setDateRange] = useState({ from: '2026-01-01', to: '2026-12-31' });

  const { data: dashboardRes, isLoading } = useQuery({
    queryKey: ['analytics-dashboard', period, dateRange],
    queryFn: async () => {
      const { data } = await api.get('/analytics/dashboard', { params: { period, from: dateRange.from, to: dateRange.to } });
      return data;
    },
  });

  const dashboard = dashboardRes?.data ?? dashboardRes ?? {};

  const monthlyData = dashboard.monthlyData ?? [];
  const profitByCategory = dashboard.profitByCategory ?? [];
  const profitTrend = dashboard.profitTrend ?? [];
  const topServices = dashboard.topServices ?? [];

  const totalRevenue = dashboard.totalRevenue ?? 0;
  const totalExpenses = dashboard.totalExpenses ?? 0;
  const netProfit = dashboard.netProfit ?? (totalRevenue - totalExpenses);
  const margin = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : '0';

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Reportes">
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold">Reportes Financieros</h2>
              <p className="text-muted-foreground">Análisis detallado de tu rendimiento</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select value={period} onChange={(e) => setPeriod(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
                <option value="daily">Diario</option>
                <option value="weekly">Semanal</option>
                <option value="monthly">Mensual</option>
                <option value="yearly">Anual</option>
              </select>
              <div className="flex items-center gap-2">
                <input type="date" value={dateRange.from} onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })} className="px-3 py-2 rounded-lg border bg-background text-sm" />
                <span className="text-muted-foreground">-</span>
                <input type="date" value={dateRange.to} onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })} className="px-3 py-2 rounded-lg border bg-background text-sm" />
              </div>
            </div>
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Exportar Reportes:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm"><FileDown className="h-4 w-4 mr-2" />PDF</Button>
                  <Button variant="outline" size="sm"><FileSpreadsheet className="h-4 w-4 mr-2" />Excel</Button>
                  <Button variant="outline" size="sm"><FileText className="h-4 w-4 mr-2" />CSV</Button>
                  <Button size="sm"><Download className="h-4 w-4 mr-2" />Exportar Todo</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Ingresos Totales" value={`$${totalRevenue.toLocaleString()}`} icon={DollarSign} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Gastos Totales" value={`$${totalExpenses.toLocaleString()}`} icon={TrendingUp} color="text-red-500" bgColor="bg-red-500/10" />
                <StatCard title="Beneficio Neto" value={`$${netProfit.toLocaleString()}`} icon={BarChart3} color="text-primary" bgColor="bg-primary/10" />
                <StatCard title="Margen %" value={`${margin}%`} icon={PieChart} color="text-purple-500" bgColor="bg-purple-500/10" />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Ingresos vs Gastos</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? <Skeleton className="w-full h-full" /> : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="month" className="text-sm" />
                        <YAxis className="text-sm" />
                        <Tooltip />
                        <Bar dataKey="ingresos" fill="#22c55e" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="gastos" fill="#ef4444" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
                <div className="flex items-center justify-center gap-6 mt-4">
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-500" /><span className="text-sm text-muted-foreground">Ingresos</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500" /><span className="text-sm text-muted-foreground">Gastos</span></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Beneficio por Categoría</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? <Skeleton className="w-full h-full" /> : (
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPie>
                        <Pie data={profitByCategory} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                          {profitByCategory.map((entry: { color: string }, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`$${value}`, '']} />
                        <Legend />
                      </RechartsPie>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Tendencia de Ganancias con Proyección
                </CardTitle>
                <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-2" />Exportar</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                {isLoading ? <Skeleton className="w-full h-full" /> : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={profitTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-sm" />
                      <YAxis className="text-sm" />
                      <Tooltip formatter={(value) => [`$${value}`, '']} />
                      <Area type="monotone" dataKey="ganancia" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} name="Ganancia Real" />
                      <Line type="monotone" dataKey="proyeccion" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Proyección" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Top Servicios</CardTitle></CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
              ) : (
                <div className="space-y-4">
                  {topServices.map((service: { service: string; sales: number; revenue: number }, index: number) => (
                    <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-4">
                        <span className="text-lg font-bold text-muted-foreground w-8">#{index + 1}</span>
                        <div>
                          <p className="font-medium">{service.service}</p>
                          <p className="text-sm text-muted-foreground">{service.sales} ventas</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-500">${service.revenue}</p>
                      </div>
                    </div>
                  ))}
                  {topServices.length === 0 && <p className="text-center text-muted-foreground py-8">No hay datos disponibles.</p>}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
