'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Megaphone, Plus, Search, Edit, Trash2, CheckCircle, Clock, XCircle, TrendingUp, Percent, MoreVertical, Tag, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface Promotion {
  id: string;
  name: string;
  description: string;
  type: 'percentage' | 'fixed';
  value: number;
  minPurchase: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  usedCount: number;
  status: 'active' | 'scheduled' | 'expired';
}

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  active: { label: 'Activa', color: 'text-green-600', bg: 'bg-green-500/10', icon: CheckCircle },
  scheduled: { label: 'Programada', color: 'text-blue-600', bg: 'bg-blue-500/10', icon: Clock },
  expired: { label: 'Expirada', color: 'text-red-600', bg: 'bg-red-500/10', icon: XCircle },
};

export default function PromocionesPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newPromo, setNewPromo] = useState({ name: '', description: '', type: 'percentage' as 'percentage' | 'fixed', value: '', minPurchase: '', startDate: '', endDate: '', usageLimit: '' });

  const { data: promosRes, isLoading } = useQuery({
    queryKey: ['promotions'],
    queryFn: async () => {
      const { data } = await api.get('/promotions');
      return data;
    },
  });

  const promotions: Promotion[] = useMemo(
    () => promosRes?.data ?? promosRes ?? [],
    [promosRes]
  );

  const createMutation = useMutation({
    mutationFn: async (promo: Omit<Promotion, 'id' | 'usedCount' | 'status'>) => {
      const { data } = await api.post('/promotions', promo);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
      setIsAddDialogOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/promotions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
    },
  });

  const filteredPromotions = useMemo(() => {
    return promotions.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, filterStatus, promotions]);

  const handleAddPromo = () => {
    if (!newPromo.name.trim()) return;
    createMutation.mutate({
      name: newPromo.name,
      description: newPromo.description,
      type: newPromo.type,
      value: Number(newPromo.value) || 0,
      minPurchase: Number(newPromo.minPurchase) || 0,
      startDate: newPromo.startDate || new Date().toISOString().split('T')[0],
      endDate: newPromo.endDate || new Date().toISOString().split('T')[0],
      usageLimit: Number(newPromo.usageLimit) || 100,
    });
    setNewPromo({ name: '', description: '', type: 'percentage', value: '', minPurchase: '', startDate: '', endDate: '', usageLimit: '' });
  };

  const stats = useMemo(() => ({
    total: promotions.length,
    active: promotions.filter((p) => p.status === 'active').length,
    totalUsage: promotions.reduce((sum, p) => sum + (p.usedCount ?? 0), 0),
    avgConversion: '12.5%',
  }), [promotions]);

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Promociones">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Total Promociones" value={stats.total} icon={Megaphone} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Activas" value={stats.active} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Usos Totales" value={stats.totalUsage} icon={TrendingUp} color="text-purple-500" bgColor="bg-purple-500/10" />
                <StatCard title="Conversión Promedio" value={stats.avgConversion} icon={Percent} color="text-orange-500" bgColor="bg-orange-500/10" />
              </>
            )}
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Buscar promociones..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
                    <option value="all">Todos los estados</option>
                    <option value="active">Activas</option>
                    <option value="scheduled">Programadas</option>
                    <option value="expired">Expiradas</option>
                  </select>
                  <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                    <DialogTrigger asChild>
                      <Button><Plus className="h-4 w-4 mr-2" />Nueva Promoción</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Crear Nueva Promoción</DialogTitle>
                        <DialogDescription>Configura los detalles de tu promoción.</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label>Nombre *</Label>
                          <Input placeholder="Ej: Descuento Verano" value={newPromo.name} onChange={(e) => setNewPromo({ ...newPromo, name: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Descripción</Label>
                          <Input placeholder="Describe la promoción" value={newPromo.description} onChange={(e) => setNewPromo({ ...newPromo, description: e.target.value })} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Tipo</Label>
                            <select className="w-full px-3 py-2 rounded-lg border bg-background" value={newPromo.type} onChange={(e) => setNewPromo({ ...newPromo, type: e.target.value as 'percentage' | 'fixed' })}>
                              <option value="percentage">Porcentaje (%)</option>
                              <option value="fixed">Monto Fijo ($)</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <Label>Valor *</Label>
                            <Input type="number" placeholder="0" value={newPromo.value} onChange={(e) => setNewPromo({ ...newPromo, value: e.target.value })} />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Fecha Inicio</Label>
                            <Input type="date" value={newPromo.startDate} onChange={(e) => setNewPromo({ ...newPromo, startDate: e.target.value })} />
                          </div>
                          <div className="space-y-2">
                            <Label>Fecha Fin</Label>
                            <Input type="date" value={newPromo.endDate} onChange={(e) => setNewPromo({ ...newPromo, endDate: e.target.value })} />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Compra Mínima ($)</Label>
                            <Input type="number" placeholder="0" value={newPromo.minPurchase} onChange={(e) => setNewPromo({ ...newPromo, minPurchase: e.target.value })} />
                          </div>
                          <div className="space-y-2">
                            <Label>Límite de Usos</Label>
                            <Input type="number" placeholder="100" value={newPromo.usageLimit} onChange={(e) => setNewPromo({ ...newPromo, usageLimit: e.target.value })} />
                          </div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancelar</Button>
                        <Button onClick={handleAddPromo} disabled={!newPromo.name.trim() || createMutation.isPending}>
                          {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                          Crear Promoción
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardContent>
          </Card>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}><CardContent className="p-5"><Skeleton className="h-40 w-full" /></CardContent></Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPromotions.map((promo) => {
                const status = statusConfig[promo.status] ?? statusConfig.active;
                const StatusIcon = status.icon;
                const usagePercent = promo.usageLimit > 0 ? ((promo.usedCount ?? 0) / promo.usageLimit) * 100 : 0;
                return (
                  <Card key={promo.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Tag className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{promo.name}</h3>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
                              <StatusIcon className="h-3 w-3" />
                              {status.label}
                            </span>
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0"><MoreVertical className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem><Edit className="h-4 w-4 mr-2" />Editar</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-500" onClick={() => deleteMutation.mutate(promo.id)}>
                              <Trash2 className="h-4 w-4 mr-2" />Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{promo.description}</p>
                      <div className="flex items-center gap-4 mb-3">
                        <div className="flex items-center gap-1">
                          <Percent className="h-4 w-4 text-muted-foreground" />
                          <span className="text-lg font-bold text-primary">
                            {promo.type === 'percentage' ? `${promo.value}%` : `$${promo.value}`}
                          </span>
                        </div>
                        {promo.minPurchase > 0 && <span className="text-xs text-muted-foreground">Mín. ${promo.minPurchase}</span>}
                      </div>
                      <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                        <span>Usos: {promo.usedCount ?? 0}/{promo.usageLimit}</span>
                        <span>{usagePercent.toFixed(0)}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full mb-3">
                        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${usagePercent}%` }} />
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{promo.startDate} - {promo.endDate}</span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
              {filteredPromotions.length === 0 && (
                <div className="col-span-full text-center text-muted-foreground py-12">No hay promociones.</div>
              )}
            </div>
          )}
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
