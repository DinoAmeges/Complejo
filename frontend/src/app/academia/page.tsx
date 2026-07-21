'use client';

import React from 'react';
import { AuthGuard } from '@/components/auth-guard';
import {
  BookOpen,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  Star,
  Play,
  Calendar,
  CheckCircle,
  GraduationCap,
  Loader2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function AcademyDashboard() {
  const { data: courses, isLoading: loadingCourses } = useQuery({
    queryKey: ['academy-courses'],
    queryFn: async () => {
      const { data } = await api.get('/academy/courses');
      return Array.isArray(data) ? data : data.data || [];
    },
  });

  const { data: enrollments, isLoading: loadingEnrollments } = useQuery({
    queryKey: ['academy-enrollments'],
    queryFn: async () => {
      const { data } = await api.get('/academy/enrollments');
      return Array.isArray(data) ? data : data.data || [];
    },
  });

  const { data: analytics, isLoading: loadingAnalytics } = useQuery({
    queryKey: ['analytics-dashboard'],
    queryFn: async () => {
      const { data } = await api.get('/analytics/dashboard');
      return data?.data || data;
    },
  });

  const activeCourses = courses?.length || 0;
  const totalStudents = analytics?.totalStudents || analytics?.total_students || enrollments?.length || 0;
  const monthlyRevenue = analytics?.monthlyRevenue || analytics?.monthly_revenue || 0;
  const completionRate = analytics?.completionRate || analytics?.completion_rate || 0;

  const isLoading = loadingCourses || loadingEnrollments || loadingAnalytics;

  const upcomingClasses = analytics?.upcomingClasses || analytics?.upcoming_classes || [];
  const recentCompletions = analytics?.recentCompletions || analytics?.recent_completions || [];
  const topCourses = analytics?.topCourses || analytics?.top_courses || [];
  const studentGrowth = analytics?.studentGrowth || analytics?.student_growth || [];

  return (
    <AuthGuard allowedRoles={['admin', 'employee']}>
      <DashboardLayout title="Dashboard Academia">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Cursos activos" value={String(activeCourses)} icon={BookOpen} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Estudiantes" value={String(totalStudents)} icon={Users} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Ingresos mes" value={`$${Number(monthlyRevenue).toLocaleString()}`} icon={DollarSign} color="text-orange-500" bgColor="bg-orange-500/10" />
                <StatCard title="Tasa completación" value={`${completionRate}%`} icon={TrendingUp} color="text-purple-500" bgColor="bg-purple-500/10" />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Crecimiento de Estudiantes</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? (
                    <Skeleton className="h-full w-full" />
                  ) : studentGrowth.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={studentGrowth}>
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
                <CardTitle>Cursos Más Populares</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
                ) : topCourses.length > 0 ? (
                  <div className="space-y-4">
                    {topCourses.map((course: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div className="flex items-center space-x-3">
                          <span className="text-lg font-bold text-muted-foreground w-8">#{index + 1}</span>
                          <div>
                            <p className="font-medium text-sm">{course.title || course.name}</p>
                            <p className="text-xs text-muted-foreground">{course.students || course.student_count || 0} estudiantes</p>
                          </div>
                        </div>
                        {course.rating && (
                          <div className="flex items-center">
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500 mr-1" />
                            <span className="text-sm font-medium">{course.rating}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-sm">Sin datos disponibles</div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    <span>Próximas Clases</span>
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
                ) : upcomingClasses.length > 0 ? (
                  <div className="space-y-3">
                    {upcomingClasses.map((cls: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Play className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{cls.title || cls.name}</p>
                            <p className="text-xs text-muted-foreground">{cls.course || cls.course_name}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{cls.time || cls.scheduled_at}</p>
                          <p className="text-xs text-muted-foreground">{cls.students || cls.student_count || 0} alumnos</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-sm">Sin clases programadas</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>Completaciones Recientes</span>
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
                ) : recentCompletions.length > 0 ? (
                  <div className="space-y-3">
                    {recentCompletions.map((completion: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                            <GraduationCap className="h-5 w-5 text-green-500" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{completion.student || completion.student_name}</p>
                            <p className="text-xs text-muted-foreground">{completion.course || completion.course_name}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-green-500">{completion.score || completion.grade}%</p>
                          <p className="text-xs text-muted-foreground">{completion.date || completion.completed_at}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground text-sm">Sin completaciones recientes</div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
