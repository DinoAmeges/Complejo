'use client';

import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Store, Users, DollarSign, ShoppingCart, Plus, Search, Eye, Edit, MapPin, TrendingUp, Loader2 } from 'lucide-react';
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

interface StoreItem {
  id: string;
  name: string;
  location: string;
  manager: string;
  status: 'Activa' | 'Inactiva' | 'Mantenimiento';
  clients: number;
  revenue: string;
  rating: number;
  since: string;
}

const statusColors: Record<string, string> = {
  Activa: 'bg-green-500/10 text-green-600',
  Inactiva: 'bg-gray-500/10 text-gray-500',
  Mantenimiento: 'bg-yellow-500/10 text-yellow-600',
};

export default function AdminTiendasPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('Todas');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [newStore, setNewStore] = useState({ name: '', location: '', manager: '' });

  const queryClient = useQueryClient();

  const { data: stores = [], isLoading } = useQuery<StoreItem[]>({
    queryKey: ['stores'],
    queryFn: async () => {
      const res = await api.get('/stores');
      return res.data?.data ?? res.data ?? [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (payload: { name: string; location: string; manager: string }) => {
      await api.post('/stores', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      setNewStore({ name: '', location: '', manager: '' });
      setShowAddModal(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    },
  });

  const handleSubmitStore = () => {
    if (!newStore.name.trim() || !newStore.location.trim()) return;
    createMutation.mutate(newStore);
  };

  const filteredStores = useMemo(() => {
    return stores.filter((store) => {
      const matchesSearch =
        store.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        store.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        store.manager?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'Todas' || store.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [stores, searchQuery, filterStatus]);

  const activeCount = stores.filter((s) => s.status === 'Activa').length;
  const totalClients = stores.reduce((sum, s) => sum + (s.clients || 0), 0);
  const totalRevenue = stores.reduce((sum, s) => sum + parseFloat(String(s.revenue || '0').replace(/[$,]/g, '')), 0);

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
    <DashboardLayout title="Gestión de Tiendas">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total tiendas" value={stores.length} icon={Store} color="text-blue-600" bgColor="bg-blue-500/10" change={1} trend="up" />
          <StatCard title="Activas" value={activeCount} icon={Users} color="text-green-600" bgColor="bg-green-500/10" change={0} trend="up" />
          <StatCard title="Total clientes" value={totalClients} icon={ShoppingCart} color="text-violet-600" bgColor="bg-violet-500/10" change={15} trend="up" />
          <StatCard title="Ingresos totales" value={`$${totalRevenue.toLocaleString()}`} icon={DollarSign} color="text-amber-600" bgColor="bg-amber-500/10" change={22} trend="up" />
        </div>

        <div className="bg-card border rounded-xl p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar tienda..."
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
                <option>Mantenimiento</option>
              </select>
            </div>
            <Button size="sm" onClick={() => setShowAddModal(true)}>
              <Plus className="mr-1.5 h-4 w-4" />Agregar tienda
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredStores.map((store) => (
              <div key={store.id} className="bg-card border rounded-xl p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary">
                    <Store className="h-6 w-6 text-white" />
                  </div>
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusColors[store.status]}`}>
                    {store.status}
                  </span>
                </div>
                <h4 className="font-semibold text-lg mb-1">{store.name}</h4>
                <p className="text-sm text-muted-foreground flex items-center gap-1 mb-4">
                  <MapPin className="h-3.5 w-3.5" />
                  {store.location}
                </p>
                <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                  <div>
                    <p className="text-muted-foreground text-xs">Clientes</p>
                    <p className="font-semibold">{store.clients}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Ingresos</p>
                    <p className="font-semibold">{store.revenue}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Gerente</p>
                    <p className="font-medium text-xs">{store.manager}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Rating</p>
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-500 text-xs">★</span>
                      <span className="font-medium text-xs">{store.rating}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1"><Eye className="mr-1 h-3.5 w-3.5" />Ver detalles</Button>
                  <Button variant="outline" size="sm"><Edit className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showSuccess && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg bg-green-500/10 text-green-600 border border-green-200 shadow-lg">
          <TrendingUp className="h-5 w-5" />
          <span className="text-sm font-medium">Tienda creada correctamente</span>
        </div>
      )}

      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agregar nueva tienda</DialogTitle>
            <DialogDescription>Complete los datos para registrar una nueva tienda.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Nombre de la tienda</Label>
              <Input placeholder="Ej: Complejo Alfa Centro" value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Ubicación</Label>
              <Input placeholder="Ej: Av. Principal 123, Lima" value={newStore.location} onChange={(e) => setNewStore({ ...newStore, location: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Gerente</Label>
              <Input placeholder="Ej: Juan Pérez" value={newStore.manager} onChange={(e) => setNewStore({ ...newStore, manager: e.target.value })} />
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancelar</Button>
              <Button onClick={handleSubmitStore} disabled={!newStore.name.trim() || !newStore.location.trim() || createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                Crear tienda
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
    </AuthGuard>
  );
}
