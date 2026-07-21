'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen, Play, Award, CheckCircle, ArrowRight, GraduationCap, Clock,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

const gradients = [
  'from-yellow-500 to-orange-600',
  'from-blue-500 to-cyan-600',
  'from-green-500 to-emerald-600',
  'from-purple-500 to-pink-600',
  'from-red-500 to-rose-600',
  'from-indigo-500 to-blue-600',
];

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-12 w-64" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-80 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default function AcademyClientPage() {
  const [filter, setFilter] = useState('all');

  const { data: enrollmentsData, isLoading } = useQuery({
    queryKey: ['academy', 'enrollments', 'my'],
    queryFn: async () => {
      const { data } = await api.get('/academy/enrollments/my');
      return data;
    },
  });

  const enrollments = Array.isArray(enrollmentsData?.data) ? enrollmentsData.data : Array.isArray(enrollmentsData) ? enrollmentsData : [];

  const filteredCourses = enrollments.filter((course: any) => {
    const progress = course.progress || 0;
    if (filter === 'in_progress') return progress < 100;
    if (filter === 'completed') return progress === 100;
    return true;
  });

  const completedCount = enrollments.filter((c: any) => (c.progress || 0) === 100).length;
  const certificatesCount = enrollments.filter((c: any) => c.certificate || (c.progress || 0) === 100).length;

  if (isLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Mi Academia" sidebar="client">
          <LoadingSkeleton />
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Mi Academia" sidebar="client">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Cursos inscritos"
              value={enrollments.length}
              icon={BookOpen}
              color="text-blue-500"
              bgColor="bg-blue-500/10"
            />
            <StatCard
              title="Completados"
              value={completedCount}
              icon={CheckCircle}
              color="text-green-500"
              bgColor="bg-green-500/10"
            />
            <StatCard
              title="En progreso"
              value={enrollments.length - completedCount}
              icon={Clock}
              color="text-orange-500"
              bgColor="bg-orange-500/10"
            />
            <StatCard
              title="Certificados"
              value={certificatesCount}
              icon={Award}
              color="text-purple-500"
              bgColor="bg-purple-500/10"
            />
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <CardTitle className="flex items-center space-x-2">
                  <GraduationCap className="h-5 w-5 text-primary" />
                  <span>Mis Cursos</span>
                </CardTitle>
                <div className="flex items-center space-x-2">
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="px-4 py-2 rounded-lg border bg-background text-sm"
                  >
                    <option value="all">Todos</option>
                    <option value="in_progress">En Progreso</option>
                    <option value="completed">Completados</option>
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredCourses.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No tienes cursos inscritos.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCourses.map((course: any, index: number) => {
                    const progress = course.progress || 0;
                    const gradient = gradients[index % gradients.length];
                    return (
                      <motion.div
                        key={course.id || index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                          <div className={`h-40 bg-gradient-to-br ${gradient} flex items-center justify-center relative`}>
                            <BookOpen className="h-16 w-16 text-white/50" />
                            {progress === 100 && (
                              <div className="absolute top-2 right-2">
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-500 text-white">
                                  Completado
                                </span>
                              </div>
                            )}
                          </div>
                          <CardContent className="p-6">
                            <div className="mb-4">
                              <h3 className="text-lg font-semibold mb-1">{course.title || course.name || 'Curso'}</h3>
                              <p className="text-sm text-muted-foreground">Instructor: {course.instructor || 'N/A'}</p>
                            </div>
                            <div className="mb-4">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-muted-foreground">Progreso</span>
                                <span className="text-sm font-medium">{progress}%</span>
                              </div>
                              <div className="w-full h-2 bg-muted rounded-full">
                                <div
                                  className={`h-full rounded-full ${progress === 100 ? 'bg-green-500' : 'bg-primary'}`}
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">
                                {course.completedLessons || 0} de {course.totalLessons || 0} clases completadas
                              </p>
                            </div>
                            {course.lastLesson && (
                              <div className="p-3 rounded-lg bg-muted/50 mb-4">
                                <p className="text-xs text-muted-foreground">Última clase vista</p>
                                <p className="text-sm font-medium">{course.lastLesson}</p>
                              </div>
                            )}
                            <div className="flex flex-col space-y-2">
                              {progress < 100 ? (
                                <Button className="w-full">
                                  <Play className="h-4 w-4 mr-2" />
                                  Continuar
                                  <ArrowRight className="h-4 w-4 ml-2" />
                                </Button>
                              ) : (
                                <Button className="w-full" variant="outline">
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Completado
                                </Button>
                              )}
                              {course.certificate && (
                                <Button variant="outline" className="w-full">
                                  <Award className="h-4 w-4 mr-2" />
                                  Ver Certificado
                                </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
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
