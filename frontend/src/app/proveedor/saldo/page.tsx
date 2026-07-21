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
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DollarSign, TrendingUp, Clock, Wallet, ArrowUpRight, Download, Percent, CreditCard, CheckCircle, AlertCircle, ArrowDownRight,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: string;
  status: string;
  description: string;
  created_at?: string;
}

const statusConfig: Record<string, { label: string; className: string; icon: React.ElementType }> = {
  completed: { label: 'Completado', className: 'bg-green-500/10 text-green-600', icon: CheckCircle },
  pending: { label: 'Pendiente', className: 'bg-yellow-500/10 text-yellow-600', icon: Clock },
  failed: { label: 'Fallido', className: 'bg-red-500/10 text-red-600', icon: AlertCircle },
};

export default function ProviderBalancePage() {
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState('bank');

  const { data: transactionsRes, isLoading } = useQuery({
    queryKey: ['financial-transactions'],
    queryFn: async () => {
      const { data } = await api.get('/financial/transactions');
      return data;
    },
  });

  const transactions: Transaction[] = useMemo(
    () => transactionsRes?.data ?? transactionsRes ?? [],
    [transactionsRes]
  );

  const paymentHistory = useMemo(() => {
    return transactions.map((t: Transaction) => ({
      id: t.id,
      date: t.created_at ? new Date(t.created_at).toLocaleDateString('es-AR') : t.date,
      amount: Math.abs(t.amount),
      type: t.type,
      status: t.status,
      description: t.description,
    }));
  }, [transactions]);

  const totalBalance = useMemo(() => {
    return paymentHistory
      .filter((p) => p.type === 'earning' || p.type === 'credit')
      .reduce((sum, p) => sum + p.amount, 0) -
      paymentHistory
        .filter((p) => p.type === 'withdrawal' || p.type === 'debit')
        .reduce((sum, p) => sum + p.amount, 0);
  }, [paymentHistory]);

  const availableBalance = useMemo(() => {
    return paymentHistory
      .filter((p) => p.status === 'completed' && (p.type === 'earning' || p.type === 'credit'))
      .reduce((sum, p) => sum + p.amount, 0);
  }, [paymentHistory]);

  const pendingBalance = useMemo(() => {
    return paymentHistory
      .filter((p) => p.status === 'pending')
      .reduce((sum, p) => sum + p.amount, 0);
  }, [paymentHistory]);

  const monthlyEarnings = useMemo(() => {
    const monthlyMap = new Map<string, number>();
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthlyMap.set(months[d.getMonth()], 0);
    }
    paymentHistory.forEach((p) => {
      if (p.type === 'earning' || p.type === 'credit') {
        const d = new Date(p.date);
        const key = months[d.getMonth()];
        if (monthlyMap.has(key)) {
          monthlyMap.set(key, monthlyMap.get(key)! + p.amount);
        }
      }
    });
    return Array.from(monthlyMap.entries()).map(([month, ganancia]) => ({ month, ganancia }));
  }, [paymentHistory]);

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Saldo y Ganancias">
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-green-500/10 via-green-500/5 to-background rounded-2xl p-8 border">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">Saldo Disponible</p>
              {isLoading ? (
                <Skeleton className="h-16 w-48 mx-auto" />
              ) : (
                <p className="text-5xl md:text-6xl font-bold text-green-500">${totalBalance.toFixed(2)}</p>
              )}
              <p className="text-sm text-muted-foreground mt-2">Acumulado desde el inicio</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Saldo Disponible" value={`$${availableBalance.toFixed(2)}`} icon={Wallet} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Pendiente de Cobro" value={`$${pendingBalance.toFixed(2)}`} icon={Clock} color="text-yellow-500" bgColor="bg-yellow-500/10" />
                <StatCard title="Total Transacciones" value={transactions.length} icon={DollarSign} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Saldo Total" value={`$${totalBalance.toFixed(2)}`} icon={TrendingUp} color="text-purple-500" bgColor="bg-purple-500/10" />
              </>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Ganancias por Período</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                {isLoading ? (
                  <Skeleton className="w-full h-full" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyEarnings}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-sm" />
                      <YAxis className="text-sm" />
                      <Tooltip formatter={(value) => [`$${value}`, 'Ganancia']} />
                      <Area type="monotone" dataKey="ganancia" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ArrowUpRight className="h-5 w-5" />
                  Solicitar Retiro
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Saldo disponible</span>
                    <span className="text-2xl font-bold text-green-500">${availableBalance.toFixed(2)}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="withdraw-amount">Monto a retirar</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
                    <Input
                      id="withdraw-amount"
                      type="number"
                      placeholder="0.00"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="pl-8 text-lg font-semibold"
                      min="1"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Método de retiro</Label>
                  <div className="space-y-2">
                    {[{ id: 'bank', label: 'Transferencia bancaria' }, { id: 'mp', label: 'Mercado Pago' }].map((method) => (
                      <div
                        key={method.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          withdrawMethod === method.id ? 'border-primary bg-primary/5' : 'border-muted hover:bg-muted/50'
                        }`}
                        onClick={() => setWithdrawMethod(method.id)}
                      >
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          withdrawMethod === method.id ? 'border-primary' : 'border-muted-foreground'
                        }`}>
                          {withdrawMethod === method.id && <div className="w-2 h-2 rounded-full bg-primary" />}
                        </div>
                        <CreditCard className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium text-sm">{method.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Button className="w-full" size="lg" disabled={!withdrawAmount || Number(withdrawAmount) <= 0}>
                  <ArrowUpRight className="h-5 w-5 mr-2" />
                  Solicitar Retiro de ${withdrawAmount || '0'}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Los retiros se procesan en un plazo de 3 a 5 días hábiles.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Historial de Pagos
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Fecha</th>
                          <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Tipo</th>
                          <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Monto</th>
                          <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paymentHistory.slice(0, 10).map((record) => {
                          const cfg = statusConfig[record.status] ?? statusConfig.pending;
                          return (
                            <tr key={record.id} className="border-b last:border-0 hover:bg-muted/50">
                              <td className="py-3 px-2 text-sm text-muted-foreground">{record.date}</td>
                              <td className="py-3 px-2">
                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                                  record.type === 'earning' || record.type === 'credit' ? 'bg-blue-500/10 text-blue-600' : 'bg-purple-500/10 text-purple-600'
                                }`}>
                                  {record.type === 'earning' || record.type === 'credit' ? (
                                    <ArrowDownRight className="h-3 w-3" />
                                  ) : (
                                    <ArrowUpRight className="h-3 w-3" />
                                  )}
                                  {record.type}
                                </span>
                              </td>
                              <td className="py-3 px-2 font-medium">
                                {record.type === 'earning' || record.type === 'credit' ? '+' : '-'}${record.amount.toFixed(2)}
                              </td>
                              <td className="py-3 px-2">
                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${cfg.className}`}>
                                  {cfg.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                        {paymentHistory.length === 0 && (
                          <tr><td colSpan={4} className="py-8 text-center text-muted-foreground">No hay transacciones.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
