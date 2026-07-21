'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Wallet, TrendingUp, TrendingDown, DollarSign, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthGuard } from '@/components/auth-guard';
import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

const typeColors: Record<string, string> = {
  income: 'bg-green-500/10 text-green-600',
  expense: 'bg-red-500/10 text-red-600',
  refund: 'bg-yellow-500/10 text-yellow-600',
  commission: 'bg-blue-500/10 text-blue-600',
};

export default function AdminFinanzasPage() {
  const { data: transactionsData, isLoading } = useQuery({
    queryKey: ['financial', 'transactions'],
    queryFn: async () => {
      const { data } = await api.get('/financial/transactions');
      return data;
    },
  });

  const { data: summaryData } = useQuery({
    queryKey: ['financial', 'summary'],
    queryFn: async () => {
      const { data } = await api.get('/financial/summary');
      return data;
    },
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('Todos');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const transactions = Array.isArray(transactionsData) ? transactionsData : (transactionsData?.data || []);
  const summary = summaryData?.data || summaryData || {};

  const filteredTransactions = transactions.filter((t: any) => {
    const matchSearch = !searchQuery || t.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchType = filterType === 'Todos' || t.type === filterType;
    return matchSearch && matchType;
  });

  const totalPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE);
  const paginatedTransactions = filteredTransactions.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
      <DashboardLayout title="Gestión Financiera">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Ingresos" value={`$${(summary.totalIncome || 0).toLocaleString()}`} icon={TrendingUp} color="text-green-600" bgColor="bg-green-500/10" />
            <StatCard title="Gastos" value={`$${(summary.totalExpenses || 0).toLocaleString()}`} icon={TrendingDown} color="text-red-600" bgColor="bg-red-500/10" />
            <StatCard title="Balance" value={`$${((summary.totalIncome || 0) - (summary.totalExpenses || 0)).toLocaleString()}`} icon={Wallet} color="text-blue-600" bgColor="bg-blue-500/10" />
            <StatCard title="Transacciones" value={transactions.length} icon={DollarSign} color="text-violet-600" bgColor="bg-violet-500/10" />
          </div>

          <div className="bg-card border rounded-xl p-4">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar transacción..." className="pl-9 h-9 w-56" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              <select className="h-9 rounded-lg border bg-background px-3 text-sm" value={filterType} onChange={e => setFilterType(e.target.value)}>
                <option>Todos</option>
                <option value="income">Ingreso</option>
                <option value="expense">Gasto</option>
                <option value="refund">Reembolso</option>
                <option value="commission">Comisión</option>
              </select>
            </div>
          </div>

          <div className="bg-card border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="p-4 font-medium">Tipo</th>
                    <th className="p-4 font-medium">Descripción</th>
                    <th className="p-4 font-medium">Monto</th>
                    <th className="p-4 font-medium hidden md:table-cell">Categoría</th>
                    <th className="p-4 font-medium hidden md:table-cell">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Cargando...</td></tr>
                  ) : paginatedTransactions.length === 0 ? (
                    <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No hay transacciones</td></tr>
                  ) : paginatedTransactions.map((t: any) => (
                    <tr key={t.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="p-4">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${typeColors[t.type] || ''}`}>
                          {t.type}
                        </span>
                      </td>
                      <td className="p-4">{t.description}</td>
                      <td className={`p-4 font-semibold ${t.type === 'income' ? 'text-green-600' : t.type === 'expense' ? 'text-red-600' : ''}`}>
                        {t.type === 'income' ? '+' : '-'}${t.amount}
                      </td>
                      <td className="p-4 text-muted-foreground text-xs hidden md:table-cell">{t.category || '-'}</td>
                      <td className="p-4 text-muted-foreground text-xs hidden md:table-cell">
                        {new Date(t.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {(currentPage - 1) * ITEMS_PER_PAGE + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, filteredTransactions.length)} de {filteredTransactions.length}
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
