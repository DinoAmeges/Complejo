'use client';

import React, { useState } from 'react';
import {
  Calendar,
  Plus,
  Search,
  Video,
  CheckCircle,
  XCircle,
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

interface Lesson {
  id: string;
  title: string;
  module_id: string;
  module_name?: string;
  date?: string;
  time?: string;
  scheduled_at?: string;
  duration_minutes?: number;
  instructor?: string;
  status: string;
}

interface LessonFormData {
  title: string;
  module_id: string;
  scheduled_at: string;
  duration_minutes: number;
  instructor: string;
}

const emptyForm: LessonFormData = {
  title: '',
  module_id: '',
  scheduled_at: '',
  duration_minutes: 60,
  instructor: '',
};

const statusColors: Record<string, string> = {
  scheduled: 'bg-blue-500/10 text-blue-600',
  live: 'bg-red-500/10 text-red-600',
  completed: 'bg-green-500/10 text-green-600',
  cancelled: 'bg-gray-500/10 text-gray-600',
};

const statusLabels: Record<string, string> = {
  scheduled: 'Programada',
  live: 'En vivo',
  completed: 'Completada',
  cancelled: 'Cancelada',
};

export default function ClasesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<Lesson | null>(null);
  const [formData, setFormData] = useState<LessonFormData>(emptyForm);
  const [error, setError] = useState<string | null>(null);

  const { data: modules } = useQuery({
    queryKey: ['academy-modules-select'],
    queryFn: async () => {
      const { data } = await api.get('/academy/modules');
      return Array.isArray(data) ? data : data.data || [];
    },
  });

  const { data: lessons, isLoading } = useQuery({
    queryKey: ['academy-lessons', moduleFilter],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (moduleFilter !== 'all') params.module_id = moduleFilter;
      const { data } = await api.get('/academy/lessons', { params });
      return Array.isArray(data) ? data : data.data || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: LessonFormData) => api.post('/academy/lessons', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-lessons'] });
      setCreateOpen(false);
      setFormData(emptyForm);
    },
    onError: (err: any) => setError(getApiError(err)),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: LessonFormData }) =>
      api.put(`/academy/lessons/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-lessons'] });
      setEditOpen(false);
      setSelected(null);
      setFormData(emptyForm);
    },
    onError: (err: any) => setError(getApiError(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/academy/lessons/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-lessons'] });
      setDeleteOpen(false);
      setSelected(null);
    },
    onError: (err: any) => setError(getApiError(err)),
  });

  const filteredLessons = (lessons || []).filter((l: Lesson) =>
    l.title.toLowerCase().includes(search.toLowerCase()) ||
    (l.module_name || '').toLowerCase().includes(search.toLowerCase())
  );

  const scheduledCount = filteredLessons.filter((l: Lesson) => l.status === 'scheduled').length;
  const completedCount = filteredLessons.filter((l: Lesson) => l.status === 'completed').length;
  const cancelledCount = filteredLessons.filter((l: Lesson) => l.status === 'cancelled').length;

  return (
    <AuthGuard allowedRoles={['admin', 'employee']}>
      <DashboardLayout title="Clases">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Programadas" value={String(scheduledCount)} icon={Calendar} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="En vivo" value="0" icon={Video} color="text-red-500" bgColor="bg-red-500/10" />
                <StatCard title="Completadas" value={String(completedCount)} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Canceladas" value={String(cancelledCount)} icon={XCircle} color="text-gray-500" bgColor="bg-gray-500/10" />
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar clases..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
              </div>
              <Select value={moduleFilter} onValueChange={setModuleFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filtrar por módulo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los módulos</SelectItem>
                  {(modules || []).map((m: any) => (
                    <SelectItem key={m.id} value={m.id}>{m.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => { setFormData(emptyForm); setCreateOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" />
              Programar Clase
            </Button>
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
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Módulo</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Fecha/Hora</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Duración</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Instructor</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Estado</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground"></th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={7} className="p-4"><Skeleton className="h-12 w-full" /></td></tr>
                  ))
                ) : filteredLessons.length === 0 ? (
                  <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No se encontraron clases</td></tr>
                ) : (
                  filteredLessons.map((cls: Lesson) => (
                    <tr key={cls.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Video className="h-4 w-4 text-primary" />
                          </div>
                          <span className="font-medium text-sm">{cls.title}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">{cls.module_name || cls.module_id}</td>
                      <td className="p-4 text-sm">{cls.scheduled_at || `${cls.date || ''} ${cls.time || ''}`}</td>
                      <td className="p-4 text-sm text-muted-foreground">{cls.duration_minutes ? `${cls.duration_minutes} min` : '—'}</td>
                      <td className="p-4 text-sm">{cls.instructor || '—'}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[cls.status] || ''}`}>
                          {statusLabels[cls.status] || cls.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-1">
                          <Button variant="ghost" size="sm" onClick={() => {
                            setSelected(cls);
                            setFormData({
                              title: cls.title,
                              module_id: cls.module_id,
                              scheduled_at: cls.scheduled_at || '',
                              duration_minutes: cls.duration_minutes || 60,
                              instructor: cls.instructor || '',
                            });
                            setEditOpen(true);
                          }}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => { setSelected(cls); setDeleteOpen(true); }}>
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
              <DialogTitle>Programar Clase</DialogTitle>
              <DialogDescription>Crea una nueva clase o sesión.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Título</Label>
                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Nombre de la clase" />
              </div>
              <div className="space-y-2">
                <Label>Módulo</Label>
                <Select value={formData.module_id} onValueChange={(v) => setFormData({ ...formData, module_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar módulo" /></SelectTrigger>
                  <SelectContent>
                    {(modules || []).map((m: any) => (
                      <SelectItem key={m.id} value={m.id}>{m.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Fecha y hora</Label>
                <Input type="datetime-local" value={formData.scheduled_at} onChange={(e) => setFormData({ ...formData, scheduled_at: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Duración (min)</Label>
                  <Input type="number" min="0" value={formData.duration_minutes} onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) || 0 })} />
                </div>
                <div className="space-y-2">
                  <Label>Instructor</Label>
                  <Input value={formData.instructor} onChange={(e) => setFormData({ ...formData, instructor: e.target.value })} placeholder="Nombre del instructor" />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)} disabled={createMutation.isPending}>Cancelar</Button>
              <Button onClick={() => createMutation.mutate(formData)} disabled={createMutation.isPending || !formData.title.trim()}>
                {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Crear Clase
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Editar Clase</DialogTitle>
              <DialogDescription>Modifica los campos de la clase.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Título</Label>
                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Nombre de la clase" />
              </div>
              <div className="space-y-2">
                <Label>Módulo</Label>
                <Select value={formData.module_id} onValueChange={(v) => setFormData({ ...formData, module_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar módulo" /></SelectTrigger>
                  <SelectContent>
                    {(modules || []).map((m: any) => (
                      <SelectItem key={m.id} value={m.id}>{m.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Fecha y hora</Label>
                <Input type="datetime-local" value={formData.scheduled_at} onChange={(e) => setFormData({ ...formData, scheduled_at: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Duración (min)</Label>
                  <Input type="number" min="0" value={formData.duration_minutes} onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) || 0 })} />
                </div>
                <div className="space-y-2">
                  <Label>Instructor</Label>
                  <Input value={formData.instructor} onChange={(e) => setFormData({ ...formData, instructor: e.target.value })} placeholder="Nombre del instructor" />
                </div>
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
              <AlertDialogTitle>¿Eliminar clase?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción no se puede deshacer. Se eliminará permanentemente la clase <strong>{selected?.title}</strong>.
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
