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
import { Users, Search, Download, Eye, Mail, ShoppingCart, DollarSign, TrendingUp, Star, MoreVertical, UserCheck } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  orders?: number;
  totalSpent?: number;
  lastOrder?: string;
  status?: string;
  rating?: number;
  createdAt?: string;
  created_at?: string;
}

export default function ClientesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const { data: usersRes, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data } = await api.get('/users');
      return data;
    },
  });

  const clients: Client[] = useMemo(
    () => usersRes?.data ?? usersRes ?? [],
    [usersRes]
  );

  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const matchesSearch =
        (c.name ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.email ?? '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, filterStatus, clients]);

  const stats = useMemo(() => ({
    total: clients.length,
    active: clients.filter((c) => c.status === 'active').length,
    totalRevenue: clients.reduce((sum, c) => sum + (c.totalSpent ?? 0), 0),
    avgOrderValue: clients.length > 0 ? (clients.reduce((sum, c) => sum + (c.totalSpent ?? 0), 0) / clients.reduce((sum, c) => sum + (c.orders ?? 0), 0) || 0).toFixed(2) : '0',
  }), [clients]);

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Gestión de Clientes">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Total Clientes" value={stats.total} icon={Users} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Activos" value={stats.active} icon={UserCheck} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Ingresos Totales" value={`$${stats.totalRevenue}`} icon={DollarSign} color="text-purple-500" bgColor="bg-purple-500/10" />
                <StatCard title="Ticket Promedio" value={`$${stats.avgOrderValue}`} icon={TrendingUp} color="text-orange-500" bgColor="bg-orange-500/10" />
              </>
            )}
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Buscar por nombre o email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
                    <option value="all">Todos los estados</option>
                    <option value="active">Activos</option>
                    <option value="inactive">Inactivos</option>
                  </select>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Exportar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lista de Clientes</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Cliente</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Contacto</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Pedidos</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Total Gastado</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Estado</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredClients.map((client) => (
                        <tr key={client.id} className="border-b last:border-0 hover:bg-muted/50">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm">
                                {(client.name ?? '').split(' ').map((n) => n[0]).join('').slice(0, 2)}
                              </div>
                              <div>
                                <p className="font-medium">{client.name ?? '—'}</p>
                                <p className="text-xs text-muted-foreground">{client.createdAt ? `Desde ${new Date(client.createdAt).toLocaleDateString('es-AR')}` : ''}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-sm">{client.email ?? '—'}</p>
                            {client.phone && <p className="text-xs text-muted-foreground">{client.phone}</p>}
                          </td>
                          <td className="py-3 px-4 font-medium">{client.orders ?? 0}</td>
                          <td className="py-3 px-4 font-medium text-green-500">${client.totalSpent ?? 0}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              client.status === 'active' ? 'bg-green-500/10 text-green-600' : 'bg-gray-500/10 text-gray-600'
                            }`}>
                              {client.status === 'active' ? 'Activo' : 'Inactivo'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0"><MoreVertical className="h-4 w-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem><Eye className="h-4 w-4 mr-2" />Ver Perfil</DropdownMenuItem>
                                <DropdownMenuItem><Mail className="h-4 w-4 mr-2" />Enviar Email</DropdownMenuItem>
                                <DropdownMenuItem><ShoppingCart className="h-4 w-4 mr-2" />Ver Pedidos</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      ))}
                      {filteredClients.length === 0 && (
                        <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">No hay clientes.</td></tr>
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
