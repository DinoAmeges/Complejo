'use client';

import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DollarSign,
  FileText,
  TrendingUp,
  AlertCircle,
  Eye,
  FileDown,
  Mail,
  ChevronLeft,
  ChevronRight,
  Receipt,
  Loader2,
} from 'lucide-react';
import { AuthGuard } from '@/components/auth-guard';
import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

interface Invoice {
  id: string;
  client: string;
  products: string;
  amount: number;
  status: 'Pagada' | 'Pendiente' | 'Vencida' | 'Anulada';
  issued: string;
  due: string;
  iva: number;
  total: number;
}

const statusColor: Record<string, string> = {
  Pagada: 'bg-green-500/10 text-green-600',
  Pendiente: 'bg-yellow-500/10 text-yellow-600',
  Vencida: 'bg-red-500/10 text-red-600',
  Anulada: 'bg-gray-500/10 text-gray-500',
};

const ITEMS_PER_PAGE = 6;

export default function AdminFacturacionPage() {
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('Todas');
  const [currentPage, setCurrentPage] = useState(1);

  const { data: invoices = [], isLoading } = useQuery<Invoice[]>({
    queryKey: ['billing-invoices'],
    queryFn: async () => {
      const res = await api.get('/billing/invoices');
      return res.data?.data ?? res.data ?? [];
    },
  });

  const filtered = useMemo(() => {
    return invoices.filter(
      (inv) =>
        (inv.client?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.products?.toLowerCase().includes(searchQuery.toLowerCase())) &&
        (filterStatus === 'Todas' || inv.status === filterStatus)
    );
  }, [invoices, searchQuery, filterStatus]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedInvoices = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const paidTotal = invoices.filter((i) => i.status === 'Pagada').reduce((sum, i) => sum + i.total, 0);
  const pendingTotal = invoices.filter((i) => i.status === 'Pendiente').reduce((sum, i) => sum + i.total, 0);
  const paidCount = invoices.filter((i) => i.status === 'Pagada').length;

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
    <DashboardLayout title="Facturación Electrónica">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Facturado este mes" value={`$${paidTotal.toFixed(2)}`} icon={DollarSign} color="text-green-600" bgColor="bg-green-500/10" change={18} trend="up" />
          <StatCard title="Pendiente" value={`$${pendingTotal.toFixed(2)}`} icon={AlertCircle} color="text-yellow-600" bgColor="bg-yellow-500/10" change={-8} trend="down" />
          <StatCard title="Pagadas" value={paidCount} icon={FileText} color="text-blue-600" bgColor="bg-blue-500/10" change={12} trend="up" />
          <StatCard title="Anuladas" value={invoices.filter((i) => i.status === 'Anulada').length} icon={TrendingUp} color="text-gray-600" bgColor="bg-gray-500/10" change={0} trend="up" />
        </div>

        <div className="bg-card border rounded-xl">
          <div className="p-4 border-b flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <h3 className="font-semibold">Facturas</h3>
            <div className="flex gap-2 flex-wrap">
              <Input
                placeholder="Buscar factura..."
                className="h-9 w-56"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
              <select
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option>Todas</option>
                <option>Pagada</option>
                <option>Pendiente</option>
                <option>Vencida</option>
                <option>Anulada</option>
              </select>
              <Button size="sm">
                <FileText className="mr-1.5 h-4 w-4" />Nueva factura
              </Button>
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
                      <th className="p-4 font-medium"># Factura</th>
                      <th className="p-4 font-medium">Cliente</th>
                      <th className="p-4 font-medium">Monto</th>
                      <th className="p-4 font-medium hidden md:table-cell">IVA (21%)</th>
                      <th className="p-4 font-medium">Total</th>
                      <th className="p-4 font-medium">Estado</th>
                      <th className="p-4 font-medium hidden sm:table-cell">Emisión</th>
                      <th className="p-4 font-medium text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedInvoices.map((inv) => (
                      <tr key={inv.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="p-4 font-mono text-xs">{inv.id}</td>
                        <td className="p-4 font-medium">{inv.client}</td>
                        <td className="p-4 font-semibold">${inv.amount.toFixed(2)}</td>
                        <td className="p-4 text-muted-foreground text-xs hidden md:table-cell">${inv.iva.toFixed(2)}</td>
                        <td className="p-4 font-bold">${inv.total.toFixed(2)}</td>
                        <td className="p-4">
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusColor[inv.status]}`}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="p-4 text-muted-foreground text-xs hidden sm:table-cell">{inv.issued}</td>
                        <td className="p-4 text-right">
                          <div className="flex gap-1 justify-end">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedInvoice(inv)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <FileDown className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Mail className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex gap-2">
                  <Button variant="outline" size="sm"><FileDown className="mr-1.5 h-4 w-4" />PDF</Button>
                  <Button variant="outline" size="sm"><FileDown className="mr-1.5 h-4 w-4" />Excel</Button>
                  <Button variant="outline" size="sm"><FileDown className="mr-1.5 h-4 w-4" />CSV</Button>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>Mostrando {(currentPage - 1) * ITEMS_PER_PAGE + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} de {filtered.length}</span>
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

      <Dialog open={!!selectedInvoice} onOpenChange={() => setSelectedInvoice(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedInvoice && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  Factura {selectedInvoice.id}
                </DialogTitle>
                <DialogDescription>Detalle completo de la factura</DialogDescription>
              </DialogHeader>

              <div className="flex justify-between items-start border-b pb-4">
                <div>
                  <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center mb-2">
                    <span className="text-lg font-bold text-primary">CA</span>
                  </div>
                  <p className="font-semibold text-sm">Complejo Alfa</p>
                  <p className="text-xs text-muted-foreground">RUC: 20123456789</p>
                  <p className="text-xs text-muted-foreground">Av. Principal 123, Lima</p>
                </div>
                <div className="text-right">
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusColor[selectedInvoice.status]}`}>
                    {selectedInvoice.status}
                  </span>
                  <p className="text-xs text-muted-foreground mt-2">Emisión: {selectedInvoice.issued}</p>
                  <p className="text-xs text-muted-foreground">Vencimiento: {selectedInvoice.due}</p>
                </div>
              </div>

              <div className="border-b pb-4">
                <p className="text-xs text-muted-foreground mb-1">Facturar a:</p>
                <p className="font-semibold">{selectedInvoice.client}</p>
                <p className="text-xs text-muted-foreground">cliente@email.com</p>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50 text-left text-muted-foreground">
                      <th className="p-3 font-medium">Descripción</th>
                      <th className="p-3 font-medium text-right">Subtotal</th>
                      <th className="p-3 font-medium text-right">IVA (21%)</th>
                      <th className="p-3 font-medium text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t">
                      <td className="p-3">{selectedInvoice.products}</td>
                      <td className="p-3 text-right">${selectedInvoice.amount.toFixed(2)}</td>
                      <td className="p-3 text-right">${selectedInvoice.iva.toFixed(2)}</td>
                      <td className="p-3 text-right font-semibold">${selectedInvoice.total.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <div className="w-64 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal:</span>
                    <span>${selectedInvoice.amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">IVA (21%):</span>
                    <span>${selectedInvoice.iva.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold border-t pt-1">
                    <span>Total:</span>
                    <span>${selectedInvoice.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2 border-t">
                <Button variant="outline" size="sm"><FileDown className="mr-1.5 h-4 w-4" />Descargar PDF</Button>
                <Button variant="outline" size="sm"><Mail className="mr-1.5 h-4 w-4" />Enviar por email</Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
    </AuthGuard>
  );
}
