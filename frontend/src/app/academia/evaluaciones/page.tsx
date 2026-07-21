'use client';

import React, { useState } from 'react';
import {
  ClipboardCheck,
  Plus,
  Search,
  FileText,
  CheckCircle,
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

interface Evaluation {
  id: string;
  title: string;
  course_id?: string;
  course_name?: string;
  type: string;
  questions_count?: number;
  duration_minutes?: number;
  status: string;
}

interface EvalFormData {
  title: string;
  course_id: string;
  type: string;
  questions_count: number;
  duration_minutes: number;
  status: string;
}

const emptyForm: EvalFormData = {
  title: '',
  course_id: '',
  type: 'quiz',
  questions_count: 10,
  duration_minutes: 30,
  status: 'draft',
};

const typeColors: Record<string, string> = {
  quiz: 'bg-blue-500/10 text-blue-600',
  exam: 'bg-purple-500/10 text-purple-600',
  project: 'bg-green-500/10 text-green-600',
  practical: 'bg-orange-500/10 text-orange-600',
};

const typeLabels: Record<string, string> = {
  quiz: 'Quiz',
  exam: 'Examen',
  project: 'Proyecto',
  practical: 'Práctico',
};

const statusColors: Record<string, string> = {
  active: 'bg-green-500/10 text-green-600',
  draft: 'bg-yellow-500/10 text-yellow-600',
};

const statusLabels: Record<string, string> = {
  active: 'Activa',
  draft: 'Borrador',
};

export default function EvaluacionesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<Evaluation | null>(null);
  const [formData, setFormData] = useState<EvalFormData>(emptyForm);
  const [error, setError] = useState<string | null>(null);

  const { data: courses } = useQuery({
    queryKey: ['academy-courses-select'],
    queryFn: async () => {
      const { data } = await api.get('/academy/courses');
      return Array.isArray(data) ? data : data.data || [];
    },
  });

  const { data: evaluations, isLoading } = useQuery({
    queryKey: ['academy-evaluations'],
    queryFn: async () => {
      try {
        const { data } = await api.get('/academy/evaluations');
        return Array.isArray(data) ? data : data.data || [];
      } catch {
        return [];
      }
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: EvalFormData) => api.post('/academy/evaluations', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-evaluations'] });
      setCreateOpen(false);
      setFormData(emptyForm);
    },
    onError: (err: any) => setError(getApiError(err)),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: EvalFormData }) =>
      api.put(`/academy/evaluations/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-evaluations'] });
      setEditOpen(false);
      setSelected(null);
      setFormData(emptyForm);
    },
    onError: (err: any) => setError(getApiError(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/academy/evaluations/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-evaluations'] });
      setDeleteOpen(false);
      setSelected(null);
    },
    onError: (err: any) => setError(getApiError(err)),
  });

  const list = evaluations || [];
  const filtered = list.filter((e: Evaluation) =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    (e.course_name || '').toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = filtered.filter((e: Evaluation) => e.status === 'active').length;
  const draftCount = filtered.filter((e: Evaluation) => e.status === 'draft').length;
  const totalQuestions = filtered.reduce((acc: number, e: Evaluation) => acc + (e.questions_count || 0), 0);

  return (
    <AuthGuard allowedRoles={['admin', 'employee']}>
      <DashboardLayout title="Evaluaciones">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Total" value={String(filtered.length)} icon={ClipboardCheck} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Activas" value={String(activeCount)} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Borradores" value={String(draftCount)} icon={FileText} color="text-yellow-500" bgColor="bg-yellow-500/10" />
                <StatCard title="Total preguntas" value={String(totalQuestions)} icon={ClipboardCheck} color="text-purple-500" bgColor="bg-purple-500/10" />
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar evaluaciones..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <Button onClick={() => { setFormData(emptyForm); setCreateOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Evaluación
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
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Curso</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Tipo</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Preguntas</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Duración</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Estado</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground"></th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={7} className="p-4"><Skeleton className="h-12 w-full" /></td></tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No se encontraron evaluaciones</td></tr>
                ) : (
                  filtered.map((evaluation: Evaluation) => (
                    <tr key={evaluation.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <ClipboardCheck className="h-4 w-4 text-primary" />
                          </div>
                          <span className="font-medium text-sm">{evaluation.title}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">{evaluation.course_name || evaluation.course_id || '—'}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeColors[evaluation.type] || ''}`}>
                          {typeLabels[evaluation.type] || evaluation.type}
                        </span>
                      </td>
                      <td className="p-4 text-sm">{evaluation.questions_count || 0}</td>
                      <td className="p-4 text-sm text-muted-foreground">{evaluation.duration_minutes ? `${evaluation.duration_minutes} min` : '—'}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[evaluation.status] || ''}`}>
                          {statusLabels[evaluation.status] || evaluation.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-1">
                          <Button variant="ghost" size="sm" onClick={() => {
                            setSelected(evaluation);
                            setFormData({
                              title: evaluation.title,
                              course_id: evaluation.course_id || '',
                              type: evaluation.type,
                              questions_count: evaluation.questions_count || 0,
                              duration_minutes: evaluation.duration_minutes || 0,
                              status: evaluation.status,
                            });
                            setEditOpen(true);
                          }}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => { setSelected(evaluation); setDeleteOpen(true); }}>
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
              <DialogTitle>Agregar Evaluación</DialogTitle>
              <DialogDescription>Crea una nueva evaluación para un curso.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Título</Label>
                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Nombre de la evaluación" />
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="quiz">Quiz</SelectItem>
                      <SelectItem value="exam">Examen</SelectItem>
                      <SelectItem value="project">Proyecto</SelectItem>
                      <SelectItem value="practical">Práctico</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Estado</Label>
                  <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Borrador</SelectItem>
                      <SelectItem value="active">Activa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Preguntas</Label>
                  <Input type="number" min="0" value={formData.questions_count} onChange={(e) => setFormData({ ...formData, questions_count: parseInt(e.target.value) || 0 })} />
                </div>
                <div className="space-y-2">
                  <Label>Duración (min)</Label>
                  <Input type="number" min="0" value={formData.duration_minutes} onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) || 0 })} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)} disabled={createMutation.isPending}>Cancelar</Button>
              <Button onClick={() => createMutation.mutate(formData)} disabled={createMutation.isPending || !formData.title.trim()}>
                {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Crear Evaluación
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Editar Evaluación</DialogTitle>
              <DialogDescription>Modifica los campos de la evaluación.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Título</Label>
                <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Nombre de la evaluación" />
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="quiz">Quiz</SelectItem>
                      <SelectItem value="exam">Examen</SelectItem>
                      <SelectItem value="project">Proyecto</SelectItem>
                      <SelectItem value="practical">Práctico</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Estado</Label>
                  <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Borrador</SelectItem>
                      <SelectItem value="active">Activa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Preguntas</Label>
                  <Input type="number" min="0" value={formData.questions_count} onChange={(e) => setFormData({ ...formData, questions_count: parseInt(e.target.value) || 0 })} />
                </div>
                <div className="space-y-2">
                  <Label>Duración (min)</Label>
                  <Input type="number" min="0" value={formData.duration_minutes} onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) || 0 })} />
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
              <AlertDialogTitle>¿Eliminar evaluación?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción no se puede deshacer. Se eliminará permanentemente la evaluación <strong>{selected?.title}</strong>.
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
