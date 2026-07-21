'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Bell, Check, AlertTriangle, CheckCircle, Info, MailOpen, Trash2, ShoppingCart, Package, Settings, Loader2 } from 'lucide-react';

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  time?: string;
  read: boolean;
  created_at?: string;
}

const typeConfig: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  sale: { icon: ShoppingCart, color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'Ventas' },
  system: { icon: Settings, color: 'text-purple-500', bg: 'bg-purple-500/10', label: 'Sistema' },
  stock: { icon: Package, color: 'text-orange-500', bg: 'bg-orange-500/10', label: 'Stock' },
  success: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10', label: 'Éxito' },
  info: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'Info' },
  warning: { icon: AlertTriangle, color: 'text-yellow-500', bg: 'bg-yellow-500/10', label: 'Alerta' },
};

type FilterType = 'all' | 'unread' | 'sale' | 'system' | 'stock';

export default function ProviderNotificationsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<FilterType>('all');

  const { data: notificationsRes, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const { data } = await api.get('/notifications');
      return data;
    },
  });

  const notifications: Notification[] = notificationsRes?.data ?? notificationsRes ?? [];

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/notifications/${id}`, { read: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await api.patch('/notifications/read-all');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/notifications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.read;
    return n.type === filter;
  });

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Notificaciones">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground">
                {isLoading ? '...' : `${unreadCount} notificación${unreadCount !== 1 ? 'es' : ''} sin leer`}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => markAllReadMutation.mutate()} disabled={markAllReadMutation.isPending}>
              <MailOpen className="h-4 w-4 mr-2" />
              Marcar todas como leídas
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {([
              { key: 'all' as const, label: 'Todas' },
              { key: 'unread' as const, label: 'No leídas' },
              { key: 'sale' as const, label: 'Ventas' },
              { key: 'stock' as const, label: 'Stock' },
              { key: 'system' as const, label: 'Sistema' },
            ]).map((item) => (
              <Button key={item.key} variant={filter === item.key ? 'default' : 'outline'} size="sm" onClick={() => setFilter(item.key)}>
                {item.label}
              </Button>
            ))}
          </div>

          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-4 space-y-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
              ) : (
                <div className="divide-y">
                  {filteredNotifications.length === 0 ? (
                    <div className="py-12 text-center text-muted-foreground">No hay notificaciones</div>
                  ) : (
                    filteredNotifications.map((notification) => {
                      const config = typeConfig[notification.type] ?? typeConfig.info;
                      const Icon = config.icon;
                      return (
                        <div
                          key={notification.id}
                          className={`flex items-start gap-4 p-4 hover:bg-muted/50 transition-colors ${
                            !notification.read ? 'bg-muted/30' : ''
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-full ${config.bg} flex items-center justify-center flex-shrink-0`}>
                            <Icon className={`h-5 w-5 ${config.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className={`font-medium text-sm ${!notification.read ? 'font-semibold' : ''}`}>
                                {notification.title}
                              </h3>
                              {!notification.read && <span className="h-2 w-2 rounded-full bg-blue-500" />}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                            <p className="text-xs text-muted-foreground mt-2">
                              {notification.time ?? (notification.created_at ? new Date(notification.created_at).toLocaleString('es-AR') : '')}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {!notification.read && (
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => markReadMutation.mutate(notification.id)} disabled={markReadMutation.isPending}>
                                <Check className="h-4 w-4" />
                              </Button>
                            )}
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-red-500" onClick={() => deleteMutation.mutate(notification.id)} disabled={deleteMutation.isPending}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
