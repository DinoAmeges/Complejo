'use client';

import React from 'react';
import {
  DollarSign, CreditCard, Download, Receipt, Plus, Check, Calendar,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/auth-store';
import api from '@/lib/api';

function formatDate(dateStr: string) {
  try { return new Date(dateStr).toLocaleDateString('es-AR'); } catch { return dateStr; }
}

export default function ClientPaymentsPage() {
  const user = useAuthStore((s) => s.user);

  const { data: transactionsData, isLoading: txLoading } = useQuery({
    queryKey: ['billing', 'payments', user?.id],
    queryFn: async () => {
      const { data } = await api.get(`/billing/payment-methods/${user?.id}`);
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: methodsData, isLoading: methodsLoading } = useQuery({
    queryKey: ['billing', 'payment-methods'],
    queryFn: async () => {
      const { data } = await api.get('/billing/payment-methods');
      return data;
    },
  });

  const transactions = Array.isArray(transactionsData?.data) ? transactionsData.data : Array.isArray(transactionsData) ? transactionsData : [];
  const paymentMethods = Array.isArray(methodsData?.data) ? methodsData.data : Array.isArray(methodsData) ? methodsData : [];

  const totalPaid = transactions.filter((t: any) => t.status === 'completed').reduce((sum: number, t: any) => sum + (t.amount || 0), 0);

  const statusConfig: Record<string, { label: string; className: string }> = {
    completed: { label: 'Completado', className: 'bg-green-100 text-green-700' },
    pending: { label: 'Pendiente', className: 'bg-yellow-100 text-yellow-700' },
    failed: { label: 'Fallido', className: 'bg-red-100 text-red-700' },
  };

  if (txLoading || methodsLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Pagos" sidebar="client">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-64 rounded-xl" />
          </div>
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Pagos" sidebar="client">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard title="Total pagado" value={`$${totalPaid.toFixed(2)}`} icon={DollarSign} color="text-green-500" bgColor="bg-green-500/10" />
            <StatCard title="Métodos de pago" value={paymentMethods.length.toString()} icon={CreditCard} color="text-blue-500" bgColor="bg-blue-500/10" />
            <StatCard title="Transacciones" value={transactions.length.toString()} icon={Calendar} color="text-purple-500" bgColor="bg-purple-500/10" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <Receipt className="h-5 w-5" />
                    <span>Historial de Transacciones</span>
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">No hay transacciones</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Descripción</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Monto</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Fecha</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map((txn: any) => (
                          <tr key={txn.id} className="border-b last:border-0 hover:bg-muted/50">
                            <td className="py-3 px-4">
                              <div>
                                <p className="font-medium text-sm">{txn.description || txn.reference || 'Transacción'}</p>
                                <p className="text-xs text-muted-foreground">{txn.method || txn.paymentMethod || ''}</p>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`font-medium ${txn.status === 'failed' ? 'text-red-500' : 'text-foreground'}`}>
                                ${(txn.amount || 0).toFixed(2)}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-muted-foreground text-sm">{formatDate(txn.date || txn.createdAt)}</td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusConfig[txn.status]?.className || 'bg-gray-100 text-gray-700'}`}>
                                {statusConfig[txn.status]?.label || txn.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <CreditCard className="h-5 w-5" />
                    <span>Métodos de Pago</span>
                  </CardTitle>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {paymentMethods.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">No hay métodos de pago</div>
                ) : (
                  paymentMethods.map((method: any) => (
                    <div
                      key={method.id}
                      className={`p-4 rounded-lg border transition-colors ${method.isDefault ? 'border-primary bg-primary/5' : 'border-muted'}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{method.type === 'visa' ? '💳' : method.type === 'mercadopago' ? '🏦' : method.type === 'paypal' ? '🅿️' : '💳'}</span>
                          <div>
                            <p className="font-medium text-sm capitalize">{method.type || method.brand || 'Método'}</p>
                            {method.last4 ? (
                              <p className="text-xs text-muted-foreground">•••• {method.last4}</p>
                            ) : (
                              <p className="text-xs text-muted-foreground">{method.type}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {(method.isDefault || method.is_default) && (
                            <span className="flex items-center gap-1 text-xs text-primary">
                              <Check className="h-3 w-3" />
                              Predeterminado
                            </span>
                          )}
                        </div>
                      </div>
                      {method.expiry && <p className="text-xs text-muted-foreground mt-2">Exp: {method.expiry}</p>}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
