'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, CheckCircle, Clock, AlertTriangle, Download, Search } from 'lucide-react';

interface StreamingAccount {
  id: string;
  service?: { id: string; name: string; [key: string]: unknown };
  email: string;
  status: string;
  expires_at?: string;
  purchase_price?: number;
  selling_price?: number;
  created_at: string;
}

export default function StockPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterService, setFilterService] = useState('all');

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

  const filteredAccounts = useMemo(() => {
    return accounts.filter((account) => {
      const name = account.service?.name ?? '';
      const matchesSearch =
        name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        account.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || account.status === filterStatus;
      const matchesService = filterService === 'all' || name === filterService;
      return matchesSearch && matchesStatus && matchesService;
    });
  }, [searchTerm, filterStatus, filterService, accounts]);

  const stats = useMemo(() => ({
    total: accounts.length,
    available: accounts.filter((a) => a.status === 'available' || a.status === 'active').length,
    assigned: accounts.filter((a) => a.status === 'assigned').length,
    expiring: accounts.filter((a) => a.status === 'expiring' || a.status === 'expired').length,
  }), [accounts]);

  const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
    available: { label: 'Disponible', color: 'text-green-600', bg: 'bg-green-500/10' },
    active: { label: 'Activa', color: 'text-green-600', bg: 'bg-green-500/10' },
    assigned: { label: 'Asignada', color: 'text-blue-600', bg: 'bg-blue-500/10' },
    expiring: { label: 'Por Vencer', color: 'text-orange-600', bg: 'bg-orange-500/10' },
    expired: { label: 'Vencida', color: 'text-red-600', bg: 'bg-red-500/10' },
  };

  const uniqueServices = useMemo(() => {
    const names = accounts.map((a) => a.service?.name ?? '').filter(Boolean);
    return [...new Set(names)];
  }, [accounts]);

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Stock de Cuentas">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Total Cuentas" value={stats.total} icon={Package} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Disponibles" value={stats.available} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Asignadas" value={stats.assigned} icon={Clock} color="text-purple-500" bgColor="bg-purple-500/10" />
                <StatCard title="Por Vencer" value={stats.expiring} icon={AlertTriangle} color="text-orange-500" bgColor="bg-orange-500/10" />
              </>
            )}
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Buscar por servicio o email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select value={filterService} onChange={(e) => setFilterService(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
                    <option value="all">Todos los servicios</option>
                    {uniqueServices.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
                    <option value="all">Todos los estados</option>
                    <option value="available">Disponibles</option>
                    <option value="active">Activas</option>
                    <option value="assigned">Asignadas</option>
                    <option value="expiring">Por Vencer</option>
                    <option value="expired">Vencidas</option>
                  </select>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Exportar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 text-red-600">
              <span className="text-sm font-medium">Error al cargar el stock</span>
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Inventario de Cuentas</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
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
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAccounts.map((account) => {
                        const status = statusConfig[account.status] ?? statusConfig.available;
                        return (
                          <tr key={account.id} className="border-b last:border-0 hover:bg-muted/50">
                            <td className="py-3 px-4 font-medium">{account.service?.name ?? '—'}</td>
                            <td className="py-3 px-4 text-sm text-muted-foreground">{account.email}</td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
                                {status.label}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-sm text-muted-foreground">
                              {account.expires_at ? new Date(account.expires_at).toLocaleDateString('es-AR') : '—'}
                            </td>
                            <td className="py-3 px-4 text-sm">${account.purchase_price ?? 0}</td>
                            <td className="py-3 px-4 font-medium">${account.selling_price ?? 0}</td>
                          </tr>
                        );
                      })}
                      {filteredAccounts.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-muted-foreground">
                            No se encontraron cuentas.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
