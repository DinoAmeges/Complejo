'use client';

import React, { useState } from 'react';
import {
  FolderOpen,
  Plus,
  Edit,
  Trash2,
  BookOpen,
  Loader2,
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

interface Category {
  id: string;
  name: string;
  description?: string;
  courses_count?: number;
  color?: string;
}

interface CategoryFormData {
  name: string;
  description: string;
}

const emptyForm: CategoryFormData = {
  name: '',
  description: '',
};

const colors = [
  'bg-blue-500',
  'bg-cyan-500',
  'bg-orange-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-red-500',
  'bg-yellow-500',
];

export default function CategoriasPage() {
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<Category | null>(null);
  const [formData, setFormData] = useState<CategoryFormData>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState(colors[0]);

  const { data: categories, isLoading } = useQuery({
    queryKey: ['academy-categories'],
    queryFn: async () => {
      try {
        const { data } = await api.get('/products/categories');
        return Array.isArray(data) ? data : data.data || [];
      } catch {
        try {
          const { data } = await api.get('/academy/categories');
          return Array.isArray(data) ? data : data.data || [];
        } catch {
          return [];
        }
      }
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: CategoryFormData) => api.post('/academy/categories', { ...data, color: selectedColor }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-categories'] });
      setCreateOpen(false);
      setFormData(emptyForm);
    },
    onError: (err: any) => setError(getApiError(err)),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CategoryFormData }) =>
      api.put(`/academy/categories/${id}`, { ...data, color: selectedColor }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-categories'] });
      setEditOpen(false);
      setSelected(null);
      setFormData(emptyForm);
    },
    onError: (err: any) => setError(getApiError(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/academy/categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-categories'] });
      setDeleteOpen(false);
      setSelected(null);
    },
    onError: (err: any) => setError(getApiError(err)),
  });

  const list = categories || [];
  const totalCourses = list.reduce((acc: number, c: Category) => acc + (c.courses_count || 0), 0);

  return (
    <AuthGuard allowedRoles={['admin', 'employee']}>
      <DashboardLayout title="Categorías">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Total categorías" value={String(list.length)} icon={FolderOpen} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Cursos asignados" value={String(totalCourses)} icon={BookOpen} color="text-green-500" bgColor="bg-green-500/10" />
              </>
            )}
          </div>

          <div className="flex justify-end">
            <Button onClick={() => { setFormData(emptyForm); setSelectedColor(colors[0]); setCreateOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Categoría
            </Button>
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg text-sm">
              {error}
              <Button variant="ghost" size="sm" className="ml-2" onClick={() => setError(null)}>Cerrar</Button>
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><Skeleton className="h-32 w-full" /></CardContent></Card>
              ))}
            </div>
          ) : list.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FolderOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No se encontraron categorías</p>
              <p className="text-sm mt-1">Crea una nueva categoría para organizar tus cursos</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {list.map((category: Category, idx: number) => (
                <Card key={category.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${category.color || colors[idx % colors.length]}`} />
                        <h3 className="font-semibold text-lg">{category.name}</h3>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Button variant="ghost" size="sm" onClick={() => {
                          setSelected(category);
                          setFormData({ name: category.name, description: category.description || '' });
                          setSelectedColor(category.color || colors[0]);
                          setEditOpen(true);
                        }}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => { setSelected(category); setDeleteOpen(true); }}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">{category.description || 'Sin descripción'}</p>
                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex items-center space-x-2">
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {category.courses_count || 0} cursos
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Agregar Categoría</DialogTitle>
              <DialogDescription>Crea una nueva categoría para organizar cursos.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Nombre</Label>
                <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Nombre de la categoría" />
              </div>
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Descripción de la categoría" />
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex gap-2">
                  {colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedColor(c)}
                      className={`w-8 h-8 rounded-full ${c} ${selectedColor === c ? 'ring-2 ring-offset-2 ring-primary' : ''}`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)} disabled={createMutation.isPending}>Cancelar</Button>
              <Button onClick={() => createMutation.mutate(formData)} disabled={createMutation.isPending || !formData.name.trim()}>
                {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Crear Categoría
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Editar Categoría</DialogTitle>
              <DialogDescription>Modifica los campos de la categoría.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Nombre</Label>
                <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Nombre de la categoría" />
              </div>
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Descripción de la categoría" />
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex gap-2">
                  {colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedColor(c)}
                      className={`w-8 h-8 rounded-full ${c} ${selectedColor === c ? 'ring-2 ring-offset-2 ring-primary' : ''}`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditOpen(false)} disabled={updateMutation.isPending}>Cancelar</Button>
              <Button onClick={() => selected && updateMutation.mutate({ id: selected.id, data: formData })} disabled={updateMutation.isPending || !formData.name.trim()}>
                {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Guardar Cambios
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar categoría?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción no se puede deshacer. Se eliminará permanentemente la categoría <strong>{selected?.name}</strong>.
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
