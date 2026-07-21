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
import { Wallet, Search, Download, DollarSign, TrendingUp, CheckCircle, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Commission {
  id: string;
  saleId: string;
  service: string;
  client: string;
  amount: number;
  commissionRate: number;
  commission: number;
  date: string;
  status: string;
}

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  paid: { label: 'Pagada', color: 'text-green-600', bg: 'bg-green-500/10', icon: CheckCircle },
  pending: { label: 'Pendiente', color: 'text-yellow-600', bg: 'bg-yellow-500/10', icon: Clock },
  processing: { label: 'Procesando', color: 'text-blue-600', bg: 'bg-blue-500/10', icon: TrendingUp },
};

export default function ComisionesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const { data: transactionsRes, isLoading } = useQuery({
    queryKey: ['financial-transactions'],
    queryFn: async () => {
      const { data } = await api.get('/financial/transactions');
      return data;
    },
  });

  const rawTransactions = transactionsRes?.data ?? transactionsRes ?? [];

  const commissions: Commission[] = useMemo(() => {
    return rawTransactions
      .filter((t: { type?: string }) => t.type === 'commission' || t.type === 'earning')
      .map((t: { id: string; saleId?: string; service?: string; client?: string; amount: number; commissionRate?: number; commission?: number; created_at?: string; status: string }) => ({
        id: t.id,
        saleId: t.saleId ?? '',
        service: t.service ?? '',
        client: t.client ?? '',
        amount: t.amount,
        commissionRate: t.commissionRate ?? 10,
        commission: t.commission ?? t.amount,
        date: t.created_at ? new Date(t.created_at).toLocaleDateString('es-AR') : '',
        status: t.status,
      }));
  }, [rawTransactions]);

  const filteredCommissions = useMemo(() => {
    return commissions.filter((c) => {
      const matchesSearch =
        c.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.client.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, filterStatus, commissions]);

  const totalCommissions = commissions.reduce((sum, c) => sum + c.commission, 0);
  const paidCommissions = commissions.filter((c) => c.status === 'paid').reduce((sum, c) => sum + c.commission, 0);
  const pendingCommissions = commissions.filter((c) => c.status !== 'paid').reduce((sum, c) => sum + c.commission, 0);

  const monthlyCommissions = useMemo(() => {
    const monthlyMap = new Map<string, number>();
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthlyMap.set(months[d.getMonth()], 0);
    }
    commissions.forEach((c) => {
      if (c.date) {
        const d = new Date(c.date);
        const key = months[d.getMonth()];
        if (monthlyMap.has(key)) {
          monthlyMap.set(key, monthlyMap.get(key)! + c.commission);
        }
      }
    });
    return Array.from(monthlyMap.entries()).map(([month, comisiones]) => ({ month, comisiones }));
  }, [commissions]);

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Comisiones">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Total Comisiones" value={`$${totalCommissions.toFixed(2)}`} icon={Wallet} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Cobradas" value={`$${paidCommissions.toFixed(2)}`} icon={CheckCircle} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Pendientes" value={`$${pendingCommissions.toFixed(2)}`} icon={Clock} color="text-yellow-500" bgColor="bg-yellow-500/10" />
                <StatCard title="Tasa Promedio" value="10%" icon={TrendingUp} color="text-purple-500" bgColor="bg-purple-500/10" />
              </>
            )}
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Comisiones Mensuales</CardTitle>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />Exportar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                {isLoading ? <Skeleton className="w-full h-full" /> : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyCommissions}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-sm" />
                      <YAxis className="text-sm" />
                      <Tooltip formatter={(value) => [`$${value}`, 'Comisiones']} />
                      <Bar dataKey="comisiones" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Buscar por servicio o cliente..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
                    <option value="all">Todos los estados</option>
                    <option value="paid">Pagadas</option>
                    <option value="pending">Pendientes</option>
                    <option value="processing">Procesando</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Historial de Comisiones</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">ID</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Servicio</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Cliente</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Venta</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Tasa</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Comisión</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Fecha</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCommissions.map((c) => {
                        const status = statusConfig[c.status] ?? statusConfig.pending;
                        const StatusIcon = status.icon;
                        return (
                          <tr key={c.id} className="border-b last:border-0 hover:bg-muted/50">
                            <td className="py-3 px-4 text-sm font-mono">{c.id}</td>
                            <td className="py-3 px-4 font-medium">{c.service}</td>
                            <td className="py-3 px-4 text-muted-foreground">{c.client}</td>
                            <td className="py-3 px-4">${c.amount}</td>
                            <td className="py-3 px-4 text-muted-foreground">{c.commissionRate}%</td>
                            <td className="py-3 px-4 font-bold text-green-500">${c.commission.toFixed(2)}</td>
                            <td className="py-3 px-4 text-sm text-muted-foreground">{c.date}</td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
                                <StatusIcon className="h-3 w-3" />
                                {status.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredCommissions.length === 0 && (
                        <tr><td colSpan={8} className="py-8 text-center text-muted-foreground">No hay comisiones.</td></tr>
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
