'use client';

import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Users, UserCheck, Clock, Shield, Plus, Search, Eye, Edit, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthGuard } from '@/components/auth-guard';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import api from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  type: 'Interno' | 'Externo';
  status: 'Activo' | 'Inactivo' | 'En turno';
  permissionPending: boolean;
}

const statusColors: Record<string, string> = {
  Activo: 'bg-green-500/10 text-green-600',
  Inactivo: 'bg-gray-500/10 text-gray-500',
  'En turno': 'bg-blue-500/10 text-blue-600',
};

export default function AdminEmpleadosPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('Todos');

  const queryClient = useQueryClient();

  const { data: employees = [], isLoading } = useQuery<Employee[]>({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await api.get('/users');
      return res.data?.data ?? res.data ?? [];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch =
        emp.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.role?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'Todos' || emp.type === filterType;
      return matchesSearch && matchesType;
    });
  }, [employees, searchQuery, filterType]);

  const activeCount = employees.filter((e) => e.status === 'Activo').length;
  const onDutyCount = employees.filter((e) => e.status === 'En turno').length;
  const pendingPermCount = employees.filter((e) => e.permissionPending).length;

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
    <DashboardLayout title="Gestión de Empleados">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total empleados" value={employees.length} icon={Users} color="text-blue-600" bgColor="bg-blue-500/10" change={2} trend="up" />
          <StatCard title="Activos" value={activeCount} icon={UserCheck} color="text-green-600" bgColor="bg-green-500/10" change={1} trend="up" />
          <StatCard title="En turno" value={onDutyCount} icon={Clock} color="text-violet-600" bgColor="bg-violet-500/10" change={0} trend="up" />
          <StatCard title="Permisos pendientes" value={pendingPermCount} icon={Shield} color="text-amber-600" bgColor="bg-amber-500/10" change={1} trend="up" />
        </div>

        <div className="bg-card border rounded-xl p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar empleados..."
                  className="pl-9 h-9 w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select
                className="h-9 rounded-lg border bg-background px-3 text-sm"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option>Todos</option>
                <option>Interno</option>
                <option>Externo</option>
              </select>
            </div>
            <Button size="sm">
              <Plus className="mr-1.5 h-4 w-4" />Agregar empleado
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredEmployees.map((emp) => (
              <div key={emp.id} className="bg-card border rounded-xl p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-sm font-medium">
                        {emp.name?.split(' ').map((n) => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-semibold">{emp.name}</h4>
                      <p className="text-xs text-muted-foreground">{emp.role}</p>
                    </div>
                  </div>
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${statusColors[emp.status]}`}>
                    {emp.status}
                  </span>
                </div>
                <div className="space-y-2 text-sm text-muted-foreground mb-4">
                  <p>{emp.email}</p>
                  <p className="flex items-center gap-2">
                    <span className="inline-flex px-1.5 py-0.5 rounded text-xs font-medium bg-muted">{emp.department}</span>
                    <span className={`inline-flex px-1.5 py-0.5 rounded text-xs font-medium ${emp.type === 'Interno' ? 'bg-blue-500/10 text-blue-600' : 'bg-amber-500/10 text-amber-600'}`}>
                      {emp.type}
                    </span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1"><Eye className="mr-1 h-3.5 w-3.5" />Ver</Button>
                  <Button variant="outline" size="sm"><Edit className="h-3.5 w-3.5" /></Button>
                  <Button variant="ghost" size="sm" className="text-red-500" onClick={() => deleteMutation.mutate(emp.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
    </AuthGuard>
  );
}
