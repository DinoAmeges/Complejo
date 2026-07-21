'use client';

import React, { useState } from 'react';
import {
  Award,
  Plus,
  Search,
  Eye,
  Download,
  FileText,
  Clock,
  CheckCircle,
  Loader2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

interface Certificate {
  id: string;
  student_name?: string;
  student?: string;
  course_name?: string;
  course?: string;
  issued_at?: string;
  date?: string;
  code?: string;
  certificate_code?: string;
  status: string;
}

const statusColors: Record<string, string> = {
  issued: 'bg-green-500/10 text-green-600',
  pending: 'bg-yellow-500/10 text-yellow-600',
};

const statusLabels: Record<string, string> = {
  issued: 'Emitido',
  pending: 'Pendiente',
};

export default function CertificadosPage() {
  const [search, setSearch] = useState('');

  const { data: certificates, isLoading } = useQuery({
    queryKey: ['academy-certificates'],
    queryFn: async () => {
      try {
        const { data } = await api.get('/academy/certificates');
        return Array.isArray(data) ? data : data.data || [];
      } catch {
        return [];
      }
    },
  });

  const list = certificates || [];
  const filtered = list.filter((cert: Certificate) =>
    (cert.student_name || cert.student || '').toLowerCase().includes(search.toLowerCase()) ||
    (cert.course_name || cert.course || '').toLowerCase().includes(search.toLowerCase())
  );

  const issuedCount = filtered.filter((c: Certificate) => c.status === 'issued').length;
  const pendingCount = filtered.filter((c: Certificate) => c.status === 'pending').length;

  return (
    <AuthGuard allowedRoles={['admin', 'employee']}>
      <DashboardLayout title="Certificados">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><Skeleton className="h-20 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Total" value={String(filtered.length)} icon={Award} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Emitidos" value={String(issuedCount)} icon={Award} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Pendientes" value={String(pendingCount)} icon={Clock} color="text-yellow-500" bgColor="bg-yellow-500/10" />
                <StatCard title="Plantillas" value="1" icon={FileText} color="text-purple-500" bgColor="bg-purple-500/10" />
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar certificados..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
          </div>

          <div className="bg-card border rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Estudiante</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Curso</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Fecha</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Código</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Estado</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={6} className="p-4"><Skeleton className="h-12 w-full" /></td></tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">
                    {list.length === 0 ? 'No hay certificados disponibles. Los certificados se generan al completar un curso.' : 'No se encontraron certificados'}
                  </td></tr>
                ) : (
                  filtered.map((cert: Certificate) => {
                    const studentName = cert.student_name || cert.student || '—';
                    return (
                      <tr key={cert.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-sm font-medium text-primary">
                                {studentName.split(' ').map((n: string) => n[0]).join('')}
                              </span>
                            </div>
                            <span className="font-medium text-sm">{studentName}</span>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">{cert.course_name || cert.course || '—'}</td>
                        <td className="p-4 text-sm">{cert.issued_at || cert.date || '—'}</td>
                        <td className="p-4 text-sm font-mono text-muted-foreground">{cert.code || cert.certificate_code || '—'}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[cert.status] || ''}`}>
                            {statusLabels[cert.status] || cert.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center space-x-1">
                            <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="sm"><Download className="h-4 w-4" /></Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
