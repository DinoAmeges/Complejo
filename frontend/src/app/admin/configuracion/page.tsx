'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Settings, Globe, Mail, CreditCard, Shield, Bell, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AuthGuard } from '@/components/auth-guard';
import api from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface ConfigData {
  [key: string]: any;
}

export default function AdminConfiguracionPage() {
  const queryClient = useQueryClient();

  const { data: config, isLoading } = useQuery<ConfigData>({
    queryKey: ['config'],
    queryFn: async () => {
      const res = await api.get('/config');
      return res.data?.data ?? res.data ?? {};
    },
  });

  const [companyName, setCompanyName] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [smsNotifs, setSmsNotifs] = useState(false);
  const [weeklyReport, setWeeklyReport] = useState(true);
  const [twoFactor, setTwoFactor] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('30');
  const [ipWhitelist, setIpWhitelist] = useState('');
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (config) {
      setCompanyName(config.companyName || config.company_name || 'Complejo Alfa');
      setCompanyEmail(config.companyEmail || config.company_email || 'soporte@complejoalfa.com');
      setCompanyPhone(config.companyPhone || config.company_phone || '+51 1 234-5678');
      setCompanyAddress(config.companyAddress || config.company_address || 'Av. Principal 123, Lima, Perú');
      setCurrency(config.currency || 'USD');
      setEmailNotifs(config.emailNotifs ?? config.email_notifs ?? true);
      setPushNotifs(config.pushNotifs ?? config.push_notifs ?? true);
      setSmsNotifs(config.smsNotifs ?? config.sms_notifs ?? false);
      setWeeklyReport(config.weeklyReport ?? config.weekly_report ?? true);
      setTwoFactor(config.twoFactor ?? config.two_factor ?? true);
      setSessionTimeout(String(config.sessionTimeout ?? config.session_timeout ?? '30'));
      setIpWhitelist(config.ipWhitelist ?? config.ip_whitelist ?? '');
    }
  }, [config]);

  const saveMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: any }) => {
      await api.put(`/config/${key}`, { value });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['config'] });
    },
  });

  const handleSaveGeneral = async () => {
    const updates = [
      { key: 'companyName', value: companyName },
      { key: 'companyEmail', value: companyEmail },
      { key: 'companyPhone', value: companyPhone },
      { key: 'companyAddress', value: companyAddress },
      { key: 'currency', value: currency },
    ];
    for (const u of updates) {
      await saveMutation.mutateAsync(u);
    }
    setSaveSuccess('general');
    setTimeout(() => setSaveSuccess(null), 3000);
  };

  const handleSaveNotifications = async () => {
    const updates = [
      { key: 'emailNotifs', value: emailNotifs },
      { key: 'pushNotifs', value: pushNotifs },
      { key: 'smsNotifs', value: smsNotifs },
      { key: 'weeklyReport', value: weeklyReport },
    ];
    for (const u of updates) {
      await saveMutation.mutateAsync(u);
    }
    setSaveSuccess('notifications');
    setTimeout(() => setSaveSuccess(null), 3000);
  };

  const handleSaveSecurity = async () => {
    const updates = [
      { key: 'twoFactor', value: twoFactor },
      { key: 'sessionTimeout', value: parseInt(sessionTimeout) },
      { key: 'ipWhitelist', value: ipWhitelist },
    ];
    for (const u of updates) {
      await saveMutation.mutateAsync(u);
    }
    setSaveSuccess('security');
    setTimeout(() => setSaveSuccess(null), 3000);
  };

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
    <DashboardLayout title="Configuración">
      <div className="space-y-6 max-w-4xl">
        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Globe className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Configuración general</CardTitle>
                  <p className="text-xs text-muted-foreground">Datos de la empresa y preferencias generales</p>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-w-lg">
                  <div className="space-y-2">
                    <Label>Nombre de la empresa</Label>
                    <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Email de contacto</Label>
                    <Input type="email" value={companyEmail} onChange={(e) => setCompanyEmail(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Teléfono</Label>
                      <Input value={companyPhone} onChange={(e) => setCompanyPhone(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Moneda</Label>
                      <select
                        className="flex h-10 w-full rounded-lg border bg-background px-3 py-2 text-sm"
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                      >
                        <option>USD</option>
                        <option>EUR</option>
                        <option>PEN</option>
                        <option>ARS</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Dirección</Label>
                    <Input value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} />
                  </div>
                  <Button onClick={handleSaveGeneral} disabled={saveMutation.isPending}>
                    {saveMutation.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Save className="mr-1.5 h-4 w-4" />}
                    {saveSuccess === 'general' ? 'Guardado!' : 'Guardar cambios'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                  <Bell className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <CardTitle className="text-base">Preferencias de notificación</CardTitle>
                  <p className="text-xs text-muted-foreground">Configura cómo y cuándo recibir notificaciones</p>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-w-lg">
                  {[
                    { label: 'Notificaciones por email', desc: 'Recibir alertas importantes por correo electrónico', value: emailNotifs, onChange: setEmailNotifs },
                    { label: 'Notificaciones push', desc: 'Notificaciones en tiempo real en el navegador', value: pushNotifs, onChange: setPushNotifs },
                    { label: 'Notificaciones SMS', desc: 'Alertas críticas por mensaje de texto', value: smsNotifs, onChange: setSmsNotifs },
                    { label: 'Reporte semanal', desc: 'Resumen semanal de actividad del sistema', value: weeklyReport, onChange: setWeeklyReport },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div>
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                      <button
                        onClick={() => item.onChange(!item.value)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${item.value ? 'bg-primary' : 'bg-muted'}`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${item.value ? 'translate-x-6' : 'translate-x-1'}`} />
                      </button>
                    </div>
                  ))}
                  <Button onClick={handleSaveNotifications} disabled={saveMutation.isPending}>
                    {saveMutation.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Save className="mr-1.5 h-4 w-4" />}
                    {saveSuccess === 'notifications' ? 'Guardado!' : 'Guardar preferencias'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10">
                  <Shield className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <CardTitle className="text-base">Seguridad</CardTitle>
                  <p className="text-xs text-muted-foreground">Configuración de autenticación y permisos</p>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-w-lg">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div>
                      <p className="text-sm font-medium">Autenticación de dos factores</p>
                      <p className="text-xs text-muted-foreground">Agregar una capa extra de seguridad</p>
                    </div>
                    <button
                      onClick={() => setTwoFactor(!twoFactor)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${twoFactor ? 'bg-primary' : 'bg-muted'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${twoFactor ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  <div className="space-y-2">
                    <Label>Tiempo de expiración de sesión (minutos)</Label>
                    <Input type="number" value={sessionTimeout} onChange={(e) => setSessionTimeout(e.target.value)} className="w-32" />
                  </div>
                  <div className="space-y-2">
                    <Label>Whitelist de IPs (una por línea)</Label>
                    <textarea
                      className="flex min-h-[60px] w-full rounded-lg border bg-background px-3 py-2 text-sm font-mono"
                      placeholder="192.168.1.0/24&#10;10.0.0.1"
                      value={ipWhitelist}
                      onChange={(e) => setIpWhitelist(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleSaveSecurity} disabled={saveMutation.isPending}>
                    {saveMutation.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Save className="mr-1.5 h-4 w-4" />}
                    {saveSuccess === 'security' ? 'Guardado!' : 'Guardar seguridad'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10">
                  <CreditCard className="h-5 w-5 text-violet-600" />
                </div>
                <div>
                  <CardTitle className="text-base">Plan de suscripción</CardTitle>
                  <p className="text-xs text-muted-foreground">Gestiona tu plan actual y opciones de facturación</p>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { plan: 'Básico', price: '$29/mes', features: ['500 clientes', '3 usuarios admin', 'Soporte email'], current: false },
                    { plan: 'Profesional', price: '$79/mes', features: ['5,000 clientes', '10 usuarios admin', 'Soporte prioritario', 'API acceso'], current: true },
                    { plan: 'Enterprise', price: '$199/mes', features: ['Clientes ilimitados', 'Usuarios ilimitados', 'Soporte 24/7', 'API + Webhooks', 'SLA garantizado'], current: false },
                  ].map((p) => (
                    <div
                      key={p.plan}
                      className={`border rounded-xl p-5 ${p.current ? 'border-primary ring-2 ring-primary/20' : ''}`}
                    >
                      {p.current && <span className="text-xs font-medium text-primary mb-2 block">Plan actual</span>}
                      <h4 className="font-semibold">{p.plan}</h4>
                      <p className="text-lg font-bold mt-1">{p.price}</p>
                      <ul className="mt-3 space-y-1">
                        {p.features.map((f) => (
                          <li key={f} className="text-xs text-muted-foreground">• {f}</li>
                        ))}
                      </ul>
                      <Button
                        variant={p.current ? 'outline' : 'default'}
                        size="sm"
                        className="w-full mt-4"
                        disabled={p.current}
                      >
                        {p.current ? 'Actual' : 'Cambiar'}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
    </AuthGuard>
  );
}
