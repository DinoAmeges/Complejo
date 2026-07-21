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
import { DollarSign, TrendingUp, Calendar, Download, ArrowUpRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';

export default function GananciasPage() {
  const [period, setPeriod] = useState('monthly');

  const { data: summaryRes, isLoading } = useQuery({
    queryKey: ['financial-summary', period],
    queryFn: async () => {
      const { data } = await api.get('/financial/summary', { params: { period } });
      return data;
    },
  });

  const summary = summaryRes?.data ?? summaryRes ?? {};

  const monthlyEarnings = summary.monthlyEarnings ?? [];
  const earningsByCategory = summary.earningsByCategory ?? [];
  const weeklyData = summary.weeklyData ?? [];
  const recentPayments = summary.recentPayments ?? [];

  const totalEarnings = summary.totalEarnings ?? monthlyEarnings.reduce((sum: number, m: { ganancia: number }) => sum + (m.ganancia ?? 0), 0);
  const totalRevenue = summary.totalRevenue ?? monthlyEarnings.reduce((sum: number, m: { ingresos: number }) => sum + (m.ingresos ?? 0), 0);
  const avgMonthly = monthlyEarnings.length > 0 ? (totalEarnings / monthlyEarnings.length).toFixed(0) : '0';
  const thisMonth = monthlyEarnings.length > 0 ? monthlyEarnings[monthlyEarnings.length - 1].ganancia : 0;

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Ganancias">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Ganancias Totales" value={`$${totalEarnings.toLocaleString()}`} icon={DollarSign} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Este Mes" value={`$${(thisMonth ?? 0).toLocaleString()}`} icon={TrendingUp} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Promedio Mensual" value={`$${avgMonthly}`} icon={Calendar} color="text-purple-500" bgColor="bg-purple-500/10" />
                <StatCard title="Ingresos Totales" value={`$${totalRevenue.toLocaleString()}`} icon={ArrowUpRight} color="text-orange-500" bgColor="bg-orange-500/10" />
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {['weekly', 'monthly', 'yearly'].map((p) => (
              <Button key={p} variant={period === p ? 'default' : 'outline'} size="sm" onClick={() => setPeriod(p)}>
                {p === 'weekly' ? 'Semanal' : p === 'monthly' ? 'Mensual' : 'Anual'}
              </Button>
            ))}
            <Button variant="outline" size="sm" className="ml-auto">
              <Download className="h-4 w-4 mr-2" />Exportar
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle>Evolución de Ganancias</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[350px]">
                  {isLoading ? <Skeleton className="w-full h-full" /> : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyEarnings}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="month" className="text-sm" />
                        <YAxis className="text-sm" />
                        <Tooltip formatter={(value) => [`$${value}`, '']} />
                        <Area type="monotone" dataKey="ingresos" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.1} name="Ingresos" />
                        <Area type="monotone" dataKey="ganancia" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} name="Ganancia" />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Por Categoría</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  {isLoading ? <Skeleton className="w-full h-full" /> : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={earningsByCategory} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                          {earningsByCategory.map((entry: { color: string }, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`$${value}`, '']} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Ganancias por Día</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  {isLoading ? <Skeleton className="w-full h-full" /> : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={weeklyData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="day" className="text-sm" />
                        <YAxis className="text-sm" />
                        <Tooltip formatter={(value) => [`$${value}`, 'Ganancia']} />
                        <Bar dataKey="ganancia" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Pagos Recibidos</CardTitle></CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
                ) : (
                  <div className="space-y-3">
                    {recentPayments.map((payment: { id: string; amount: number; date: string; status: string }) => (
                      <div key={payment.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                            <DollarSign className="h-5 w-5 text-green-500" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{payment.id}</p>
                            <p className="text-xs text-muted-foreground">{payment.date}</p>
                          </div>
                        </div>
                        <span className="font-bold text-green-500">+${payment.amount}</span>
                      </div>
                    ))}
                    {recentPayments.length === 0 && <p className="text-center text-muted-foreground py-8">No hay pagos recientes.</p>}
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
