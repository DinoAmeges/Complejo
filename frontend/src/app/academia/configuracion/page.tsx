'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  Save,
  Bell,
  CreditCard,
  Building,
  Mail,
  Globe,
  Shield,
  Loader2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api, { getApiError } from '@/lib/api';

interface ConfigData {
  [key: string]: any;
}

export default function ConfiguracionPage() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const { data: config, isLoading } = useQuery({
    queryKey: ['academy-config'],
    queryFn: async () => {
      try {
        const { data } = await api.get('/config');
        return data?.data || data || {};
      } catch {
        return {};
      }
    },
  });

  const [academyName, setAcademyName] = useState('');
  const [description, setDescription] = useState('');
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [weeklyReports, setWeeklyReports] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('stripe');
  const [currency, setCurrency] = useState('USD');

  useEffect(() => {
    if (config) {
      setAcademyName(config.academy_name || config.academyName || '');
      setDescription(config.description || '');
      setEmailNotifications(config.email_notifications ?? config.emailNotifications ?? true);
      setPushNotifications(config.push_notifications ?? config.pushNotifications ?? true);
      setWeeklyReports(config.weekly_reports ?? config.weeklyReports ?? false);
      setPaymentMethod(config.payment_method || config.paymentMethod || 'stripe');
      setCurrency(config.currency || 'USD');
    }
  }, [config]);

  const saveConfigMutation = useMutation({
    mutationFn: async (updates: ConfigData) => {
      const entries = Object.entries(updates);
      const promises = entries.map(([key, value]) =>
        api.put(`/config/${key}`, { value }).catch(() =>
          api.patch(`/config`, { key, value })
        ).catch(() =>
          api.post('/config', { key, value })
        )
      );
      await Promise.allSettled(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academy-config'] });
      setSuccess('Configuración guardada correctamente');
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (err: any) => setError(getApiError(err)),
  });

  const handleSaveAll = () => {
    saveConfigMutation.mutate({
      academy_name: academyName,
      description,
      email_notifications: emailNotifications,
      push_notifications: pushNotifications,
      weekly_reports: weeklyReports,
      payment_method: paymentMethod,
      currency,
    });
  };

  return (
    <AuthGuard allowedRoles={['admin', 'employee']}>
      <DashboardLayout title="Configuración">
        <div className="space-y-6">
          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg text-sm">
              {error}
              <Button variant="ghost" size="sm" className="ml-2" onClick={() => setError(null)}>Cerrar</Button>
            </div>
          )}
          {success && (
            <div className="bg-green-500/10 border border-green-500/20 text-green-600 px-4 py-3 rounded-lg text-sm">
              {success}
            </div>
          )}

          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Building className="h-5 w-5 text-primary" />
                <CardTitle>Perfil de la Academia</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <div className="space-y-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-24 w-full" /></div>
              ) : (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nombre de la academia</label>
                    <Input value={academyName} onChange={(e) => setAcademyName(e.target.value)} placeholder="Nombre de tu academia" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Descripción</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full border rounded-lg px-3 py-2 text-sm bg-background min-h-[100px]"
                      placeholder="Describe tu academia"
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Bell className="h-5 w-5 text-primary" />
                <CardTitle>Notificaciones</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
              ) : (
                <>
                  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center space-x-3">
                      <Mail className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">Notificaciones por email</p>
                        <p className="text-xs text-muted-foreground">Recibe actualizaciones importantes por correo</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={emailNotifications} onChange={(e) => setEmailNotifications(e.target.checked)} className="sr-only peer" />
                      <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center space-x-3">
                      <Bell className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">Notificaciones push</p>
                        <p className="text-xs text-muted-foreground">Alertas en tiempo real en el navegador</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={pushNotifications} onChange={(e) => setPushNotifications(e.target.checked)} className="sr-only peer" />
                      <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center space-x-3">
                      <Globe className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">Reportes semanales</p>
                        <p className="text-xs text-muted-foreground">Resumen semanal de actividad de la academia</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={weeklyReports} onChange={(e) => setWeeklyReports(e.target.checked)} className="sr-only peer" />
                      <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5 text-primary" />
                <CardTitle>Configuración de Pagos</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <div className="space-y-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Método de pago</label>
                      <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm bg-background">
                        <option value="stripe">Stripe</option>
                        <option value="paypal">PayPal</option>
                        <option value="mercadopago">MercadoPago</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Moneda</label>
                      <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm bg-background">
                        <option value="USD">USD - Dólar Americano</option>
                        <option value="EUR">EUR - Euro</option>
                        <option value="ARS">ARS - Peso Argentino</option>
                        <option value="MXN">MXN - Peso Mexicano</option>
                      </select>
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center space-x-3">
                      <Shield className="h-5 w-5 text-green-500" />
                      <div>
                        <p className="font-medium text-sm">Conexión segura</p>
                        <p className="text-xs text-muted-foreground">Tus datos de pago están encriptados y seguros</p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSaveAll} disabled={saveConfigMutation.isPending || isLoading}>
              {saveConfigMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Guardar Configuración
            </Button>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
