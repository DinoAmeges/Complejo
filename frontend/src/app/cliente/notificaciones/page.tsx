'use client';

import React, { useState } from 'react';
import {
  Bell, Check, AlertTriangle, Info, CreditCard, GraduationCap, Trash2, MailOpen, Settings,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

const typeConfig: Record<string, { icon: any; color: string; bg: string }> = {
  payment: { icon: CreditCard, color: 'text-green-500', bg: 'bg-green-500/10' },
  subscription: { icon: Bell, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  course: { icon: GraduationCap, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  info: { icon: Info, color: 'text-gray-500', bg: 'bg-gray-500/10' },
  warning: { icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
};

type FilterType = 'all' | 'unread' | 'payment' | 'system';

export default function ClientNotificationsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<FilterType>('all');

  const { data: notificationsData, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const { data } = await api.get('/notifications');
      return data;
    },
  });

  const notifications = Array.isArray(notificationsData?.data) ? notificationsData.data : Array.isArray(notificationsData) ? notificationsData : [];

  const unreadCount = notifications.filter((n: any) => !n.read).length;

  const filteredNotifications = notifications.filter((n: any) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.read;
    if (filter === 'payment') return n.type === 'payment';
    if (filter === 'system') return n.type === 'info' || n.type === 'warning';
    return true;
  });

  const markAsRead = useMutation({
    mutationFn: async (id: string) => { await api.patch(`/notifications/${id}/read`); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllAsRead = useMutation({
    mutationFn: async () => { await api.patch('/notifications/read-all'); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const deleteNotification = useMutation({
    mutationFn: async (id: string) => { await api.delete(`/notifications/${id}`); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const filterButtons: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'Todas' },
    { value: 'unread', label: 'No leídas' },
    { value: 'payment', label: 'Pagos' },
    { value: 'system', label: 'Sistema' },
  ];

  if (isLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Notificaciones" sidebar="client">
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
      <DashboardLayout title="Notificaciones" sidebar="client">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total notificaciones" value={notifications.length} icon={Bell} color="text-blue-500" bgColor="bg-blue-500/10" />
            <StatCard title="Sin leer" value={unreadCount} icon={MailOpen} color="text-orange-500" bgColor="bg-orange-500/10" />
            <StatCard title="Pagos" value={notifications.filter((n: any) => n.type === 'payment').length} icon={CreditCard} color="text-green-500" bgColor="bg-green-500/10" />
            <StatCard title="Sistema" value={notifications.filter((n: any) => n.type === 'info' || n.type === 'warning').length} icon={Settings} color="text-purple-500" bgColor="bg-purple-500/10" />
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              {filterButtons.map((btn) => (
                <Button key={btn.value} variant={filter === btn.value ? 'default' : 'outline'} size="sm" onClick={() => setFilter(btn.value)}>
                  {btn.label}
                </Button>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={() => markAllAsRead.mutate()}>
              <MailOpen className="h-4 w-4 mr-2" />Marcar todas como leídas
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {filteredNotifications.length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground">No hay notificaciones</div>
                ) : (
                  filteredNotifications.map((notification: any) => {
                    const config = typeConfig[notification.type] || typeConfig.info;
                    const Icon = config.icon;
                    return (
                      <div key={notification.id} className={`flex items-start gap-4 p-4 hover:bg-muted/50 transition-colors ${!notification.read ? 'bg-muted/30' : ''}`}>
                        <div className={`w-10 h-10 rounded-full ${config.bg} flex items-center justify-center flex-shrink-0`}>
                          <Icon className={`h-5 w-5 ${config.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className={`font-medium text-sm ${!notification.read ? 'font-semibold' : ''}`}>{notification.title}</h3>
                            {!notification.read && <span className="h-2 w-2 rounded-full bg-blue-500" />}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                          <p className="text-xs text-muted-foreground mt-2">{notification.time || notification.createdAt}</p>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {!notification.read && (
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => markAsRead.mutate(notification.id)}>
                              <Check className="h-4 w-4" />
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-red-500" onClick={() => deleteNotification.mutate(notification.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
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
