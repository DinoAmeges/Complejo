'use client';

import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { DollarSign, ShoppingCart, TrendingUp, Package, Eye, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AuthGuard } from '@/components/auth-guard';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

interface Sale {
  id: string;
  client: string;
  product: string;
  amount: number;
  date: string;
  status: 'Completada' | 'Pendiente' | 'Rechazada';
}

interface ChartData {
  day: string;
  ventas: number;
}

const ITEMS_PER_PAGE = 6;

const statusColors: Record<string, string> = {
  Completada: 'bg-green-500/10 text-green-600',
  Pendiente: 'bg-yellow-500/10 text-yellow-600',
  Rechazada: 'bg-red-500/10 text-red-600',
};

export default function AdminVentasPage() {
  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const { data: orders = [], isLoading } = useQuery<Sale[]>({
    queryKey: ['orders'],
    queryFn: async () => {
      const res = await api.get('/orders');
      return res.data?.data ?? res.data ?? [];
    },
  });

  const filteredSales = useMemo(() => {
    return orders.filter((sale) => {
      const matchesSearch =
        sale.client?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sale.product?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'Todos' || sale.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  const totalPages = Math.ceil(filteredSales.length / ITEMS_PER_PAGE);
  const paginatedSales = filteredSales.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const totalRevenue = orders.filter((s) => s.status === 'Completada').reduce((sum, s) => sum + (s.amount || 0), 0);
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySales = orders.filter((s) => s.date === todayStr && s.status === 'Completada');
  const todayRevenue = todaySales.reduce((sum, s) => sum + (s.amount || 0), 0);
  const completedSales = orders.filter((s) => s.status === 'Completada');
  const avgTicket = completedSales.length > 0 ? totalRevenue / completedSales.length : 0;

  const weeklyData: ChartData[] = useMemo(() => {
    const dayMap: Record<string, number> = {};
    const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    orders.forEach((s) => {
      if (s.date && s.status === 'Completada') {
        const d = new Date(s.date);
        const dayName = dayNames[d.getDay()];
        dayMap[dayName] = (dayMap[dayName] || 0) + (s.amount || 0);
      }
    });
    return dayNames.map((d) => ({ day: d, ventas: dayMap[d] || 0 }));
  }, [orders]);

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
    <DashboardLayout title="Gestión de Ventas">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Ventas totales" value={`$${totalRevenue.toFixed(2)}`} icon={DollarSign} color="text-green-600" bgColor="bg-green-500/10" change={18} trend="up" />
          <StatCard title="Hoy" value={`$${todayRevenue.toFixed(2)}`} icon={ShoppingCart} color="text-blue-600" bgColor="bg-blue-500/10" change={15} trend="up" />
          <StatCard title="Ticket promedio" value={`$${avgTicket.toFixed(2)}`} icon={Package} color="text-amber-600" bgColor="bg-amber-500/10" change={5} trend="up" />
          <StatCard title="Total órdenes" value={orders.length} icon={TrendingUp} color="text-violet-600" bgColor="bg-violet-500/10" change={12} trend="up" />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ventas de la semana</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="day" className="text-xs" tick={{ fontSize: 12 }} />
                  <YAxis className="text-xs" tick={{ fontSize: 12 }} tickFormatter={(v: number) => `$${v}`} />
                  <Tooltip
                    formatter={(value: number) => [`$${value.toLocaleString()}`, 'Ventas']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  />
                  <Bar dataKey="ventas" fill="hsl(262, 83%, 58%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className="bg-card border rounded-xl">
          <div className="p-4 border-b flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <h3 className="font-semibold">Historial de ventas</h3>
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Input
                  placeholder="Buscar cliente o producto..."
                  className="h-9 w-56"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
              <select
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option>Todos</option>
                <option>Completada</option>
                <option>Pendiente</option>
                <option>Rechazada</option>
              </select>
            </div>
          </div>
          {isLoading ? (
            <div className="flex items-center justify-center p-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="p-4 font-medium">ID</th>
                      <th className="p-4 font-medium">Cliente</th>
                      <th className="p-4 font-medium">Producto</th>
                      <th className="p-4 font-medium">Monto</th>
                      <th className="p-4 font-medium">Fecha</th>
                      <th className="p-4 font-medium">Estado</th>
                      <th className="p-4 font-medium text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedSales.map((sale) => (
                      <tr key={sale.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="p-4 font-mono text-xs">{sale.id}</td>
                        <td className="p-4 font-medium">{sale.client}</td>
                        <td className="p-4 text-muted-foreground">{sale.product}</td>
                        <td className="p-4 font-semibold">${(sale.amount || 0).toFixed(2)}</td>
                        <td className="p-4 text-muted-foreground text-xs hidden sm:table-cell">{sale.date}</td>
                        <td className="p-4">
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusColors[sale.status]}`}>
                            {sale.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-4 w-4" /></Button>
                        </td>
                      </tr>
                    ))}
                    {paginatedSales.length === 0 && (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-muted-foreground">No se encontraron ventas</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Mostrando {(currentPage - 1) * ITEMS_PER_PAGE + 1}-
                  {Math.min(currentPage * ITEMS_PER_PAGE, filteredSales.length)} de {filteredSales.length}
                </span>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" className="h-8 w-8" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="icon" className="h-8 w-8" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
    </AuthGuard>
  );
}
