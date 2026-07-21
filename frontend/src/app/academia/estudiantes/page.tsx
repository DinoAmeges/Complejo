'use client';

import React, { useState } from 'react';
import {
  Users,
  Search,
  Filter,
  Mail,
  MoreVertical,
  Loader2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

interface Student {
  id: string;
  name: string;
  email: string;
  courses_count?: number;
  enrolled_courses?: number;
  progress?: number;
  last_access?: string;
  lastAccess?: string;
  status: string;
}

const statusColors: Record<string, string> = {
  active: 'bg-green-500/10 text-green-600',
  completed: 'bg-blue-500/10 text-blue-600',
  inactive: 'bg-gray-500/10 text-gray-600',
};

const statusLabels: Record<string, string> = {
  active: 'Activo',
  completed: 'Completado',
  inactive: 'Inactivo',
};

export default function EstudiantesPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: students, isLoading } = useQuery({
    queryKey: ['academy-students', search, statusFilter],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;
      try {
        const { data } = await api.get('/users', { params: { ...params, role: 'client' } });
        return Array.isArray(data) ? data : data.data || [];
      } catch {
        try {
          const { data } = await api.get('/academy/enrollments', { params });
          return Array.isArray(data) ? data : data.data || [];
        } catch {
          return [];
        }
      }
    },
  });

  const list = students || [];
  const totalCount = list.length;
  const activeCount = list.filter((s: Student) => s.status === 'active').length;
  const completedCount = list.filter((s: Student) => s.status === 'completed').length;
  const inProgressCount = list.filter((s: Student) => s.status !== 'active' && s.status !== 'completed').length;

  return (
    <AuthGuard allowedRoles={['admin', 'employee']}>
      <DashboardLayout title="Estudiantes">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Total" value={String(totalCount)} icon={Users} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Activos" value={String(activeCount)} icon={Users} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Completaron" value={String(completedCount)} icon={Users} color="text-purple-500" bgColor="bg-purple-500/10" />
                <StatCard title="En progreso" value={String(inProgressCount)} icon={Users} color="text-orange-500" bgColor="bg-orange-500/10" />
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar estudiantes..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border rounded-lg px-3 py-2 text-sm bg-background"
                >
                  <option value="all">Todos los estados</option>
                  <option value="active">Activos</option>
                  <option value="completed">Completados</option>
                  <option value="inactive">Inactivos</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-card border rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Nombre</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Email</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Cursos</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Progreso</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Último acceso</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Estado</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={6} className="p-4"><Skeleton className="h-12 w-full" /></td></tr>
                  ))
                ) : list.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No se encontraron estudiantes</td></tr>
                ) : (
                  list.map((student: Student) => {
                    const progress = student.progress || 0;
                    return (
                      <tr key={student.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-sm font-medium text-primary">
                                {student.name?.split(' ').map((n: string) => n[0]).join('')}
                              </span>
                            </div>
                            <span className="font-medium text-sm">{student.name}</span>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">{student.email}</td>
                        <td className="p-4 text-sm">{student.courses_count || student.enrolled_courses || 0}</td>
                        <td className="p-4">
                          <div className="flex items-center space-x-2">
                            <div className="w-20 h-2 bg-muted rounded-full">
                              <div className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }} />
                            </div>
                            <span className="text-sm text-muted-foreground">{progress}%</span>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">{student.last_access || student.lastAccess || '—'}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[student.status] || statusColors.active}`}>
                            {statusLabels[student.status] || student.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
