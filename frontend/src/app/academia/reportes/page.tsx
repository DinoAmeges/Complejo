'use client';

import React from 'react';
import {
  BarChart3,
  Download,
  FileText,
  TrendingUp,
  DollarSign,
  Users,
  BookOpen,
  Loader2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function ReportesPage() {
  const { data: dashboard, isLoading: loadingDashboard } = useQuery({
    queryKey: ['analytics-dashboard'],
    queryFn: async () => {
      try {
        const { data } = await api.get('/analytics/dashboard');
        return data?.data || data;
      } catch {
        return null;
      }
    },
  });

  const { data: revenue, isLoading: loadingRevenue } = useQuery({
    queryKey: ['analytics-revenue'],
    queryFn: async () => {
      try {
        const { data } = await api.get('/analytics/revenue');
        return data?.data || data;
      } catch {
        return null;
      }
    },
  });

  const isLoading = loadingDashboard || loadingRevenue;

  const totalStudents = dashboard?.totalStudents || dashboard?.total_students || 0;
  const activeCourses = dashboard?.activeCourses || dashboard?.active_courses || 0;
  const totalRevenue = dashboard?.totalRevenue || dashboard?.total_revenue || 0;
  const conversionRate = dashboard?.conversionRate || dashboard?.conversion_rate || 0;

  const enrollmentData = dashboard?.enrollmentGrowth || dashboard?.enrollment_growth || dashboard?.studentGrowth || dashboard?.student_growth || [];
  const revenueData = revenue?.byCourse || revenue?.by_course || revenue?.revenueByCourse || [];

  const completionRate = dashboard?.completionRate || dashboard?.completion_rate || 0;
  const satisfaction = dashboard?.satisfaction || dashboard?.student_satisfaction || 0;
  const retention = dashboard?.retention || dashboard?.weekly_retention || 0;

  return (
    <AuthGuard allowedRoles={['admin', 'employee']}>
      <DashboardLayout title="Reportes">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Estudiantes totales" value={String(totalStudents)} icon={Users} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Cursos activos" value={String(activeCourses)} icon={BookOpen} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Ingresos totales" value={`$${Number(totalRevenue).toLocaleString()}`} icon={DollarSign} color="text-orange-500" bgColor="bg-orange-500/10" />
                <StatCard title="Tasa de conversión" value={`${conversionRate}%`} icon={TrendingUp} color="text-purple-500" bgColor="bg-purple-500/10" />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Crecimiento de Inscripciones</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? (
                    <Skeleton className="h-full w-full" />
                  ) : enrollmentData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={enrollmentData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="month" className="text-sm" />
                        <YAxis className="text-sm" />
                        <Tooltip />
                        <Area type="monotone" dataKey="students" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">Sin datos disponibles</div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Ingresos por Curso</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? (
                    <Skeleton className="h-full w-full" />
                  ) : revenueData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="course" className="text-sm" />
                        <YAxis className="text-sm" />
                        <Tooltip />
                        <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">Sin datos disponibles</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Resumen de Rendimiento</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-sm">Tasa de Finalización</h4>
                      <span className="text-lg font-bold text-green-500">{completionRate}%</span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full">
                      <div className="h-full bg-green-500 rounded-full" style={{ width: `${completionRate}%` }} />
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-sm">Satisfacción Estudiantes</h4>
                      <span className="text-lg font-bold text-blue-500">{satisfaction}/5</span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(satisfaction / 5) * 100}%` }} />
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-sm">Retención Semanal</h4>
                      <span className="text-lg font-bold text-purple-500">{retention}%</span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full">
                      <div className="h-full bg-purple-500 rounded-full" style={{ width: `${retention}%` }} />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
