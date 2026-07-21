'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wallet, CreditCard, Upload, Clock, CheckCircle, XCircle, ArrowUpCircle, Copy, Building2, FileText,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

const quickAmounts = [5, 10, 25, 50, 100];

const statusConfig: Record<string, { label: string; className: string; icon: any }> = {
  approved: { label: 'Aprobada', className: 'bg-green-100 text-green-700', icon: CheckCircle },
  pending: { label: 'Pendiente', className: 'bg-yellow-100 text-yellow-700', icon: Clock },
  rejected: { label: 'Rechazada', className: 'bg-red-100 text-red-700', icon: XCircle },
};

export default function ClientRechargePage() {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('transfer');
  const [dragOver, setDragOver] = useState(false);

  const { data: methodsData, isLoading: methodsLoading } = useQuery({
    queryKey: ['billing', 'payment-methods'],
    queryFn: async () => {
      const { data } = await api.get('/billing/payment-methods');
      return data;
    },
  });

  const { data: paymentsData, isLoading: paymentsLoading } = useQuery({
    queryKey: ['billing', 'payments'],
    queryFn: async () => {
      const { data } = await api.get('/billing/payments');
      return data;
    },
  });

  const paymentMethods = Array.isArray(methodsData?.data) ? methodsData.data : Array.isArray(methodsData) ? methodsData : [];
  const rechargeHistory = Array.isArray(paymentsData?.data) ? paymentsData.data : Array.isArray(paymentsData) ? paymentsData : [];

  const totalRecharged = rechargeHistory
    .filter((r: any) => r.status === 'approved')
    .reduce((sum: number, r: any) => sum + (r.amount || 0), 0);

  const pendingCount = rechargeHistory.filter((r: any) => r.status === 'pending').length;

  const createPayment = useMutation({
    mutationFn: async (payload: { amount: number; method: string }) => {
      const { data } = await api.post('/billing/payments', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing', 'payments'] });
      setAmount('');
    },
  });

  const handleQuickAmount = (value: number) => setAmount(value.toString());

  const copyToClipboard = (text: string) => navigator.clipboard.writeText(text);

  const handleRecharge = () => {
    if (!amount || Number(amount) <= 0) return;
    createPayment.mutate({ amount: Number(amount), method: selectedMethod });
  };

  if (methodsLoading || paymentsLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Recargar Saldo" sidebar="client">
          <div className="space-y-6">
            <Skeleton className="h-40 rounded-2xl" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Skeleton className="h-96 rounded-xl" />
              <Skeleton className="h-96 rounded-xl" />
            </div>
          </div>
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Recargar Saldo" sidebar="client">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard title="Saldo actual" value={`$${(totalRecharged || 0).toFixed(2)}`} icon={Wallet} color="text-green-500" bgColor="bg-green-500/10" />
            <StatCard title="Total recargado" value={`$${totalRecharged.toFixed(2)}`} icon={ArrowUpCircle} color="text-blue-500" bgColor="bg-blue-500/10" />
            <StatCard title="Recargas pendientes" value={pendingCount.toString()} icon={Clock} color="text-yellow-500" bgColor="bg-yellow-500/10" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <ArrowUpCircle className="h-5 w-5" />
                  <span>Recargar Saldo</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="amount">Monto a recargar</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
                    <Input id="amount" type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} className="pl-8 text-lg font-semibold" min="1" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Montos rápidos</Label>
                  <div className="flex flex-wrap gap-2">
                    {quickAmounts.map((value) => (
                      <Button key={value} variant={amount === value.toString() ? 'default' : 'outline'} size="sm" onClick={() => handleQuickAmount(value)}>
                        ${value}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Método de pago</Label>
                  <div className="space-y-2">
                    {paymentMethods.map((method: any) => (
                      <div
                        key={method.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedMethod === method.id ? 'border-primary bg-primary/5' : 'border-muted hover:bg-muted/50'
                        }`}
                        onClick={() => setSelectedMethod(method.id)}
                      >
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${selectedMethod === method.id ? 'border-primary' : 'border-muted-foreground'}`}>
                          {selectedMethod === method.id && <div className="w-2 h-2 rounded-full bg-primary" />}
                        </div>
                        <CreditCard className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium">{method.name || method.type || 'Método'}</span>
                      </div>
                    ))}
                    {paymentMethods.length === 0 && (
                      <>
                        {['transfer', 'mercadopago', 'stripe'].map((m) => (
                          <div
                            key={m}
                            className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                              selectedMethod === m ? 'border-primary bg-primary/5' : 'border-muted hover:bg-muted/50'
                            }`}
                            onClick={() => setSelectedMethod(m)}
                          >
                            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${selectedMethod === m ? 'border-primary' : 'border-muted-foreground'}`}>
                              {selectedMethod === m && <div className="w-2 h-2 rounded-full bg-primary" />}
                            </div>
                            <CreditCard className="h-5 w-5 text-muted-foreground" />
                            <span className="font-medium">{m === 'transfer' ? 'Transferencia bancaria' : m === 'mercadopago' ? 'MercadoPago' : 'Stripe'}</span>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </div>

                {selectedMethod === 'transfer' && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="p-4 rounded-lg bg-muted/50 space-y-3">
                    <p className="text-sm font-medium text-muted-foreground">Datos para transferencia:</p>
                    <div className="space-y-2">
                      {[{ label: 'Banco', value: 'Galicia' }, { label: 'CBU', value: '00000000000000' }, { label: 'Alias', value: 'COMPLEJOALFA' }, { label: 'Titular', value: 'Complejo Alfa S.A.' }].map((item) => (
                        <div key={item.label} className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">{item.label}:</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-mono font-medium">{item.value}</span>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(item.value)}>
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                <Button className="w-full" size="lg" disabled={!amount || Number(amount) <= 0 || createPayment.isPending} onClick={handleRecharge}>
                  <ArrowUpCircle className="h-5 w-5 mr-2" />
                  {createPayment.isPending ? 'Procesando...' : `Recargar $${amount || '0'}`}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Historial de Recargas</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {rechargeHistory.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">No hay recargas registradas</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">ID</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Fecha</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Monto</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Método</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rechargeHistory.map((record: any) => {
                          const sc = statusConfig[record.status] || statusConfig.pending;
                          const StatusIcon = sc.icon;
                          return (
                            <tr key={record.id} className="border-b last:border-0 hover:bg-muted/50">
                              <td className="py-3 px-4 text-sm font-mono">{record.id?.slice(0, 8) || 'N/A'}</td>
                              <td className="py-3 px-4 text-sm text-muted-foreground">{record.date || record.createdAt}</td>
                              <td className="py-3 px-4 font-medium">${(record.amount || 0).toFixed(2)}</td>
                              <td className="py-3 px-4 text-sm text-muted-foreground">{record.method || 'N/A'}</td>
                              <td className="py-3 px-4">
                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${sc.className}`}>
                                  <StatusIcon className="h-3 w-3" />{sc.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
                <div className="mt-4 p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">
                    <strong>Nota:</strong> Las recargas por transferencia bancaria son validadas por un administrador
                    verificando el depósito en nuestra cuenta. El proceso puede tardar hasta 24 horas hábiles.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
