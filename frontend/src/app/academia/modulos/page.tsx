'use client';

import React, { useState } from 'react';
import {
  Layers,
  Plus,
  Search,
  FileText,
  Clock,
  Loader2,
  Edit,
  Trash2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api, { getApiError } from '@/lib/api';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Module {
  id: string;
  title: string;
  course_id: string;
  course_name?: string;
  description?: string;
  lessons_count?: number;
  duration_minutes?: number;
  order: number;
  status: string;
}

interface ModuleFormData {
  title: string;
  description: string;
  course_id: string;
  order: number;
}

const emptyForm: ModuleFormData = {
  title: '',
  description: '',
  course_id: '',
  order: 0,
};

const statusColors: Record<string, string> = {
  completed: 'bg-green-500/10 text-green-600',
  in_progress: 'bg-yellow-500/10 text-yellow-600',
  draft: 'bg-gray-500/10 text-gray-600',
  empty: 'bg-gray-500/10 text-gray-600',
};

const statusLabels: Record<string, string> = {
  completed: 'Completado',
  in_progress: 'En progreso',
  draft: 'Borrador',
  empty: 'Sin contenido',
};

export default function ModulosPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<Module | null>(null);
  const [formData, setFormData] = useState<ModuleFormData>(emptyForm);
  const [error, setError] = useState<string | null>(null);

  const { data: courses } = useQuery({
    queryKey: ['academy-courses-select'],
    queryFn: async () => {
      const { data } = await api.get('/academy/courses');
      return Array.isArray(data) ? data : data.data || [];
    },
  });

  const { data: modules, isLoading } = useQuery({
    queryKey: ['academy-modules', courseFilter],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (courseFilter !== 'all') params.course_id = courseFilter;
      const { data } = await api.get('/academy/modules', { params });
      return Array.isArray(data) ? data : data.data || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: ModuleFormData) => api.post('/academy/modules', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-modules'] });
      setCreateOpen(false);
      setFormData(emptyForm);
    },
    onError: (err: any) => setError(getApiError(err)),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: ModuleFormData }) =>
      api.put(`/academy/modules/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-modules'] });
      setEditOpen(false);
      setSelected(null);
      setFormData(emptyForm);
    },
    onError: (err: any) => setError(getApiError(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/academy/modules/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-modules'] });
      setDeleteOpen(false);
      setSelected(null);
    },
    onError: (err: any) => setError(getApiError(err)),
  });

  const filteredModules = (modules || []).filter((m: Module) =>
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    (m.course_name || '').toLowerCase().includes(search.toLowerCase())
  );

  const totalModules = filteredModules.length;
  const withContent = filteredModules.filter((m: Module) => m.status !== 'empty' && (m.lessons_count || 0) > 0).length;
  const emptyModules = totalModules - withContent;
  const inProgress = filteredModules.filter((m: Module) => m.status === 'in_progress').length;

  return (
    <AuthGuard allowedRoles={['admin', 'employee']}>
      <DashboardLayout title="Módulos">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Total" value={String(totalModules)} icon={Layers} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Con contenido" value={String(withContent)} icon={FileText} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Sin contenido" value={String(emptyModules)} icon={FileText} color="text-gray-500" bgColor="bg-gray-500/10" />
                <StatCard title="En progreso" value={String(inProgress)} icon={Clock} color="text-yellow-500" bgColor="bg-yellow-500/10" />
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar módulos..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <div className="flex items-center gap-2">
              <Select value={courseFilter} onValueChange={setCourseFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filtrar por curso" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los cursos</SelectItem>
                  {(courses || []).map((c: any) => (
                    <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={() => { setFormData(emptyForm); setCreateOpen(true); }}>
                <Plus className="h-4 w-4 mr-2" />
                Agregar Módulo
              </Button>
            </div>
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg text-sm">
              {error}
              <Button variant="ghost" size="sm" className="ml-2" onClick={() => setError(null)}>Cerrar</Button>
            </div>
          )}

          <div className="bg-card border rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Título</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Curso</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Lecciones</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Orden</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Estado</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground"></th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={6} className="p-4"><Skeleton className="h-12 w-full" /></td></tr>
                  ))
                ) : filteredModules.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No se encontraron módulos</td></tr>
                ) : (
                  filteredModules.map((module: Module) => (
                    <tr key={module.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Layers className="h-4 w-4 text-primary" />
                          </div>
                          <span className="font-medium text-sm">{module.title}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">{module.course_name || module.course_id}</td>
                      <td className="p-4 text-sm">{module.lessons_count || 0}</td>
                      <td className="p-4 text-sm">{module.order}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[module.status] || statusColors.draft}`}>
                          {statusLabels[module.status] || module.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-1">
                          <Button variant="ghost" size="sm" onClick={() => {
                            setSelected(module);
                            setFormData({ title: module.title, description: module.description || '', course_id: module.course_id, order: module.order });
                            setEditOpen(true);
                          }}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => { setSelected(module); setDeleteOpen(true); }}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Agregar Módulo</DialogTitle>
              <DialogDescription>Crea un nuevo módulo para un curso.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Título</Label>
                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Nombre del módulo" />
              </div>
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Descripción del módulo" />
              </div>
              <div className="space-y-2">
                <Label>Curso</Label>
                <Select value={formData.course_id} onValueChange={(v) => setFormData({ ...formData, course_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar curso" /></SelectTrigger>
                  <SelectContent>
                    {(courses || []).map((c: any) => (
                      <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Orden</Label>
                <Input type="number" min="0" value={formData.order} onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)} disabled={createMutation.isPending}>Cancelar</Button>
              <Button onClick={() => createMutation.mutate(formData)} disabled={createMutation.isPending || !formData.title.trim() || !formData.course_id}>
                {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Crear Módulo
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Editar Módulo</DialogTitle>
              <DialogDescription>Modifica los campos del módulo.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Título</Label>
                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Nombre del módulo" />
              </div>
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Descripción del módulo" />
              </div>
              <div className="space-y-2">
                <Label>Curso</Label>
                <Select value={formData.course_id} onValueChange={(v) => setFormData({ ...formData, course_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar curso" /></SelectTrigger>
                  <SelectContent>
                    {(courses || []).map((c: any) => (
                      <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Orden</Label>
                <Input type="number" min="0" value={formData.order} onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditOpen(false)} disabled={updateMutation.isPending}>Cancelar</Button>
              <Button onClick={() => selected && updateMutation.mutate({ id: selected.id, data: formData })} disabled={updateMutation.isPending || !formData.title.trim()}>
                {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Guardar Cambios
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar módulo?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción no se puede deshacer. Se eliminará permanentemente el módulo <strong>{selected?.title}</strong> y todo su contenido asociado.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleteMutation.isPending}>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={() => selected && deleteMutation.mutate(selected.id)} disabled={deleteMutation.isPending} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                {deleteMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Eliminar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DashboardLayout>
    </AuthGuard>
  );
}
