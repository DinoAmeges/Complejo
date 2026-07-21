'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { User, Bell, Key, Save, Eye, EyeOff, Copy, RefreshCw, Check, CreditCard, AlertTriangle, Users, Briefcase, Camera, Loader2 } from 'lucide-react';

type ProviderType = 'interno' | 'externo';

export default function ProviderConfigPage() {
  const queryClient = useQueryClient();
  const [showApiKey, setShowApiKey] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: configRes, isLoading } = useQuery({
    queryKey: ['config'],
    queryFn: async () => {
      const { data } = await api.get('/config');
      return data;
    },
  });

  const configData = configRes?.data ?? configRes ?? {};

  const [profile, setProfile] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    empresa: '',
  });

  const [payment, setPayment] = useState({
    method: 'bank',
    cbu: '',
    alias: '',
  });

  const [notifications, setNotifications] = useState({
    newSale: true,
    expiringAccounts: true,
    lowStock: true,
    weeklyReport: false,
    marketingEmails: false,
  });

  const [providerType, setProviderType] = useState<ProviderType>('externo');
  const apiKey = configData.apiKey ?? '';

  const [initialized, setInitialized] = useState(false);
  if (configData && !initialized) {
    setProfile({
      nombre: configData.nombre ?? configData.firstName ?? '',
      apellido: configData.apellido ?? configData.lastName ?? '',
      email: configData.email ?? '',
      telefono: configData.telefono ?? configData.phone ?? '',
      empresa: configData.empresa ?? configData.company ?? '',
    });
    setPayment({
      method: configData.paymentMethod ?? 'bank',
      cbu: configData.cbu ?? '',
      alias: configData.alias ?? '',
    });
    if (configData.notifications) {
      setNotifications(configData.notifications);
    }
    if (configData.providerType) {
      setProviderType(configData.providerType);
    }
    setInitialized(true);
  }

  const updateConfigMutation = useMutation({
    mutationFn: async ({ section, payload }: { section: string; payload: Record<string, unknown> }) => {
      await api.put(`/config/${section}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['config'] });
    },
  });

  const handleCopyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Configuración">
        <div className="space-y-6 max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" />Perfil</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {isLoading ? (
                <div className="space-y-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : (
                <>
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
                        <User className="h-10 w-10 text-muted-foreground" />
                      </div>
                      <button className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                        <Camera className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div>
                      <p className="font-medium">{profile.nombre} {profile.apellido}</p>
                      <p className="text-sm text-muted-foreground">{profile.email}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Tipo de Proveedor</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => setProviderType('interno')} className={`flex items-center gap-3 p-4 rounded-lg border transition-colors ${providerType === 'interno' ? 'border-primary bg-primary/5' : 'border-muted hover:bg-muted/50'}`}>
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${providerType === 'interno' ? 'bg-primary/10' : 'bg-muted'}`}>
                          <Briefcase className={`h-5 w-5 ${providerType === 'interno' ? 'text-primary' : 'text-muted-foreground'}`} />
                        </div>
                        <div className="text-left">
                          <p className="font-medium text-sm">Interno</p>
                          <p className="text-xs text-muted-foreground">Empleado de la empresa</p>
                        </div>
                      </button>
                      <button onClick={() => setProviderType('externo')} className={`flex items-center gap-3 p-4 rounded-lg border transition-colors ${providerType === 'externo' ? 'border-primary bg-primary/5' : 'border-muted hover:bg-muted/50'}`}>
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${providerType === 'externo' ? 'bg-primary/10' : 'bg-muted'}`}>
                          <Users className={`h-5 w-5 ${providerType === 'externo' ? 'text-primary' : 'text-muted-foreground'}`} />
                        </div>
                        <div className="text-left">
                          <p className="font-medium text-sm">Externo</p>
                          <p className="text-xs text-muted-foreground">Freelancer / Socio</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Nombre</Label>
                      <Input value={profile.nombre} onChange={(e) => setProfile({ ...profile, nombre: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>Apellido</Label>
                      <Input value={profile.apellido} onChange={(e) => setProfile({ ...profile, apellido: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>Teléfono</Label>
                      <Input value={profile.telefono} onChange={(e) => setProfile({ ...profile, telefono: e.target.value })} />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Empresa</Label>
                      <Input value={profile.empresa} onChange={(e) => setProfile({ ...profile, empresa: e.target.value })} />
                    </div>
                  </div>
                  <Button onClick={() => updateConfigMutation.mutate({ section: 'profile', payload: { ...profile, providerType } })} disabled={updateConfigMutation.isPending}>
                    {updateConfigMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                    Guardar Perfil
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" />Preferencias de Pago</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Método de pago predeterminado</Label>
                <select value={payment.method} onChange={(e) => setPayment({ ...payment, method: e.target.value })} className="w-full px-3 py-2 rounded-lg border bg-background text-sm">
                  <option value="bank">Transferencia bancaria</option>
                  <option value="mp">Mercado Pago</option>
                </select>
              </div>
              {payment.method === 'bank' && (
                <div className="space-y-2">
                  <Label>CBU / CVU</Label>
                  <Input value={payment.cbu} onChange={(e) => setPayment({ ...payment, cbu: e.target.value })} placeholder="0000000000000000000000" />
                </div>
              )}
              <div className="space-y-2">
                <Label>Alias</Label>
                <Input value={payment.alias} onChange={(e) => setPayment({ ...payment, alias: e.target.value })} placeholder="mi.alias.mp" />
              </div>
              <Button onClick={() => updateConfigMutation.mutate({ section: 'payment', payload: payment as any })} disabled={updateConfigMutation.isPending}>
                <Save className="h-4 w-4 mr-2" />Guardar Preferencias
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5" />Preferencias de Notificación</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(notifications).map(([key, value]) => {
                const labels: Record<string, string> = {
                  newSale: 'Nueva venta realizada',
                  expiringAccounts: 'Cuentas por vencer',
                  lowStock: 'Stock bajo',
                  weeklyReport: 'Reporte semanal',
                  marketingEmails: 'Emails de marketing',
                };
                return (
                  <div key={key} className="flex items-center justify-between py-2">
                    <span className="text-sm">{labels[key]}</span>
                    <button
                      onClick={() => setNotifications({ ...notifications, [key]: !value })}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${value ? 'bg-primary' : 'bg-muted'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${value ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                );
              })}
              <Button onClick={() => updateConfigMutation.mutate({ section: 'notifications', payload: notifications as any })} disabled={updateConfigMutation.isPending}>
                <Save className="h-4 w-4 mr-2" />Guardar Preferencias
              </Button>
            </CardContent>
          </Card>

          {apiKey && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Key className="h-5 w-5" />API Keys</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Tu API Key</Label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Input type={showApiKey ? 'text' : 'password'} value={apiKey} readOnly className="pr-10 font-mono" />
                      <button type="button" onClick={() => setShowApiKey(!showApiKey)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleCopyKey}>
                      {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Nunca compartas tu API key. Si sospechas que ha sido comprometida, regenerarla inmediatamente.
                  </p>
                </div>
                <Button variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Regenerar API Key
                </Button>
              </CardContent>
            </Card>
          )}

          <Card className="border-red-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-500"><AlertTriangle className="h-5 w-5" />Zona de Peligro</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-red-500/5 border border-red-500/20">
                <div>
                  <p className="font-medium">Desactivar cuenta</p>
                  <p className="text-sm text-muted-foreground">Tu cuenta será desactivada y no podrás recibir ventas.</p>
                </div>
                <Button variant="destructive" size="sm">Desactivar</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
