'use client';

import { useState, useEffect, useCallback } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Tv, UserCheck, Clock, Package, Plus, Settings, Power, PowerOff, Eye, Trash2, Edit, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { AuthGuard } from '@/components/auth-guard';
import { useToast } from '@/components/providers/toast-provider';
import api, { getApiError } from '@/lib/api';

interface StreamingServiceData {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo_url?: string;
  base_price: number;
  currency: string;
  duration_days: number;
  max_profiles: number;
  features: string[];
  is_active: boolean;
  sort_order: number;
}

interface StreamingAccountData {
  id: string;
  service_id: string;
  service?: StreamingServiceData;
  plan_id?: string;
  provider_id?: string;
  email: string;
  password_encrypted: string;
  profile_name?: string;
  profile_pin?: string;
  status: string;
  purchase_price?: number;
  selling_price?: number;
  expires_at?: string;
  last_renewed_at?: string;
  notes?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

const serviceColorMap: Record<string, string> = {
  netflix: 'from-red-500 to-red-600',
  disney: 'from-blue-500 to-blue-600',
  hbo: 'from-purple-500 to-purple-600',
  spotify: 'from-green-500 to-green-600',
  amazon: 'from-amber-500 to-orange-500',
  star: 'from-blue-600 to-blue-700',
  apple: 'from-gray-500 to-gray-600',
  youtube: 'from-red-600 to-red-700',
};

const statusLabels: Record<string, string> = {
  available: 'Disponible',
  reserved: 'Reservada',
  active: 'Activa',
  expired: 'Vencida',
  suspended: 'Suspendida',
  maintenance: 'Mantenimiento',
};

const statusColors: Record<string, string> = {
  available: 'bg-green-500/10 text-green-600',
  reserved: 'bg-blue-500/10 text-blue-600',
  active: 'bg-green-500/10 text-green-600',
  expired: 'bg-gray-500/10 text-gray-500',
  suspended: 'bg-red-500/10 text-red-600',
  maintenance: 'bg-amber-500/10 text-amber-600',
};

function getServiceColor(name: string): string {
  const lower = name.toLowerCase();
  for (const [key, color] of Object.entries(serviceColorMap)) {
    if (lower.includes(key)) return color;
  }
  return 'from-blue-500 to-blue-600';
}

interface AccountFormData {
  service_id: string;
  email: string;
  password_encrypted: string;
  profile_name: string;
  profile_pin: string;
  selling_price: string;
  expires_at: string;
  notes: string;
}

const emptyForm: AccountFormData = {
  service_id: '',
  email: '',
  password_encrypted: '',
  profile_name: '',
  profile_pin: '',
  selling_price: '',
  expires_at: '',
  notes: '',
};

export default function AdminStreamingPage() {
  const { addToast } = useToast();

  const [services, setServices] = useState<StreamingServiceData[]>([]);
  const [accounts, setAccounts] = useState<StreamingAccountData[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterService, setFilterService] = useState<string>('Todos');

  const [showFormDialog, setShowFormDialog] = useState(false);
  const [editingAccount, setEditingAccount] = useState<StreamingAccountData | null>(null);
  const [formData, setFormData] = useState<AccountFormData>(emptyForm);
  const [formSubmitting, setFormSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<StreamingAccountData | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [servicesRes, accountsRes] = await Promise.all([
        api.get('/streaming/services'),
        api.get('/streaming/accounts'),
      ]);
      setServices(servicesRes.data?.data ?? servicesRes.data ?? []);
      setAccounts(accountsRes.data?.data ?? accountsRes.data ?? []);
    } catch (error) {
      addToast({ type: 'error', title: 'Error', description: getApiError(error) });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredAccounts = accounts.filter((acc) => {
    const serviceName = acc.service?.name || '';
    const matchesSearch =
      acc.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (acc.profile_name || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesService =
      filterService === 'Todos' || acc.service_id === filterService;
    return matchesSearch && matchesService;
  });

  const activeCount = accounts.filter((a) => a.status === 'active').length;
  const availableCount = accounts.filter((a) => a.status === 'available').length;
  const expiredCount = accounts.filter((a) => a.status === 'expired' || a.status === 'suspended').length;

  const openCreateDialog = () => {
    setEditingAccount(null);
    setFormData({ ...emptyForm, service_id: services[0]?.id || '' });
    setShowFormDialog(true);
  };

  const openEditDialog = (account: StreamingAccountData) => {
    setEditingAccount(account);
    setFormData({
      service_id: account.service_id,
      email: account.email,
      password_encrypted: '',
      profile_name: account.profile_name || '',
      profile_pin: account.profile_pin || '',
      selling_price: account.selling_price?.toString() || '',
      expires_at: account.expires_at ? account.expires_at.split('T')[0] : '',
      notes: account.notes || '',
    });
    setShowFormDialog(true);
  };

  const handleFormSubmit = async () => {
    if (!formData.service_id || !formData.email.trim()) {
      addToast({ type: 'warning', title: 'Campos requeridos', description: 'Servicio y email son obligatorios.' });
      return;
    }

    setFormSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        service_id: formData.service_id,
        email: formData.email.trim(),
        profile_name: formData.profile_name.trim() || null,
        profile_pin: formData.profile_pin.trim() || null,
        selling_price: formData.selling_price ? parseFloat(formData.selling_price) : null,
        expires_at: formData.expires_at || null,
        notes: formData.notes.trim() || null,
      };

      if (editingAccount) {
        if (formData.password_encrypted.trim()) {
          payload.password_encrypted = formData.password_encrypted.trim();
        }
        await api.put(`/streaming/accounts/${editingAccount.id}`, payload);
        addToast({ type: 'success', title: 'Cuenta actualizada', description: 'La cuenta de streaming se actualizó correctamente.' });
      } else {
        if (!formData.password_encrypted.trim()) {
          addToast({ type: 'warning', title: 'Campo requerido', description: 'La contraseña es obligatoria para nuevas cuentas.' });
          setFormSubmitting(false);
          return;
        }
        payload.password_encrypted = formData.password_encrypted.trim();
        await api.post('/streaming/accounts', payload);
        addToast({ type: 'success', title: 'Cuenta creada', description: 'La cuenta de streaming se creó correctamente.' });
      }

      setShowFormDialog(false);
      setFormData(emptyForm);
      setEditingAccount(null);
      await fetchData();
    } catch (error) {
      addToast({ type: 'error', title: 'Error', description: getApiError(error) });
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(deleteTarget.id);
    try {
      await api.delete(`/streaming/accounts/${deleteTarget.id}`);
      addToast({ type: 'success', title: 'Cuenta eliminada', description: 'La cuenta de streaming se eliminó correctamente.' });
      setDeleteTarget(null);
      await fetchData();
    } catch (error) {
      addToast({ type: 'error', title: 'Error', description: getApiError(error) });
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleStatus = async (account: StreamingAccountData) => {
    setActionLoading(account.id);
    try {
      const newStatus = account.status === 'active' ? 'available' : 'active';
      await api.put(`/streaming/accounts/${account.id}`, { status: newStatus });
      addToast({ type: 'success', title: 'Estado actualizado', description: `Cuenta marcada como ${statusLabels[newStatus]}.` });
      await fetchData();
    } catch (error) {
      addToast({ type: 'error', title: 'Error', description: getApiError(error) });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
      <DashboardLayout title="Gestión de Streaming">
        <div className="space-y-6">
          {/* Stats */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-[120px] rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Cuentas totales" value={accounts.length} icon={Tv} color="text-blue-600" bgColor="bg-blue-500/10" change={0} trend="up" />
              <StatCard title="Activas" value={activeCount} icon={UserCheck} color="text-green-600" bgColor="bg-green-500/10" change={0} trend="up" />
              <StatCard title="Disponibles" value={availableCount} icon={Package} color="text-gray-600" bgColor="bg-gray-500/10" change={0} trend="up" />
              <StatCard title="Vencidas / Suspendidas" value={expiredCount} icon={Clock} color="text-amber-600" bgColor="bg-amber-500/10" change={0} trend="down" />
            </div>
          )}

          {/* Filters + Add */}
          <div className="bg-card border rounded-xl p-4">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="flex gap-2 flex-wrap">
                <Input
                  placeholder="Buscar por servicio, email o perfil..."
                  className="h-9 w-72"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select
                  className="h-9 rounded-lg border bg-background px-3 text-sm"
                  value={filterService}
                  onChange={(e) => setFilterService(e.target.value)}
                >
                  <option value="Todos">Todos los servicios</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <Button size="sm" onClick={openCreateDialog}>
                <Plus className="mr-1.5 h-4 w-4" />Agregar cuenta
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-card border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="p-4 font-medium">Servicio</th>
                    <th className="p-4 font-medium">Email</th>
                    <th className="p-4 font-medium">Estado</th>
                    <th className="p-4 font-medium">Vencimiento</th>
                    <th className="p-4 font-medium">Precio</th>
                    <th className="p-4 font-medium text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b last:border-0">
                        <td className="p-4"><Skeleton className="h-9 w-40 rounded-lg" /></td>
                        <td className="p-4"><Skeleton className="h-4 w-32" /></td>
                        <td className="p-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
                        <td className="p-4"><Skeleton className="h-4 w-24" /></td>
                        <td className="p-4"><Skeleton className="h-4 w-16" /></td>
                        <td className="p-4"><Skeleton className="h-8 w-24 ml-auto rounded" /></td>
                      </tr>
                    ))
                  ) : filteredAccounts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-muted-foreground">
                        No se encontraron cuentas de streaming.
                      </td>
                    </tr>
                  ) : (
                    filteredAccounts.map((account) => {
                      const serviceName = account.service?.name || 'Servicio';
                      const serviceColor = getServiceColor(serviceName);
                      const statusLabel = statusLabels[account.status] || account.status;
                      const isActionLoading = actionLoading === account.id;

                      return (
                        <tr key={account.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${serviceColor}`}>
                                <Tv className="h-4 w-4 text-white" />
                              </div>
                              <div>
                                <p className="font-medium">{serviceName}</p>
                                {account.profile_name && (
                                  <p className="text-xs text-muted-foreground">{account.profile_name}</p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-muted-foreground text-xs hidden sm:table-cell">{account.email}</td>
                          <td className="p-4">
                            <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusColors[account.status] || 'bg-gray-500/10 text-gray-500'}`}>
                              {statusLabel}
                            </span>
                          </td>
                          <td className="p-4 text-muted-foreground text-xs hidden md:table-cell">
                            {account.expires_at
                              ? new Date(account.expires_at).toLocaleDateString('es-AR')
                              : '—'}
                          </td>
                          <td className="p-4 font-semibold text-xs">
                            {account.selling_price != null
                              ? `$${account.selling_price}`
                              : account.service?.base_price != null
                                ? `$${account.service.base_price}`
                                : '—'}
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex gap-1 justify-end">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => openEditDialog(account)}
                                disabled={isActionLoading}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleToggleStatus(account)}
                                disabled={isActionLoading}
                              >
                                {isActionLoading ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : account.status === 'active' ? (
                                  <PowerOff className="h-4 w-4 text-red-500" />
                                ) : (
                                  <Power className="h-4 w-4 text-green-500" />
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => setDeleteTarget(account)}
                                disabled={isActionLoading}
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Create / Edit Dialog */}
        <Dialog open={showFormDialog} onOpenChange={setShowFormDialog}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingAccount ? 'Editar cuenta de streaming' : 'Agregar cuenta de streaming'}</DialogTitle>
              <DialogDescription>
                {editingAccount
                  ? 'Modifica los datos de la cuenta.'
                  : 'Complete los datos para crear una nueva cuenta.'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Servicio</Label>
                <select
                  className="flex h-10 w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  value={formData.service_id}
                  onChange={(e) => setFormData({ ...formData, service_id: e.target.value })}
                  disabled={!!editingAccount}
                >
                  <option value="">Seleccionar servicio</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Email de la cuenta</Label>
                <Input
                  type="email"
                  placeholder="cuenta@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>{editingAccount ? 'Nueva contraseña (dejar vacío para mantener)' : 'Contraseña'}</Label>
                <Input
                  type="password"
                  placeholder={editingAccount ? '••••••••' : 'Contraseña de la cuenta'}
                  value={formData.password_encrypted}
                  onChange={(e) => setFormData({ ...formData, password_encrypted: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nombre del perfil</Label>
                  <Input
                    placeholder="Opcional"
                    value={formData.profile_name}
                    onChange={(e) => setFormData({ ...formData, profile_name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>PIN del perfil</Label>
                  <Input
                    placeholder="Opcional"
                    value={formData.profile_pin}
                    onChange={(e) => setFormData({ ...formData, profile_pin: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Precio de venta</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.selling_price}
                    onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Fecha de vencimiento</Label>
                  <Input
                    type="date"
                    value={formData.expires_at}
                    onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notas</Label>
                <Input
                  placeholder="Notas internas (opcional)"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button variant="outline" onClick={() => setShowFormDialog(false)} disabled={formSubmitting}>
                  Cancelar
                </Button>
                <Button onClick={handleFormSubmit} disabled={formSubmitting}>
                  {formSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingAccount ? 'Guardar cambios' : 'Crear cuenta'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Eliminar cuenta</AlertDialogTitle>
              <AlertDialogDescription>
                ¿Estás seguro de que deseas eliminar la cuenta <strong>{deleteTarget?.email}</strong>? Esta acción no se puede deshacer.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={actionLoading === deleteTarget?.id}>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                disabled={actionLoading === deleteTarget?.id}
                className="bg-red-600 text-white hover:bg-red-700"
              >
                {actionLoading === deleteTarget?.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Eliminar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DashboardLayout>
    </AuthGuard>
  );
}
