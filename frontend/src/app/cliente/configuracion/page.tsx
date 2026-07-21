'use client';

import React, { useState, useEffect } from 'react';
import { User, Bell, Shield, Save, Eye, EyeOff, Smartphone, AlertTriangle, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useAuthStore } from '@/lib/auth-store';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export default function ClientConfigPage() {
  const queryClient = useQueryClient();
  const storeUser = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.setUser);
  const [showPassword, setShowPassword] = useState(false);

  const { data: profileData, isLoading } = useQuery({
    queryKey: ['auth', 'profile'],
    queryFn: async () => {
      const { data } = await api.get('/auth/profile');
      return data;
    },
  });

  const profileUser = profileData?.data || profileData;

  const [profile, setProfile] = useState({ firstName: '', lastName: '', email: '', phone: '' });
  const [notifications, setNotifications] = useState({
    newSubscription: true, paymentConfirmations: true, subscriptionExpiring: true, newCourses: false, promotions: false,
  });
  const [security, setSecurity] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [twoFactor, setTwoFactor] = useState(false);

  useEffect(() => {
    const u = profileUser || storeUser;
    if (u) {
      setProfile({ firstName: u.firstName || '', lastName: u.lastName || '', email: u.email || '', phone: u.phone || '' });
      setTwoFactor(u.twoFactorEnabled || false);
    }
  }, [profileUser, storeUser]);

  const { data: prefsData } = useQuery({
    queryKey: ['notifications', 'preferences'],
    queryFn: async () => {
      const { data } = await api.get('/notifications/preferences');
      return data;
    },
  });

  useEffect(() => {
    const prefs = prefsData?.data || prefsData;
    if (prefs?.categories) setNotifications((prev) => ({ ...prev, ...prefs.categories }));
  }, [prefsData]);

  const saveProfile = useMutation({
    mutationFn: async (payload: Record<string, string>) => {
      const { data } = await api.put('/auth/profile', payload);
      return data;
    },
    onSuccess: (data) => {
      const updated = data?.data || data;
      if (updated) updateUser({ ...storeUser!, ...updated });
      queryClient.invalidateQueries({ queryKey: ['auth', 'profile'] });
    },
  });

  const savePrefs = useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.put('/notifications/preferences', payload);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications', 'preferences'] }),
  });

  const changePassword = useMutation({
    mutationFn: async (payload: { currentPassword: string; newPassword: string; confirmPassword: string }) => {
      const { data } = await api.put('/auth/change-password', payload);
      return data;
    },
    onSuccess: () => setSecurity({ currentPassword: '', newPassword: '', confirmPassword: '' }),
  });

  const notificationLabels: Record<string, string> = {
    newSubscription: 'Nueva suscripción activada',
    paymentConfirmations: 'Confirmaciones de pago',
    subscriptionExpiring: 'Suscripción por vencer',
    newCourses: 'Nuevos cursos disponibles',
    promotions: 'Ofertas y promociones',
  };

  if (isLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Configuración" sidebar="client">
          <div className="space-y-6 max-w-3xl">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Configuración" sidebar="client">
        <div className="space-y-6 max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2"><User className="h-5 w-5" /><span>Mi Perfil</span></CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-10 w-10 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">{profile.firstName} {profile.lastName}</p>
                  <p className="text-sm text-muted-foreground">{profile.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Nombre</Label><Input value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} /></div>
                <div className="space-y-2"><Label>Apellido</Label><Input value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} /></div>
                <div className="space-y-2"><Label>Email</Label><Input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></div>
                <div className="space-y-2"><Label>Teléfono</Label><Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></div>
              </div>
              <Button onClick={() => saveProfile.mutate(profile)} disabled={saveProfile.isPending}>
                <Save className="h-4 w-4 mr-2" />{saveProfile.isPending ? 'Guardando...' : 'Guardar Perfil'}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2"><Bell className="h-5 w-5" /><span>Preferencias de Notificación</span></CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between py-2">
                  <span className="text-sm">{notificationLabels[key]}</span>
                  <button onClick={() => setNotifications({ ...notifications, [key]: !value })} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${value ? 'bg-primary' : 'bg-muted'}`}>
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${value ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              ))}
              <Button onClick={() => savePrefs.mutate({ categories: notifications })} disabled={savePrefs.isPending}>
                <Save className="h-4 w-4 mr-2" />{savePrefs.isPending ? 'Guardando...' : 'Guardar Preferencias'}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2"><Shield className="h-5 w-5" /><span>Seguridad</span></CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Contraseña Actual</Label>
                <div className="relative">
                  <Input type={showPassword ? 'text' : 'password'} value={security.currentPassword} onChange={(e) => setSecurity({ ...security, currentPassword: e.target.value })} placeholder="••••••••" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2"><Label>Nueva Contraseña</Label><Input type="password" value={security.newPassword} onChange={(e) => setSecurity({ ...security, newPassword: e.target.value })} placeholder="••••••••" /></div>
              <div className="space-y-2"><Label>Confirmar Nueva Contraseña</Label><Input type="password" value={security.confirmPassword} onChange={(e) => setSecurity({ ...security, confirmPassword: e.target.value })} placeholder="••••••••" /></div>
              <Button onClick={() => changePassword.mutate(security)} disabled={changePassword.isPending}>
                <Save className="h-4 w-4 mr-2" />{changePassword.isPending ? 'Guardando...' : 'Guardar Seguridad'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
