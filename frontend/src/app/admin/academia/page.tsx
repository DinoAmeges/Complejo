'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { BookOpen, Users, Award, DollarSign, Plus, Star, Eye, Edit, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { AuthGuard } from '@/components/auth-guard';
import api from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Course {
  id: string;
  title: string;
  category: string;
  price: string;
  students: number;
  rating: number;
  status: 'Publicado' | 'Borrador' | 'Archivado';
  completionRate: number;
}

const statusColors: Record<string, string> = {
  Publicado: 'bg-green-500/10 text-green-600',
  Borrador: 'bg-gray-500/10 text-gray-500',
  Archivado: 'bg-red-500/10 text-red-500',
};

export default function AdminAcademiaPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCourse, setNewCourse] = useState({ title: '', category: 'Programación', price: '', status: 'Borrador' as Course['status'], description: '' });

  const queryClient = useQueryClient();

  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ['academy-courses'],
    queryFn: async () => {
      const res = await api.get('/academy/courses');
      return res.data?.data ?? res.data ?? [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (payload: Omit<Course, 'id' | 'students' | 'rating' | 'completionRate'>) => {
      await api.post('/academy/courses', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-courses'] });
      setNewCourse({ title: '', category: 'Programación', price: '', status: 'Borrador', description: '' });
      setShowAddModal(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/academy/courses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-courses'] });
    },
  });

  const filteredCourses = courses.filter((c) =>
    c.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalStudents = courses.reduce((sum, c) => sum + (c.students || 0), 0);
  const publishedCount = courses.filter((c) => c.status === 'Publicado').length;
  const avgRating = publishedCount > 0
    ? (courses.filter((c) => c.status === 'Publicado').reduce((sum, c) => sum + (c.rating || 0), 0) / publishedCount).toFixed(1)
    : '0';
  const totalRevenue = courses.reduce((sum, c) => sum + (c.students || 0) * parseFloat(String(c.price || '0').replace('$', '')), 0);

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
    <DashboardLayout title="Gestión de Academia">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Cursos totales" value={courses.length} icon={BookOpen} color="text-blue-600" bgColor="bg-blue-500/10" change={2} trend="up" />
          <StatCard title="Estudiantes" value={totalStudents.toLocaleString()} icon={Users} color="text-green-600" bgColor="bg-green-500/10" change={15} trend="up" />
          <StatCard title="Rating promedio" value={avgRating} icon={Award} color="text-violet-600" bgColor="bg-violet-500/10" change={5} trend="up" />
          <StatCard title="Ingresos academia" value={`$${(totalRevenue / 1000).toFixed(1)}k`} icon={DollarSign} color="text-amber-600" bgColor="bg-amber-500/10" change={22} trend="up" />
        </div>

        <div className="bg-card border rounded-xl p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <Input
              placeholder="Buscar cursos..."
              className="h-9 w-64"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button size="sm" onClick={() => setShowAddModal(true)}>
              <Plus className="mr-1.5 h-4 w-4" />Crear curso
            </Button>
          </div>
        </div>

        <div className="bg-card border rounded-xl overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center p-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="p-4 font-medium">Curso</th>
                    <th className="p-4 font-medium">Categoría</th>
                    <th className="p-4 font-medium">Precio</th>
                    <th className="p-4 font-medium">Estudiantes</th>
                    <th className="p-4 font-medium">Rating</th>
                    <th className="p-4 font-medium">Estado</th>
                    <th className="p-4 font-medium text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCourses.map((course) => (
                    <tr key={course.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="p-4 font-medium">{course.title}</td>
                      <td className="p-4 text-muted-foreground text-xs hidden sm:table-cell">{course.category}</td>
                      <td className="p-4 font-semibold">{course.price}</td>
                      <td className="p-4 text-muted-foreground">{course.students}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span className="text-sm">{course.rating}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusColors[course.status]}`}>
                          {course.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex gap-1 justify-end">
                          <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8"><Edit className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => deleteMutation.mutate(course.id)}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Crear nuevo curso</DialogTitle>
            <DialogDescription>Configure los datos del nuevo curso.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Título del curso</Label>
              <Input placeholder="Ej: React Avanzado" value={newCourse.title} onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Categoría</Label>
              <select className="flex h-10 w-full rounded-lg border bg-background px-3 py-2 text-sm" value={newCourse.category} onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}>
                <option>Programación</option>
                <option>Marketing</option>
                <option>Diseño</option>
                <option>Ciencia de Datos</option>
                <option>Negocios</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Precio</Label>
                <Input placeholder="Ej: 99.99" value={newCourse.price} onChange={(e) => setNewCourse({ ...newCourse, price: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Estado</Label>
                <select className="flex h-10 w-full rounded-lg border bg-background px-3 py-2 text-sm" value={newCourse.status} onChange={(e) => setNewCourse({ ...newCourse, status: e.target.value as Course['status'] })}>
                  <option>Borrador</option>
                  <option>Publicado</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Descripción</Label>
              <textarea className="flex min-h-[80px] w-full rounded-lg border bg-background px-3 py-2 text-sm" placeholder="Descripción del curso..." value={newCourse.description} onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })} />
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancelar</Button>
              <Button onClick={() => createMutation.mutate(newCourse)} disabled={!newCourse.title.trim() || createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                Crear curso
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
    </AuthGuard>
  );
}
