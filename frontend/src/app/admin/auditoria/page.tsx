'use client';

import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Activity, Users, AlertTriangle, FileText, Search, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthGuard } from '@/components/auth-guard';
import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

interface AuditEntry {
  id: number;
  timestamp: string;
  user: string;
  action: string;
  detail: string;
  ip: string;
  result: 'Éxito' | 'Fallo';
  type: 'login' | 'create' | 'update' | 'delete' | 'config' | 'export';
}

const ITEMS_PER_PAGE = 8;

const actionColors: Record<string, string> = {
  login: 'bg-green-500',
  create: 'bg-blue-500',
  update: 'bg-violet-500',
  delete: 'bg-red-500',
  config: 'bg-orange-500',
  export: 'bg-cyan-500',
};

export default function AdminAuditoriaPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAction, setFilterAction] = useState<string>('Todas');
  const [currentPage, setCurrentPage] = useState(1);

  const { data: auditLogs = [], isLoading } = useQuery<AuditEntry[]>({
    queryKey: ['audit'],
    queryFn: async () => {
      const res = await api.get('/audit');
      return res.data?.data ?? res.data ?? [];
    },
  });

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      const matchesSearch =
        log.user?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.detail?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesAction = filterAction === 'Todas' || log.action?.toLowerCase().includes(filterAction.toLowerCase());
      return matchesSearch && matchesAction;
    });
  }, [auditLogs, searchQuery, filterAction]);

  const totalPages = Math.ceil(filteredLogs.length / ITEMS_PER_PAGE);
  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const todayStr = new Date().toISOString().split('T')[0];
  const todayCount = auditLogs.filter((l) => l.timestamp?.startsWith(todayStr)).length;
  const uniqueUsers = [...new Set(auditLogs.map((l) => l.user))].length;
  const failedCount = auditLogs.filter((l) => l.result === 'Fallo').length;

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
    <DashboardLayout title="Auditoría">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Eventos hoy" value={todayCount} icon={Activity} color="text-blue-600" bgColor="bg-blue-500/10" change={5} trend="up" />
          <StatCard title="Usuarios activos" value={uniqueUsers} icon={Users} color="text-green-600" bgColor="bg-green-500/10" change={2} trend="up" />
          <StatCard title="Alertas" value={failedCount} icon={AlertTriangle} color="text-red-600" bgColor="bg-red-500/10" change={-1} trend="down" />
          <StatCard title="Logs totales" value={auditLogs.length} icon={FileText} color="text-violet-600" bgColor="bg-violet-500/10" change={12} trend="up" />
        </div>

        <div className="bg-card border rounded-xl p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar en logs..."
                  className="pl-9 h-9 w-56"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
              <select
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                value={filterAction}
                onChange={(e) => {
                  setFilterAction(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option>Todas</option>
                <option>Login</option>
                <option>Crear</option>
                <option>Actualizar</option>
                <option>Eliminar</option>
                <option>Configurar</option>
                <option>Exportar</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-card border rounded-xl overflow-hidden">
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
                      <th className="p-4 font-medium">Timestamp</th>
                      <th className="p-4 font-medium">Usuario</th>
                      <th className="p-4 font-medium">Acción</th>
                      <th className="p-4 font-medium hidden md:table-cell">Detalle</th>
                      <th className="p-4 font-medium hidden lg:table-cell">IP</th>
                      <th className="p-4 font-medium">Resultado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedLogs.map((log) => (
                      <tr key={log.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="p-4 font-mono text-xs text-muted-foreground whitespace-nowrap">{log.timestamp}</td>
                        <td className="p-4 font-medium text-xs">{log.user}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <span className={`h-2 w-2 rounded-full ${actionColors[log.type] || 'bg-gray-500'}`} />
                            <span className="text-xs font-medium">{log.action}</span>
                          </div>
                        </td>
                        <td className="p-4 text-muted-foreground text-xs hidden md:table-cell max-w-[200px] truncate">{log.detail}</td>
                        <td className="p-4 font-mono text-xs text-muted-foreground hidden lg:table-cell">{log.ip}</td>
                        <td className="p-4">
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            log.result === 'Éxito' ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'
                          }`}>
                            {log.result}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Mostrando {(currentPage - 1) * ITEMS_PER_PAGE + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, filteredLogs.length)} de {filteredLogs.length}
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
