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
import { Ticket, Plus, Search, Copy, Edit, Trash2, CheckCircle, Clock, XCircle, DollarSign, TrendingUp, MoreVertical, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minPurchase: number;
  maxUses: number;
  usedCount: number;
  validFrom: string;
  validUntil: string;
  status: 'active' | 'expired' | 'disabled';
}

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  active: { label: 'Activo', color: 'text-green-600', bg: 'bg-green-500/10', icon: CheckCircle },
  expired: { label: 'Expirado', color: 'text-red-600', bg: 'bg-red-500/10', icon: XCircle },
  disabled: { label: 'Deshabilitado', color: 'text-gray-600', bg: 'bg-gray-500/10', icon: Clock },
};

export default function CuponesPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newCoupon, setNewCoupon] = useState({ code: '', description: '', discountType: 'percentage' as 'percentage' | 'fixed', discountValue: '', minPurchase: '', maxUses: '', validFrom: '', validUntil: '' });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { data: couponsRes, isLoading } = useQuery({
    queryKey: ['promotions-coupons'],
    queryFn: async () => {
      const { data } = await api.get('/promotions/coupons');
      return data;
    },
  });

  const coupons: Coupon[] = useMemo(
    () => couponsRes?.data ?? couponsRes ?? [],
    [couponsRes]
  );

  const createMutation = useMutation({
    mutationFn: async (coupon: Omit<Coupon, 'id' | 'usedCount' | 'status'>) => {
      const { data } = await api.post('/promotions/coupons', coupon);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promotions-coupons'] });
      setIsAddDialogOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/promotions/coupons/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promotions-coupons'] });
    },
  });

  const filteredCoupons = useMemo(() => {
    return coupons.filter((c) => {
      const matchesSearch = c.code.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, filterStatus, coupons]);

  const handleAddCoupon = () => {
    if (!newCoupon.code.trim()) return;
    createMutation.mutate({
      code: newCoupon.code.toUpperCase(),
      description: newCoupon.description,
      discountType: newCoupon.discountType,
      discountValue: Number(newCoupon.discountValue) || 0,
      minPurchase: Number(newCoupon.minPurchase) || 0,
      maxUses: Number(newCoupon.maxUses) || 100,
      validFrom: newCoupon.validFrom || new Date().toISOString().split('T')[0],
      validUntil: newCoupon.validUntil || new Date().toISOString().split('T')[0],
    });
    setNewCoupon({ code: '', description: '', discountType: 'percentage', discountValue: '', minPurchase: '', maxUses: '', validFrom: '', validUntil: '' });
  };

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const stats = useMemo(() => ({
    total: coupons.length,
    active: coupons.filter((c) => c.status === 'active').length,
    totalUses: coupons.reduce((sum, c) => sum + (c.usedCount ?? 0), 0),
    totalSavings: coupons.reduce((sum, c) => sum + (c.discountType === 'fixed' ? c.discountValue * (c.usedCount ?? 0) : c.discountValue * (c.usedCount ?? 0) * 0.1), 0),
  }), [coupons]);

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Cupones">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Total Cupones" value={stats.total} icon={Ticket} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Activos" value={stats.active} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Usos Totales" value={stats.totalUses} icon={TrendingUp} color="text-purple-500" bgColor="bg-purple-500/10" />
                <StatCard title="Ahorro Total" value={`$${stats.totalSavings.toFixed(0)}`} icon={DollarSign} color="text-orange-500" bgColor="bg-orange-500/10" />
              </>
            )}
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Buscar por código..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
                    <option value="all">Todos los estados</option>
                    <option value="active">Activos</option>
                    <option value="expired">Expirados</option>
                    <option value="disabled">Deshabilitados</option>
                  </select>
                  <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                    <DialogTrigger asChild>
                      <Button><Plus className="h-4 w-4 mr-2" />Nuevo Cupón</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Crear Nuevo Cupón</DialogTitle>
                        <DialogDescription>Configura un cupón de descuento.</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label>Código del Cupón *</Label>
                          <Input placeholder="Ej: DESCUENTO10" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} className="uppercase" />
                        </div>
                        <div className="space-y-2">
                          <Label>Descripción</Label>
                          <Input placeholder="Describe el cupón" value={newCoupon.description} onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Tipo</Label>
                            <select className="w-full px-3 py-2 rounded-lg border bg-background" value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value as 'percentage' | 'fixed' })}>
                              <option value="percentage">Porcentaje (%)</option>
                              <option value="fixed">Monto Fijo ($)</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <Label>Valor *</Label>
                            <Input type="number" placeholder="0" value={newCoupon.discountValue} onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })} />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Compra Mínima ($)</Label>
                            <Input type="number" placeholder="0" value={newCoupon.minPurchase} onChange={(e) => setNewCoupon({ ...newCoupon, minPurchase: e.target.value })} />
                          </div>
                          <div className="space-y-2">
                            <Label>Límite de Usos</Label>
                            <Input type="number" placeholder="100" value={newCoupon.maxUses} onChange={(e) => setNewCoupon({ ...newCoupon, maxUses: e.target.value })} />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Válido Desde</Label>
                            <Input type="date" value={newCoupon.validFrom} onChange={(e) => setNewCoupon({ ...newCoupon, validFrom: e.target.value })} />
                          </div>
                          <div className="space-y-2">
                            <Label>Válido Hasta</Label>
                            <Input type="date" value={newCoupon.validUntil} onChange={(e) => setNewCoupon({ ...newCoupon, validUntil: e.target.value })} />
                          </div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancelar</Button>
                        <Button onClick={handleAddCoupon} disabled={!newCoupon.code.trim() || createMutation.isPending}>
                          {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                          Crear Cupón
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
              {filteredCoupons.map((coupon) => {
                const status = statusConfig[coupon.status] ?? statusConfig.active;
                const StatusIcon = status.icon;
                const usagePercent = coupon.maxUses > 0 ? ((coupon.usedCount ?? 0) / coupon.maxUses) * 100 : 0;
                return (
                  <Card key={coupon.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Ticket className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">{coupon.code}</h3>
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
                            <DropdownMenuItem onClick={() => handleCopyCode(coupon.code, coupon.id)}>
                              {copiedId === coupon.id ? <CheckCircle className="h-4 w-4 mr-2 text-green-500" /> : <Copy className="h-4 w-4 mr-2" />}
                              {copiedId === coupon.id ? 'Copiado' : 'Copiar Código'}
                            </DropdownMenuItem>
                            <DropdownMenuItem><Edit className="h-4 w-4 mr-2" />Editar</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-500" onClick={() => deleteMutation.mutate(coupon.id)}>
                              <Trash2 className="h-4 w-4 mr-2" />Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{coupon.description}</p>
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-2xl font-bold text-primary">
                          {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `$${coupon.discountValue}`}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {coupon.minPurchase > 0 ? `Mín. $${coupon.minPurchase}` : 'Sin mínimo'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                        <span>Usos: {coupon.usedCount ?? 0}/{coupon.maxUses}</span>
                        <span>{usagePercent.toFixed(0)}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full mb-3">
                        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${usagePercent}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground">{coupon.validFrom} - {coupon.validUntil}</p>
                    </CardContent>
                  </Card>
                );
              })}
              {filteredCoupons.length === 0 && (
                <div className="col-span-full text-center text-muted-foreground py-12">No hay cupones.</div>
              )}
            </div>
          )}
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
