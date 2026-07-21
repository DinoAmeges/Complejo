'use client';

import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Users, Truck, Building2, Globe, Plus, Search, Eye, Edit, Trash2, CheckCircle, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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

interface Provider {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: 'Interno' | 'Externo';
  category: 'Streaming' | 'Hosting' | 'Pagos' | 'Cursos';
  status: 'Activo' | 'Inactivo' | 'Pendiente';
  since: string;
  rating: number;
}

const ITEMS_PER_PAGE = 6;

const typeColors: Record<string, string> = {
  Interno: 'bg-blue-500/10 text-blue-600',
  Externo: 'bg-amber-500/10 text-amber-600',
};

const statusColors: Record<string, string> = {
  Activo: 'bg-green-500/10 text-green-600',
  Inactivo: 'bg-gray-500/10 text-gray-500',
  Pendiente: 'bg-yellow-500/10 text-yellow-600',
};

const categoryIcons: Record<string, string> = {
  Streaming: 'from-red-500 to-purple-600',
  Hosting: 'from-blue-500 to-cyan-500',
  Pagos: 'from-green-500 to-emerald-500',
  Cursos: 'from-orange-500 to-yellow-500',
};

export default function AdminProveedoresPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('Todos');
  const [filterCategory, setFilterCategory] = useState<string>('Todas');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [newProvider, setNewProvider] = useState({ name: '', email: '', phone: '', type: 'Externo' as Provider['type'], category: 'Streaming' as Provider['category'] });

  const queryClient = useQueryClient();

  const { data: providers = [], isLoading } = useQuery<Provider[]>({
    queryKey: ['providers'],
    queryFn: async () => {
      const res = await api.get('/users');
      const users = res.data?.data ?? res.data ?? [];
      return users.filter((u: any) => u.role === 'provider');
    },
  });

  const createMutation = useMutation({
    mutationFn: async (payload: { name: string; email: string; phone: string; type: string; category: string; role: string }) => {
      await api.post('/users', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['providers'] });
      setNewProvider({ name: '', email: '', phone: '', type: 'Externo', category: 'Streaming' });
      setShowAddModal(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['providers'] });
    },
  });

  const handleSubmitProvider = () => {
    if (!newProvider.name.trim() || !newProvider.email.trim()) return;
    createMutation.mutate({ ...newProvider, role: 'provider' });
  };

  const filteredProviders = useMemo(() => {
    return providers.filter((provider) => {
      const matchesSearch =
        provider.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        provider.email?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'Todos' || provider.type === filterType;
      const matchesCategory = filterCategory === 'Todas' || provider.category === filterCategory;
      return matchesSearch && matchesType && matchesCategory;
    });
  }, [providers, searchQuery, filterType, filterCategory]);

  const totalPages = Math.ceil(filteredProviders.length / ITEMS_PER_PAGE);
  const paginatedProviders = filteredProviders.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const activeCount = providers.filter((p) => p.status === 'Activo').length;
  const internalCount = providers.filter((p) => p.type === 'Interno').length;
  const externalCount = providers.filter((p) => p.type === 'Externo').length;

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
    <DashboardLayout title="Gestión de Proveedores">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total proveedores" value={providers.length} icon={Truck} color="text-blue-600" bgColor="bg-blue-500/10" change={3} trend="up" />
          <StatCard title="Activos" value={activeCount} icon={Users} color="text-green-600" bgColor="bg-green-500/10" change={2} trend="up" />
          <StatCard title="Internos" value={internalCount} icon={Building2} color="text-violet-600" bgColor="bg-violet-500/10" change={1} trend="up" />
          <StatCard title="Externos" value={externalCount} icon={Globe} color="text-amber-600" bgColor="bg-amber-500/10" change={0} trend="up" />
        </div>

        <div className="bg-card border rounded-xl p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar proveedor..."
                  className="pl-9 h-9 w-56"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
              <select
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                value={filterType}
                onChange={(e) => {
                  setFilterType(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option>Todos</option>
                <option>Interno</option>
                <option>Externo</option>
              </select>
              <select
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                value={filterCategory}
                onChange={(e) => {
                  setFilterCategory(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option>Todas</option>
                <option>Streaming</option>
                <option>Hosting</option>
                <option>Pagos</option>
                <option>Cursos</option>
              </select>
            </div>
            <Button size="sm" onClick={() => setShowAddModal(true)}>
              <Plus className="mr-1.5 h-4 w-4" />Agregar proveedor
            </Button>
          </div>
        </div>

        <div className="bg-card border rounded-xl overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center p-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="p-4 font-medium">Proveedor</th>
                      <th className="p-4 font-medium">Categoría</th>
                      <th className="p-4 font-medium">Tipo</th>
                      <th className="p-4 font-medium">Estado</th>
                      <th className="p-4 font-medium hidden md:table-cell">Desde</th>
                      <th className="p-4 font-medium hidden lg:table-cell">Rating</th>
                      <th className="p-4 font-medium text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedProviders.map((provider) => (
                      <tr key={provider.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${categoryIcons[provider.category] || 'from-gray-500 to-gray-600'}`}>
                              <Truck className="h-4 w-4 text-white" />
                            </div>
                            <div>
                              <p className="font-medium">{provider.name}</p>
                              <p className="text-xs text-muted-foreground">{provider.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-xs">{provider.category}</td>
                        <td className="p-4">
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${typeColors[provider.type]}`}>
                            {provider.type}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusColors[provider.status]}`}>
                            {provider.status}
                          </span>
                        </td>
                        <td className="p-4 text-muted-foreground text-xs hidden md:table-cell">{provider.since}</td>
                        <td className="p-4 hidden lg:table-cell">
                          {provider.rating > 0 ? (
                            <div className="flex items-center gap-1">
                              <span className="text-yellow-500">★</span>
                              <span className="text-xs font-medium">{provider.rating}</span>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">Sin rating</span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex gap-1 justify-end">
                            <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><Edit className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => deleteMutation.mutate(provider.id)}><Trash2 className="h-4 w-4" /></Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {paginatedProviders.length === 0 && (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-muted-foreground">No se encontraron proveedores</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="p-4 border-t flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Mostrando {(currentPage - 1) * ITEMS_PER_PAGE + 1}-
                  {Math.min(currentPage * ITEMS_PER_PAGE, filteredProviders.length)} de {filteredProviders.length}
                </span>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" className="h-8 w-8" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="icon" className="h-8 w-8" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {showSuccess && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg bg-green-500/10 text-green-600 border border-green-200 shadow-lg">
          <CheckCircle className="h-5 w-5" />
          <span className="text-sm font-medium">Proveedor agregado correctamente</span>
        </div>
      )}

      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agregar nuevo proveedor</DialogTitle>
            <DialogDescription>Complete los datos para registrar un nuevo proveedor.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Nombre</Label>
              <Input placeholder="Ej: TechStream Corp" value={newProvider.name} onChange={(e) => setNewProvider({ ...newProvider, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" placeholder="Ej: contacto@empresa.com" value={newProvider.email} onChange={(e) => setNewProvider({ ...newProvider, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Teléfono</Label>
              <Input placeholder="Ej: +54 11 1234-5678" value={newProvider.phone} onChange={(e) => setNewProvider({ ...newProvider, phone: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tipo</Label>
                <select className="flex h-10 w-full rounded-lg border bg-background px-3 py-2 text-sm" value={newProvider.type} onChange={(e) => setNewProvider({ ...newProvider, type: e.target.value as Provider['type'] })}>
                  <option>Interno</option>
                  <option>Externo</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Categoría</Label>
                <select className="flex h-10 w-full rounded-lg border bg-background px-3 py-2 text-sm" value={newProvider.category} onChange={(e) => setNewProvider({ ...newProvider, category: e.target.value as Provider['category'] })}>
                  <option>Streaming</option>
                  <option>Hosting</option>
                  <option>Pagos</option>
                  <option>Cursos</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancelar</Button>
              <Button onClick={handleSubmitProvider} disabled={!newProvider.name.trim() || !newProvider.email.trim() || createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                Crear proveedor
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
    </AuthGuard>
  );
}
