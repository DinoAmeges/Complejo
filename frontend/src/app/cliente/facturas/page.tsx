'use client';

import React, { useState } from 'react';
import {
  FileText, Download, Search, CheckCircle, Clock, TrendingUp, Calendar, Eye, Receipt,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

function formatDate(dateStr: string) {
  try { return new Date(dateStr).toLocaleDateString('es-AR'); } catch { return dateStr; }
}

export default function InvoicesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const { data: invoicesData, isLoading } = useQuery({
    queryKey: ['billing', 'invoices'],
    queryFn: async () => {
      const { data } = await api.get('/billing/invoices');
      return data;
    },
  });

  const invoices = Array.isArray(invoicesData?.data) ? invoicesData.data : Array.isArray(invoicesData) ? invoicesData : [];

  const filteredInvoices = invoices.filter((invoice: any) => {
    const matchesSearch =
      (invoice.invoiceNumber || invoice.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (invoice.service || invoice.product?.name || invoice.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || invoice.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const totalPaid = invoices.filter((i: any) => i.status === 'paid').reduce((sum: number, i: any) => sum + (i.amount || i.total || 0), 0);
  const totalPending = invoices.filter((i: any) => i.status === 'pending').reduce((sum: number, i: any) => sum + (i.amount || i.total || 0), 0);

  const monthlySpending = (() => {
    const monthMap: Record<string, { streaming: number; academia: number }> = {};
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    invoices.forEach((inv: any) => {
      try {
        const d = new Date(inv.date || inv.createdAt);
        const key = monthNames[d.getMonth()];
        if (!monthMap[key]) monthMap[key] = { streaming: 0, academia: 0 };
        const amount = inv.amount || inv.total || 0;
        if (inv.category === 'academia' || inv.service?.toLowerCase().includes('curso')) {
          monthMap[key].academia += amount;
        } else {
          monthMap[key].streaming += amount;
        }
      } catch {}
    });
    return monthNames.filter((m) => monthMap[m]).slice(-7).map((m) => ({ month: m, ...monthMap[m] }));
  })();

  if (isLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Mis Facturas" sidebar="client">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Mis Facturas" sidebar="client">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total facturas" value={invoices.length} icon={FileText} color="text-blue-500" bgColor="bg-blue-500/10" />
            <StatCard title="Pendientes" value={invoices.filter((i: any) => i.status === 'pending').length} icon={Clock} color="text-orange-500" bgColor="bg-orange-500/10" />
            <StatCard title="Pagadas" value={invoices.filter((i: any) => i.status === 'paid').length} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
            <StatCard title="Monto total" value={`$${totalPaid.toFixed(2)}`} icon={Receipt} color="text-purple-500" bgColor="bg-purple-500/10" />
          </div>

          {monthlySpending.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <span>Gasto Mensual por Categoría</span>
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlySpending}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-sm" />
                      <YAxis className="text-sm" />
                      <Tooltip formatter={(value: number) => [`$${value}`, '']} />
                      <Bar dataKey="streaming" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Streaming" />
                      <Bar dataKey="academia" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Academia" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex items-center justify-center space-x-6 mt-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                    <span className="text-sm text-muted-foreground">Streaming</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-purple-500" />
                    <span className="text-sm text-muted-foreground">Academia</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Buscar por ID o servicio..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                </div>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-4 py-2 rounded-lg border bg-background text-sm">
                  <option value="all">Todos los estados</option>
                  <option value="paid">Pagadas</option>
                  <option value="pending">Pendientes</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Historial de Facturas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Factura</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Servicio</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Monto</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Fecha</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Estado</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-muted-foreground">No hay facturas</td>
                      </tr>
                    ) : (
                      filteredInvoices.map((invoice: any) => (
                        <tr key={invoice.id} className="border-b last:border-0 hover:bg-muted/50">
                          <td className="py-3 px-4 font-mono text-sm">{invoice.invoiceNumber || invoice.id?.slice(0, 8) || 'N/A'}</td>
                          <td className="py-3 px-4">{invoice.service || invoice.product?.name || invoice.description || 'Servicio'}</td>
                          <td className="py-3 px-4 font-medium">${(invoice.amount || invoice.total || 0).toFixed(2)}</td>
                          <td className="py-3 px-4 text-muted-foreground">{formatDate(invoice.date || invoice.createdAt)}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${invoice.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                              {invoice.status === 'paid' ? 'Pagada' : 'Pendiente'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-1">
                              <Button variant="ghost" size="sm"><Eye className="h-4 w-4 mr-1" />Ver</Button>
                              <Button variant="ghost" size="sm"><Download className="h-4 w-4 mr-1" />PDF</Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
