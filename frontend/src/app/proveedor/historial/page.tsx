'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useOrders } from '@/hooks/useOrders';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { History, Search, Download, ArrowUpRight, ArrowDownRight, RotateCcw, DollarSign, TrendingUp, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface OrderData {
  id: string;
  client?: string;
  total?: number;
  amount?: number;
  status: string;
  created_at?: string;
  service_name?: string;
}

interface Transaction {
  id: string;
  type: 'income' | 'expense' | 'refund';
  description: string;
  amount: number;
  balance: number;
  date: string;
  reference: string;
}

const typeConfig: Record<string, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  income: { label: 'Ingreso', icon: ArrowUpRight, color: 'text-green-500', bg: 'bg-green-500/10' },
  expense: { label: 'Gasto', icon: ArrowDownRight, color: 'text-red-500', bg: 'bg-red-500/10' },
  refund: { label: 'Reembolso', icon: RotateCcw, color: 'text-orange-500', bg: 'bg-orange-500/10' },
};

export default function HistorialPage() {
  const { useGetOrders } = useOrders();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const { data: ordersRes, isLoading } = useGetOrders();
  const orders: OrderData[] = useMemo(
    () => ordersRes?.data ?? ordersRes ?? [],
    [ordersRes]
  );

  const transactions: Transaction[] = useMemo(() => {
    return orders.map((o, idx) => ({
      id: o.id,
      type: o.status === 'completed' ? 'income' as const : o.status === 'cancelled' ? 'refund' as const : 'income' as const,
      description: `${o.service_name ?? 'Venta'} - ${o.client ?? 'Cliente'}`,
      amount: o.status === 'completed' ? (o.total ?? o.amount ?? 0) : o.status === 'cancelled' ? -(o.total ?? o.amount ?? 0) : (o.total ?? o.amount ?? 0),
      balance: 0,
      date: o.created_at ? new Date(o.created_at).toLocaleString('es-AR') : '—',
      reference: o.id,
    }));
  }, [orders]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchesSearch =
        t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.reference.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || t.type === filterType;
      return matchesSearch && matchesType;
    });
  }, [searchTerm, filterType, transactions]);

  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions.filter((t) => t.type === 'expense' || t.type === 'refund').reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const balanceHistory = useMemo(() => {
    const monthlyMap = new Map<string, number>();
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const now = new Date();
    for (let i = 9; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthlyMap.set(months[d.getMonth()], 0);
    }
    orders.forEach((o) => {
      if (o.created_at && o.status === 'completed') {
        const d = new Date(o.created_at);
        const key = months[d.getMonth()];
        if (monthlyMap.has(key)) {
          monthlyMap.set(key, monthlyMap.get(key)! + (o.total ?? o.amount ?? 0));
        }
      }
    });
    let running = 0;
    return Array.from(monthlyMap.entries()).map(([date, saldo]) => {
      running += saldo;
      return { date, saldo: running };
    });
  }, [orders]);

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Historial de Ventas">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Ingresos" value={`$${totalIncome}`} icon={ArrowUpRight} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Egresos" value={`$${totalExpenses}`} icon={ArrowDownRight} color="text-red-500" bgColor="bg-red-500/10" />
                <StatCard title="Balance" value={`$${(totalIncome - totalExpenses).toFixed(2)}`} icon={DollarSign} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Transacciones" value={transactions.length} icon={Activity} color="text-purple-500" bgColor="bg-purple-500/10" />
              </>
            )}
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Evolución del Saldo</CardTitle>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                {isLoading ? (
                  <Skeleton className="w-full h-full" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={balanceHistory}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="date" className="text-sm" />
                      <YAxis className="text-sm" />
                      <Tooltip formatter={(value) => [`$${value}`, 'Saldo']} />
                      <Area type="monotone" dataKey="saldo" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} />
                    </AreaChart>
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
                    <Input placeholder="Buscar por descripción o referencia..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
                    <option value="all">Todos los tipos</option>
                    <option value="income">Ingresos</option>
                    <option value="expense">Gastos</option>
                    <option value="refund">Reembolsos</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Historial de Transacciones</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Fecha</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Tipo</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Descripción</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Referencia</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Monto</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTransactions.map((t) => {
                        const type = typeConfig[t.type] ?? typeConfig.income;
                        const TypeIcon = type.icon;
                        return (
                          <tr key={t.id} className="border-b last:border-0 hover:bg-muted/50">
                            <td className="py-3 px-4 text-sm text-muted-foreground">{t.date}</td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${type.bg} ${type.color}`}>
                                <TypeIcon className="h-3 w-3" />
                                {type.label}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-medium">{t.description}</td>
                            <td className="py-3 px-4 text-sm font-mono text-muted-foreground">{t.reference}</td>
                            <td className="py-3 px-4">
                              <span className={`font-medium ${t.amount >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                {t.amount >= 0 ? '+' : ''}{t.amount}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredTransactions.length === 0 && (
                        <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">No hay transacciones.</td></tr>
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
