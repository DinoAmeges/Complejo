'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';
import { Package, Plus, Search, Edit, Trash2, DollarSign, ShoppingCart, AlertTriangle, CheckCircle, MoreVertical, Eye } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface StreamingAccount {
  id: string;
  service_id: string;
  service?: { id: string; name: string; [key: string]: unknown };
  email: string;
  profile_name?: string;
  status: string;
  purchase_price?: number;
  selling_price?: number;
  expires_at?: string;
  created_at: string;
}

export default function ProductosPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const { data: accountsRes, isLoading, error } = useQuery({
    queryKey: ['streaming-accounts'],
    queryFn: async () => {
      const { data } = await api.get('/streaming/accounts');
      return data;
    },
  });

  const accounts: StreamingAccount[] = useMemo(
    () => accountsRes?.data ?? accountsRes ?? [],
    [accountsRes]
  );

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/streaming/accounts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['streaming-accounts'] });
    },
  });

  const filteredProducts = useMemo(() => {
    return accounts.filter((a) => {
      const name = a.service?.name ?? '';
      const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === 'all' || name === filterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, filterCategory, accounts]);

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const stats = useMemo(() => ({
    total: accounts.length,
    active: accounts.filter((a) => a.status === 'active' || a.status === 'available').length,
    lowStock: accounts.filter((a) => a.status === 'expiring').length,
    revenue: accounts.reduce((sum, a) => sum + (a.selling_price ?? 0), 0),
  }), [accounts]);

  const uniqueServices = useMemo(() => {
    const names = accounts.map((a) => a.service?.name ?? '').filter(Boolean);
    return [...new Set(names)];
  }, [accounts]);

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Mis Productos">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Total Productos" value={stats.total} icon={Package} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Activos" value={stats.active} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Por Vencer" value={stats.lowStock} icon={AlertTriangle} color="text-orange-500" bgColor="bg-orange-500/10" />
                <StatCard title="Ingresos" value={`$${stats.revenue}`} icon={DollarSign} color="text-purple-500" bgColor="bg-purple-500/10" />
              </>
            )}
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Buscar productos..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
                    <option value="all">Todos los servicios</option>
                    {uniqueServices.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 text-red-600">
              <span className="text-sm font-medium">Error al cargar productos</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-40 w-full" /></CardContent></Card>
              ))
            ) : filteredProducts.map((account) => {
              const statusColor = account.status === 'active' || account.status === 'available'
                ? { label: 'Activo', color: 'text-green-600', bg: 'bg-green-500/10' }
                : account.status === 'expiring'
                  ? { label: 'Por Vencer', color: 'text-orange-600', bg: 'bg-orange-500/10' }
                  : { label: 'Inactivo', color: 'text-red-600', bg: 'bg-red-500/10' };

              return (
                <Card key={account.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Package className="h-5 w-5 text-primary" />
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="h-4 w-4 mr-2" />
                            Ver Detalles
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-500" onClick={() => handleDelete(account.id)}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <h3 className="font-semibold mb-1">{account.service?.name ?? 'Sin servicio'}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{account.email}</p>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-lg font-bold text-primary">${account.selling_price ?? 0}</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColor.bg} ${statusColor.color}`}>
                        {statusColor.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Compra: ${account.purchase_price ?? 0}</span>
                      <span>{account.status}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
