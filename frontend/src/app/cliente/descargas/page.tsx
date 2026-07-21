'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Download, Search, FileText, Film, Music, Image, Archive, Clock, CheckCircle, AlertCircle, ExternalLink, RefreshCw,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { PageHeader } from '@/components/dashboard/page-header';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

const typeConfig: Record<string, { icon: any; color: string; bg: string }> = {
  video: { icon: Film, color: 'text-red-500', bg: 'bg-red-500/10' },
  audio: { icon: Music, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  document: { icon: FileText, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  archive: { icon: Archive, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  image: { icon: Image, color: 'text-green-500', bg: 'bg-green-500/10' },
};

const statusConfig: Record<string, { label: string; icon: any; color: string; bg: string }> = {
  available: { label: 'Disponible', icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10' },
  expired: { label: 'Expirado', icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10' },
  processing: { label: 'Procesando', icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
};

export default function DownloadsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const { data: filesData, isLoading } = useQuery({
    queryKey: ['files'],
    queryFn: async () => {
      const { data } = await api.get('/files');
      return data;
    },
  });

  const downloads = Array.isArray(filesData?.data) ? filesData.data : Array.isArray(filesData) ? filesData : [];

  const filteredDownloads = downloads.filter((d: any) => {
    const matchesSearch = (d.name || d.fileName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || d.type === filterType;
    return matchesSearch && matchesType;
  });

  const availableCount = downloads.filter((d: any) => (d.status || 'available') === 'available').length;

  if (isLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Mis Descargas" sidebar="client">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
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
      <DashboardLayout title="Mis Descargas" sidebar="client">
        <div className="space-y-6">
          <PageHeader
            title="Mis Descargas"
            description="Archivos descargables de tus cursos y suscripciones"
            breadcrumbs={[{ label: 'Inicio', href: '/cliente' }, { label: 'Descargas' }]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total archivos" value={downloads.length} icon={Download} color="text-blue-500" bgColor="bg-blue-500/10" />
            <StatCard title="Disponibles" value={availableCount} icon={CheckCircle} color="text-green-500" bgColor="bg-green-500/10" />
            <StatCard title="Expirados" value={downloads.filter((d: any) => d.status === 'expired').length} icon={AlertCircle} color="text-red-500" bgColor="bg-red-500/10" />
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Buscar archivos..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                </div>
                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-4 py-2 rounded-lg border bg-background text-sm">
                  <option value="all">Todos los tipos</option>
                  <option value="video">Videos</option>
                  <option value="audio">Audio</option>
                  <option value="document">Documentos</option>
                  <option value="archive">Archivos</option>
                  <option value="image">Imágenes</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Download className="h-5 w-5 text-primary" />
                <span>Archivos Disponibles</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredDownloads.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">No se encontraron archivos</div>
                ) : (
                  filteredDownloads.map((item: any, index: number) => {
                    const type = typeConfig[item.type] || typeConfig.document;
                    const status = statusConfig[item.status || 'available'] || statusConfig.available;
                    const TypeIcon = type.icon;
                    const StatusIcon = status.icon;
                    return (
                      <motion.div
                        key={item.id || index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border rounded-xl p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4">
                            <div className={`w-12 h-12 rounded-xl ${type.bg} flex items-center justify-center`}>
                              <TypeIcon className={`h-6 w-6 ${type.color}`} />
                            </div>
                            <div>
                              <h3 className="font-medium">{item.name || item.fileName || 'Archivo'}</h3>
                              <div className="flex items-center space-x-3 mt-1 text-sm text-muted-foreground">
                                <span>{item.format || item.mimeType || 'N/A'}</span>
                                {item.size && <><span>•</span><span>{item.size}</span></>}
                                {item.course && <><span>•</span><span>{item.course}</span></>}
                              </div>
                              <div className="flex items-center space-x-3 mt-2 text-xs text-muted-foreground">
                                {item.downloadDate && (
                                  <span className="flex items-center">
                                    <Clock className="h-3 w-3 mr-1" />Descargado: {item.downloadDate}
                                  </span>
                                )}
                                <span className={`flex items-center ${status.color}`}>
                                  <StatusIcon className="h-3 w-3 mr-1" />{status.label}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {(item.status || 'available') === 'available' ? (
                              <Button size="sm">
                                <Download className="h-4 w-4 mr-1" />Descargar
                              </Button>
                            ) : (item.status || 'available') === 'expired' ? (
                              <Button variant="outline" size="sm">
                                <RefreshCw className="h-4 w-4 mr-1" />Renovar
                              </Button>
                            ) : (
                              <Button variant="outline" size="sm" disabled>
                                <Clock className="h-4 w-4 mr-1" />Procesando
                              </Button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
