'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { ShoppingCart, DollarSign, Clock, CheckCircle, Search, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthGuard } from '@/components/auth-guard';
import { useOrders } from '@/hooks/useOrders';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-600',
  confirmed: 'bg-blue-500/10 text-blue-600',
  processing: 'bg-violet-500/10 text-violet-600',
  shipped: 'bg-indigo-500/10 text-indigo-600',
  delivered: 'bg-green-500/10 text-green-600',
  cancelled: 'bg-red-500/10 text-red-600',
};

export default function AdminOrdenesPage() {
  const { useGetOrders, useUpdateOrderStatus } = useOrders();
  const { data: ordersData, isLoading } = useGetOrders();
  const updateStatus = useUpdateOrderStatus();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewOrder, setViewOrder] = useState<any>(null);
  const ITEMS_PER_PAGE = 10;

  const orders = Array.isArray(ordersData) ? ordersData : (ordersData?.data || []);

  const filteredOrders = orders.filter((o: any) => {
    const matchSearch = !searchQuery || o.id?.includes(searchQuery) || o.user?.email?.includes(searchQuery);
    const matchStatus = filterStatus === 'Todos' || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);
  const paginatedOrders = filteredOrders.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o: any) => o.status === 'pending').length;
  const completedOrders = orders.filter((o: any) => o.status === 'delivered' || o.status === 'completed').length;
  const totalRevenue = orders.reduce((sum: number, o: any) => sum + Number(o.total || 0), 0);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    await updateStatus.mutateAsync({ id: orderId, status: newStatus });
  };

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
      <DashboardLayout title="Gestión de Órdenes">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total órdenes" value={totalOrders} icon={ShoppingCart} color="text-blue-600" bgColor="bg-blue-500/10" />
            <StatCard title="Pendientes" value={pendingOrders} icon={Clock} color="text-yellow-600" bgColor="bg-yellow-500/10" />
            <StatCard title="Completadas" value={completedOrders} icon={CheckCircle} color="text-green-600" bgColor="bg-green-500/10" />
            <StatCard title="Ingresos totales" value={`$${totalRevenue.toLocaleString()}`} icon={DollarSign} color="text-violet-600" bgColor="bg-violet-500/10" />
          </div>

          <div className="bg-card border rounded-xl p-4">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="flex gap-2 flex-wrap">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Buscar orden..." className="pl-9 h-9 w-56" value={searchQuery} onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }} />
                </div>
                <select className="h-9 rounded-lg border bg-background px-3 text-sm" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setCurrentPage(1); }}>
                  <option>Todos</option>
                  <option value="pending">Pendiente</option>
                  <option value="confirmed">Confirmada</option>
                  <option value="processing">Procesando</option>
                  <option value="shipped">Enviada</option>
                  <option value="delivered">Entregada</option>
                  <option value="cancelled">Cancelada</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-card border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="p-4 font-medium">Orden</th>
                    <th className="p-4 font-medium">Cliente</th>
                    <th className="p-4 font-medium">Total</th>
                    <th className="p-4 font-medium">Estado</th>
                    <th className="p-4 font-medium hidden md:table-cell">Fecha</th>
                    <th className="p-4 font-medium text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Cargando...</td></tr>
                  ) : paginatedOrders.length === 0 ? (
                    <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No se encontraron órdenes</td></tr>
                  ) : paginatedOrders.map((order: any) => (
                    <tr key={order.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="p-4 font-mono text-xs">{order.id?.slice(0, 8)}...</td>
                      <td className="p-4">{order.user?.email || 'N/A'}</td>
                      <td className="p-4 font-semibold">${order.total || 0}</td>
                      <td className="p-4">
                        <select
                          className="h-7 rounded border bg-background px-2 text-xs"
                          value={order.status || 'pending'}
                          onChange={e => handleStatusChange(order.id, e.target.value)}
                        >
                          <option value="pending">Pendiente</option>
                          <option value="confirmed">Confirmada</option>
                          <option value="processing">Procesando</option>
                          <option value="shipped">Enviada</option>
                          <option value="delivered">Entregada</option>
                          <option value="cancelled">Cancelada</option>
                        </select>
                      </td>
                      <td className="p-4 text-muted-foreground text-xs hidden md:table-cell">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewOrder(order)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {(currentPage - 1) * ITEMS_PER_PAGE + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, filteredOrders.length)} de {filteredOrders.length}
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

        <Dialog open={!!viewOrder} onOpenChange={() => setViewOrder(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Detalle de Orden</DialogTitle>
            </DialogHeader>
            {viewOrder && (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">ID:</span><span className="font-mono">{viewOrder.id}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Estado:</span><span>{viewOrder.status}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Total:</span><span className="font-semibold">${viewOrder.total}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Fecha:</span><span>{new Date(viewOrder.created_at).toLocaleString()}</span></div>
                {viewOrder.user && (
                  <div className="flex justify-between"><span className="text-muted-foreground">Cliente:</span><span>{viewOrder.user.email}</span></div>
                )}
                {viewOrder.items && viewOrder.items.length > 0 && (
                  <div className="pt-2 border-t">
                    <p className="font-medium mb-2">Items:</p>
                    {viewOrder.items.map((item: any, i: number) => (
                      <div key={i} className="flex justify-between text-xs py-1">
                        <span>{item.product?.name || item.description}</span>
                        <span>x{item.quantity} - ${item.total || item.unit_price}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </DashboardLayout>
    </AuthGuard>
  );
}
