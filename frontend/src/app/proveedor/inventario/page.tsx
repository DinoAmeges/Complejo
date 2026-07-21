'use client';

import React, { useState, useEffect, useCallback } from 'react';
import api, { getApiError } from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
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
  Package,
  Plus,
  Search,
  CheckCircle,
  AlertTriangle,
  Clock,
  XCircle,
  Edit,
  Trash2,
  MoreVertical,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface StreamingAccount {
  id: string;
  service: string;
  email: string;
  password?: string;
  status: 'active' | 'available' | 'assigned' | 'expiring' | 'expired';
  expiresAt: string;
  buyPrice: number;
  sellPrice: number;
  profileName?: string;
  pin?: string;
  maxProfiles?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface AccountFormData {
  service: string;
  email: string;
  password: string;
  buyPrice: string;
  sellPrice: string;
  expiresAt: string;
  profileName: string;
  pin: string;
  maxProfiles: string;
  notes: string;
}

const emptyForm: AccountFormData = {
  service: 'Netflix Premium',
  email: '',
  password: '',
  buyPrice: '',
  sellPrice: '',
  expiresAt: '',
  profileName: '',
  pin: '',
  maxProfiles: '',
  notes: '',
};

const SERVICES = [
  'Netflix Premium',
  'Netflix Standard',
  'Netflix Basico',
  'Disney+ Familiar',
  'Disney+ Individual',
  'HBO Max',
  'Spotify Premium',
  'Spotify Family',
  'Amazon Prime',
  'YouTube Premium',
  'Apple TV+',
  'Paramount+',
  'Star+',
  'Crunchyroll',
];

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  active: { label: 'Activa', color: 'text-green-600', bg: 'bg-green-500/10', icon: CheckCircle },
  available: { label: 'Disponible', color: 'text-green-600', bg: 'bg-green-500/10', icon: CheckCircle },
  assigned: { label: 'Asignada', color: 'text-blue-600', bg: 'bg-blue-500/10', icon: Clock },
  expiring: { label: 'Por Vencer', color: 'text-orange-600', bg: 'bg-orange-500/10', icon: AlertTriangle },
  expired: { label: 'Vencida', color: 'text-red-600', bg: 'bg-red-500/10', icon: XCircle },
};

export default function InventarioPage() {
  const [accounts, setAccounts] = useState<StreamingAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterService, setFilterService] = useState('all');

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<StreamingAccount | null>(null);
  const [formData, setFormData] = useState<AccountFormData>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/streaming/accounts');
      const data = res.data?.data ?? res.data;
      setAccounts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const filteredAccounts = accounts.filter((acc) => {
    const matchesSearch =
      acc.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
      acc.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (acc.profileName && acc.profileName.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || acc.status === filterStatus;
    const matchesService = filterService === 'all' || acc.service === filterService;
    return matchesSearch && matchesStatus && matchesService;
  });

  const stats = {
    total: accounts.length,
    available: accounts.filter((a) => a.status === 'available' || a.status === 'active').length,
    assigned: accounts.filter((a) => a.status === 'assigned').length,
    alerts: accounts.filter((a) => a.status === 'expiring' || a.status === 'expired').length,
  };

  const openAddDialog = () => {
    setFormData(emptyForm);
    setActionError(null);
    setIsAddDialogOpen(true);
  };

  const openEditDialog = (acc: StreamingAccount) => {
    setSelectedAccount(acc);
    setFormData({
      service: acc.service,
      email: acc.email,
      password: acc.password || '',
      buyPrice: String(acc.buyPrice || ''),
      sellPrice: String(acc.sellPrice || ''),
      expiresAt: acc.expiresAt ? acc.expiresAt.split('T')[0] : '',
      profileName: acc.profileName || '',
      pin: acc.pin || '',
      maxProfiles: String(acc.maxProfiles || ''),
      notes: acc.notes || '',
    });
    setActionError(null);
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (acc: StreamingAccount) => {
    setSelectedAccount(acc);
    setIsDeleteDialogOpen(true);
  };

  const handleCreate = async () => {
    if (!formData.email.trim()) return;
    setSubmitting(true);
    setActionError(null);
    try {
      await api.post('/streaming/accounts', {
        service: formData.service,
        email: formData.email,
        password: formData.password || undefined,
        buyPrice: Number(formData.buyPrice) || 0,
        sellPrice: Number(formData.sellPrice) || 0,
        expiresAt: formData.expiresAt || undefined,
        profileName: formData.profileName || undefined,
        pin: formData.pin || undefined,
        maxProfiles: Number(formData.maxProfiles) || undefined,
        notes: formData.notes || undefined,
      });
      setIsAddDialogOpen(false);
      fetchAccounts();
    } catch (err) {
      setActionError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedAccount) return;
    setSubmitting(true);
    setActionError(null);
    try {
      await api.patch(`/streaming/accounts/${selectedAccount.id}`, {
        service: formData.service,
        email: formData.email,
        password: formData.password || undefined,
        buyPrice: Number(formData.buyPrice) || 0,
        sellPrice: Number(formData.sellPrice) || 0,
        expiresAt: formData.expiresAt || undefined,
        profileName: formData.profileName || undefined,
        pin: formData.pin || undefined,
        maxProfiles: Number(formData.maxProfiles) || undefined,
        notes: formData.notes || undefined,
      });
      setIsEditDialogOpen(false);
      fetchAccounts();
    } catch (err) {
      setActionError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedAccount) return;
    setSubmitting(true);
    setActionError(null);
    try {
      await api.delete(`/streaming/accounts/${selectedAccount.id}`);
      setIsDeleteDialogOpen(false);
      fetchAccounts();
    } catch (err) {
      setActionError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (acc: StreamingAccount) => {
    const nextStatus = acc.status === 'available' || acc.status === 'active' ? 'assigned' : 'available';
    try {
      await api.patch(`/streaming/accounts/${acc.id}`, { status: nextStatus });
      fetchAccounts();
    } catch (err) {
      setActionError(getApiError(err));
    }
  };

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Inventario">
        <div className="space-y-6">
          {actionError && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 text-red-600">
              <XCircle className="h-5 w-5 shrink-0" />
              <span className="text-sm font-medium">{actionError}</span>
              <Button variant="ghost" size="sm" className="ml-auto h-6 w-6 p-0" onClick={() => setActionError(null)}>
                <XCircle className="h-4 w-4" />
              </Button>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 text-red-600">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span className="text-sm font-medium">{error}</span>
              <Button variant="outline" size="sm" className="ml-auto" onClick={fetchAccounts}>
                Reintentar
              </Button>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-lg" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-6 w-12" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <>
                <StatCard title="Total Cuentas" value={stats.total} icon={Package} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Disponibles" value={stats.available} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Asignadas" value={stats.assigned} icon={Clock} color="text-purple-500" bgColor="bg-purple-500/10" />
                <StatCard title="Alertas" value={stats.alerts} icon={AlertTriangle} color="text-orange-500" bgColor="bg-orange-500/10" />
              </>
            )}
          </div>

          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por servicio, email o perfil..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={filterService}
                    onChange={(e) => setFilterService(e.target.value)}
                    className="px-3 py-2 rounded-lg border bg-background text-sm"
                  >
                    <option value="all">Todos los servicios</option>
                    {SERVICES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-2 rounded-lg border bg-background text-sm"
                  >
                    <option value="all">Todos los estados</option>
                    <option value="available">Disponibles</option>
                    <option value="active">Activas</option>
                    <option value="assigned">Asignadas</option>
                    <option value="expiring">Por Vencer</option>
                    <option value="expired">Vencidas</option>
                  </select>
                  <Button variant="outline" size="sm" onClick={fetchAccounts} disabled={loading}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Actualizar
                  </Button>
                  <Button size="sm" onClick={openAddDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Agregar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Inventory Table */}
          <Card>
            <CardHeader>
              <CardTitle>Inventario de Cuentas</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 p-3">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-6 w-24 rounded-full" />
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-8 w-8 rounded" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Servicio</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Email</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Estado</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Vencimiento</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">P. Compra</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">P. Venta</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAccounts.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-muted-foreground">
                            No se encontraron cuentas de streaming.
                          </td>
                        </tr>
                      ) : (
                        filteredAccounts.map((acc) => {
                          const status = statusConfig[acc.status] || statusConfig.available;
                          const StatusIcon = status.icon;
                          return (
                            <tr key={acc.id} className="border-b last:border-0 hover:bg-muted/50">
                              <td className="py-3 px-4 font-medium">{acc.service}</td>
                              <td className="py-3 px-4 text-sm text-muted-foreground">{acc.email}</td>
                              <td className="py-3 px-4">
                                <button
                                  onClick={() => handleToggleStatus(acc)}
                                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity ${status.bg} ${status.color}`}
                                  title="Click para cambiar estado"
                                >
                                  <StatusIcon className="h-3 w-3" />
                                  {status.label}
                                </button>
                              </td>
                              <td className="py-3 px-4 text-sm text-muted-foreground">
                                {acc.expiresAt ? new Date(acc.expiresAt).toLocaleDateString('es-AR') : '-'}
                              </td>
                              <td className="py-3 px-4 text-sm">${acc.buyPrice}</td>
                              <td className="py-3 px-4 font-medium">${acc.sellPrice}</td>
                              <td className="py-3 px-4">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => openEditDialog(acc)}>
                                      <Edit className="h-4 w-4 mr-2" />
                                      Editar
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem className="text-red-500" onClick={() => openDeleteDialog(acc)}>
                                      <Trash2 className="h-4 w-4 mr-2" />
                                      Eliminar
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Add Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Agregar Cuenta al Inventario</DialogTitle>
              <DialogDescription>Ingresa los datos de la cuenta de streaming.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Servicio</Label>
                <select
                  className="w-full px-3 py-2 rounded-lg border bg-background"
                  value={formData.service}
                  onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                >
                  {SERVICES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input placeholder="cuenta@streaming.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Contrasena</Label>
                <Input type="password" placeholder="(opcional)" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Precio Compra ($)</Label>
                  <Input type="number" placeholder="0.00" value={formData.buyPrice} onChange={(e) => setFormData({ ...formData, buyPrice: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Precio Venta ($)</Label>
                  <Input type="number" placeholder="0.00" value={formData.sellPrice} onChange={(e) => setFormData({ ...formData, sellPrice: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Fecha de Vencimiento</Label>
                <Input type="date" value={formData.expiresAt} onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Nombre de Perfil</Label>
                <Input placeholder="(opcional)" value={formData.profileName} onChange={(e) => setFormData({ ...formData, profileName: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>PIN</Label>
                  <Input placeholder="(opcional)" value={formData.pin} onChange={(e) => setFormData({ ...formData, pin: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Max. Perfiles</Label>
                  <Input type="number" placeholder="(opcional)" value={formData.maxProfiles} onChange={(e) => setFormData({ ...formData, maxProfiles: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notas</Label>
                <Input placeholder="(opcional)" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={submitting}>Cancelar</Button>
              <Button onClick={handleCreate} disabled={!formData.email.trim() || submitting}>
                {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                Agregar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar Cuenta</DialogTitle>
              <DialogDescription>Modifica los datos de la cuenta de streaming.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Servicio</Label>
                <select
                  className="w-full px-3 py-2 rounded-lg border bg-background"
                  value={formData.service}
                  onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                >
                  {SERVICES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input placeholder="cuenta@streaming.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Contrasena</Label>
                <Input type="password" placeholder="(dejar vacio para mantener)" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Precio Compra ($)</Label>
                  <Input type="number" placeholder="0.00" value={formData.buyPrice} onChange={(e) => setFormData({ ...formData, buyPrice: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Precio Venta ($)</Label>
                  <Input type="number" placeholder="0.00" value={formData.sellPrice} onChange={(e) => setFormData({ ...formData, sellPrice: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Fecha de Vencimiento</Label>
                <Input type="date" value={formData.expiresAt} onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Nombre de Perfil</Label>
                <Input placeholder="(opcional)" value={formData.profileName} onChange={(e) => setFormData({ ...formData, profileName: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>PIN</Label>
                  <Input placeholder="(opcional)" value={formData.pin} onChange={(e) => setFormData({ ...formData, pin: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Max. Perfiles</Label>
                  <Input type="number" placeholder="(opcional)" value={formData.maxProfiles} onChange={(e) => setFormData({ ...formData, maxProfiles: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notas</Label>
                <Input placeholder="(opcional)" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={submitting}>Cancelar</Button>
              <Button onClick={handleUpdate} disabled={!formData.email.trim() || submitting}>
                {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                Guardar Cambios
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Eliminar Cuenta</AlertDialogTitle>
              <AlertDialogDescription>
                Estas seguro que deseas eliminar la cuenta <strong>{selectedAccount?.email}</strong>? Esta accion no se puede deshacer.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={submitting}>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                disabled={submitting}
                className="bg-red-600 hover:bg-red-700"
              >
                {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                Eliminar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DashboardLayout>
    </AuthGuard>
  );
}
