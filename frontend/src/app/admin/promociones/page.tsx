'use client';

import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Tag, Percent, Gift, Users, Plus, Search, Eye, Edit, Trash2, CheckCircle, Copy, TrendingUp, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthGuard } from '@/components/auth-guard';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import api from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Promotion {
  id: string;
  name: string;
  code: string;
  type: 'Porcentaje' | 'Monto fijo' | 'Envío gratis' | '2x1';
  discount: string;
  minPurchase: number;
  uses: number;
  maxUses: number;
  startDate: string;
  endDate: string;
  status: 'Activa' | 'Inactiva' | 'Programada';
  products: string[];
}

const statusColors: Record<string, string> = {
  Activa: 'bg-green-500/10 text-green-600',
  Inactiva: 'bg-gray-500/10 text-gray-500',
  Programada: 'bg-blue-500/10 text-blue-600',
};

const typeColors: Record<string, string> = {
  'Porcentaje': 'bg-violet-500/10 text-violet-600',
  'Monto fijo': 'bg-blue-500/10 text-blue-600',
  'Envío gratis': 'bg-green-500/10 text-green-600',
  '2x1': 'bg-amber-500/10 text-amber-600',
};

export default function AdminPromocionesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('Todas');
  const [filterType, setFilterType] = useState<string>('Todos');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [newPromo, setNewPromo] = useState({ name: '', code: '', type: 'Porcentaje' as Promotion['type'], discount: '', minPurchase: '0', maxUses: '100', startDate: '', endDate: '' });

  const queryClient = useQueryClient();

  const { data: promotions = [], isLoading } = useQuery<Promotion[]>({
    queryKey: ['promotions'],
    queryFn: async () => {
      const res = await api.get('/promotions');
      return res.data?.data ?? res.data ?? [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (payload: Omit<Promotion, 'id' | 'uses'>) => {
      await api.post('/promotions', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promotions'] });
      setNewPromo({ name: '', code: '', type: 'Porcentaje', discount: '', minPurchase: '0', maxUses: '100', startDate: '', endDate: '' });
      setShowAddModal(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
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

  const handleSubmitPromo = () => {
    if (!newPromo.name.trim() || !newPromo.code.trim()) return;
    createMutation.mutate({
      name: newPromo.name,
      code: newPromo.code,
      type: newPromo.type,
      discount: newPromo.discount,
      minPurchase: parseInt(newPromo.minPurchase),
      maxUses: parseInt(newPromo.maxUses),
      startDate: newPromo.startDate,
      endDate: newPromo.endDate,
      status: 'Activa',
      products: ['Todos'],
    });
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const filteredPromotions = useMemo(() => {
    return promotions.filter((promo) => {
      const matchesSearch =
        promo.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        promo.code?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'Todas' || promo.status === filterStatus;
      const matchesType = filterType === 'Todos' || promo.type === filterType;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [promotions, searchQuery, filterStatus, filterType]);

  const activeCount = promotions.filter((p) => p.status === 'Activa').length;
  const totalUses = promotions.reduce((sum, p) => sum + (p.uses || 0), 0);
  const totalDiscount = activeCount;

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
    <DashboardLayout title="Promociones y Cupones">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total promociones" value={promotions.length} icon={Tag} color="text-blue-600" bgColor="bg-blue-500/10" change={2} trend="up" />
          <StatCard title="Activas" value={activeCount} icon={Percent} color="text-green-600" bgColor="bg-green-500/10" change={1} trend="up" />
          <StatCard title="Usos totales" value={totalUses} icon={Gift} color="text-violet-600" bgColor="bg-violet-500/10" change={45} trend="up" />
          <StatCard title="Descuentos activos" value={totalDiscount} icon={Users} color="text-amber-600" bgColor="bg-amber-500/10" change={3} trend="up" />
        </div>

        <div className="bg-card border rounded-xl p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar promoción..."
                  className="pl-9 h-9 w-56"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option>Todas</option>
                <option>Activa</option>
                <option>Inactiva</option>
                <option>Programada</option>
              </select>
              <select
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option>Todos</option>
                <option>Porcentaje</option>
                <option>Monto fijo</option>
                <option>Envío gratis</option>
                <option>2x1</option>
              </select>
            </div>
            <Button size="sm" onClick={() => setShowAddModal(true)}>
              <Plus className="mr-1.5 h-4 w-4" />Crear promoción
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredPromotions.map((promo) => (
              <div key={promo.id} className="bg-card border rounded-xl p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${typeColors[promo.type]}`}>
                    {promo.type}
                  </span>
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusColors[promo.status]}`}>
                    {promo.status}
                  </span>
                </div>
                <h4 className="font-semibold text-lg mb-1">{promo.name}</h4>
                <div className="flex items-center gap-2 mb-4">
                  <code className="px-2 py-1 bg-muted rounded text-sm font-mono">{promo.code}</code>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleCopyCode(promo.code)}>
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  {copiedCode === promo.code && (
                    <span className="text-xs text-green-600">Copiado!</span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                  <div>
                    <p className="text-muted-foreground text-xs">Descuento</p>
                    <p className="font-bold text-lg text-primary">{promo.discount}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Compra mínima</p>
                    <p className="font-semibold">${promo.minPurchase}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Usos</p>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{promo.uses || 0}/{promo.maxUses}</p>
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${promo.maxUses ? ((promo.uses || 0) / promo.maxUses) * 100 : 0}%` }} />
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Vigencia</p>
                    <p className="text-xs font-medium">{promo.startDate} al {promo.endDate}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1"><Eye className="mr-1 h-3.5 w-3.5" />Ver</Button>
                  <Button variant="outline" size="sm"><Edit className="h-3.5 w-3.5" /></Button>
                  <Button variant="ghost" size="sm" className="text-red-500" onClick={() => deleteMutation.mutate(promo.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showSuccess && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg bg-green-500/10 text-green-600 border border-green-200 shadow-lg">
          <CheckCircle className="h-5 w-5" />
          <span className="text-sm font-medium">Promoción creada correctamente</span>
        </div>
      )}

      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Crear nueva promoción</DialogTitle>
            <DialogDescription>Configure los datos de la nueva promoción o cupón.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nombre</Label>
                <Input placeholder="Ej: Verano 2026" value={newPromo.name} onChange={(e) => setNewPromo({ ...newPromo, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Código</Label>
                <Input placeholder="Ej: VERANO2026" value={newPromo.code} onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })} className="font-mono" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tipo</Label>
                <select className="flex h-10 w-full rounded-lg border bg-background px-3 py-2 text-sm" value={newPromo.type} onChange={(e) => setNewPromo({ ...newPromo, type: e.target.value as Promotion['type'] })}>
                  <option>Porcentaje</option>
                  <option>Monto fijo</option>
                  <option>Envío gratis</option>
                  <option>2x1</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Descuento</Label>
                <Input placeholder="Ej: 20% o $10" value={newPromo.discount} onChange={(e) => setNewPromo({ ...newPromo, discount: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Compra mínima ($)</Label>
                <Input type="number" value={newPromo.minPurchase} onChange={(e) => setNewPromo({ ...newPromo, minPurchase: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Usos máximos</Label>
                <Input type="number" value={newPromo.maxUses} onChange={(e) => setNewPromo({ ...newPromo, maxUses: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Fecha inicio</Label>
                <Input type="date" value={newPromo.startDate} onChange={(e) => setNewPromo({ ...newPromo, startDate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Fecha fin</Label>
                <Input type="date" value={newPromo.endDate} onChange={(e) => setNewPromo({ ...newPromo, endDate: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancelar</Button>
              <Button onClick={handleSubmitPromo} disabled={!newPromo.name.trim() || !newPromo.code.trim() || createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                Crear promoción
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
    </AuthGuard>
  );
}
