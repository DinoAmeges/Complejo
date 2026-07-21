'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Lock, Eye, EyeOff, Smartphone, CheckCircle, Save, LogOut, Globe, Monitor,
  Laptop, Tablet, MapPin, Clock, Activity, ChevronDown, ChevronUp,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { PageHeader } from '@/components/dashboard/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useAuthStore } from '@/lib/auth-store';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

const DeviceIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'desktop': return <Monitor className="h-5 w-5" />;
    case 'mobile': return <Smartphone className="h-5 w-5" />;
    case 'tablet': return <Tablet className="h-5 w-5" />;
    default: return <Laptop className="h-5 w-5" />;
  }
};

const StrengthIndicator = ({ password }: { password: string }) => {
  const getStrength = () => {
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };
  const strength = getStrength();
  const requirements = [
    { met: password.length >= 8, label: 'Mínimo 8 caracteres' },
    { met: /[A-Z]/.test(password), label: 'Una letra mayúscula' },
    { met: /[a-z]/.test(password), label: 'Una letra minúscula' },
    { met: /[0-9]/.test(password), label: 'Un número' },
    { met: /[^A-Za-z0-9]/.test(password), label: 'Un carácter especial' },
  ];
  const strengthLabel = ['Muy débil', 'Débil', 'Regular', 'Buena', 'Fuerte', 'Muy fuerte'];
  const strengthColor = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-lime-500', 'bg-green-500', 'bg-emerald-500'];
  if (password.length === 0) return null;
  return (
    <div className="space-y-3 mt-3">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Fortaleza:</span>
        <span className="text-sm font-medium">{strengthLabel[strength]}</span>
        <div className="flex gap-1 ml-auto">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={`h-1.5 w-6 rounded-full transition-colors ${i < strength ? strengthColor[strength] : 'bg-muted'}`} />
          ))}
        </div>
      </div>
      <div className="space-y-1.5">
        {requirements.map((req, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <div className={`w-4 h-4 rounded-full flex items-center justify-center ${req.met ? 'bg-green-500/20 text-green-500' : 'bg-muted text-muted-foreground'}`}>
              {req.met && <CheckCircle className="h-3 w-3" />}
            </div>
            <span className={req.met ? 'text-foreground' : 'text-muted-foreground'}>{req.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function SecurityPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showAllActivity, setShowAllActivity] = useState(false);

  useEffect(() => {
    if (user) setTwoFactorEnabled(user.twoFactorEnabled || false);
  }, [user]);

  const { data: sessionsData, isLoading: sessionsLoading } = useQuery({
    queryKey: ['auth', 'sessions'],
    queryFn: async () => {
      const { data } = await api.get('/auth/sessions');
      return data;
    },
  });

  const { data: activityData, isLoading: activityLoading } = useQuery({
    queryKey: ['auth', 'activity'],
    queryFn: async () => {
      const { data } = await api.get('/auth/activity');
      return data;
    },
  });

  const sessions = Array.isArray(sessionsData?.data) ? sessionsData.data : Array.isArray(sessionsData) ? sessionsData : [];
  const activityLog = Array.isArray(activityData?.data) ? activityData.data : Array.isArray(activityData) ? activityData : [];

  const changePassword = useMutation({
    mutationFn: async (payload: { currentPassword: string; newPassword: string; confirmPassword: string }) => {
      const { data } = await api.put('/auth/change-password', payload);
      return data;
    },
    onSuccess: () => {
      setShowPasswordForm(false);
      setPasswords({ current: '', new: '', confirm: '' });
      showToast('Contraseña actualizada exitosamente');
    },
    onError: () => showToast('Error al cambiar contraseña', 'error'),
  });

  const enable2FA = useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/auth/2fa/enable');
      return data;
    },
    onSuccess: () => {
      setTwoFactorEnabled(true);
      setShow2FASetup(false);
      showToast('2FA activado exitosamente');
      queryClient.invalidateQueries({ queryKey: ['auth', 'profile'] });
    },
    onError: () => showToast('Error al activar 2FA', 'error'),
  });

  const revokeSession = useMutation({
    mutationFn: async (id: string) => { await api.delete(`/auth/sessions/${id}`); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'sessions'] });
      showToast('Sesión cerrada exitosamente');
    },
  });

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handlePasswordChange = () => {
    if (passwords.new !== passwords.confirm) {
      showToast('Las contraseñas no coinciden', 'error');
      return;
    }
    changePassword.mutate({ currentPassword: passwords.current, newPassword: passwords.new, confirmPassword: passwords.confirm });
  };

  const handleToggle2FA = () => {
    if (twoFactorEnabled) {
      setTwoFactorEnabled(false);
      showToast('2FA desactivado');
    } else {
      setShow2FASetup(true);
    }
  };

  if (sessionsLoading || activityLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Seguridad" sidebar="client">
          <div className="space-y-6 max-w-3xl">
            <Skeleton className="h-12 w-64" />
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-xl" />
            ))}
          </div>
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Seguridad" sidebar="client">
        <div className="space-y-6 max-w-3xl">
          <PageHeader title="Seguridad de la Cuenta" description="Gestiona la configuración de seguridad de tu cuenta" breadcrumbs={[{ label: 'Inicio', href: '/cliente' }, { label: 'Seguridad' }]} />

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Lock className="h-5 w-5 text-primary" />
                  <span>Contraseña</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!showPasswordForm ? (
                  <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/30">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Lock className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">Contraseña</p>
                        <p className="text-sm text-muted-foreground">••••••••••••</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setShowPasswordForm(true)}>
                      <Lock className="h-4 w-4 mr-1" />Cambiar contraseña
                    </Button>
                  </div>
                ) : (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-lg border border-primary/20 bg-primary/5 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Contraseña Actual</Label>
                      <div className="relative">
                        <Input id="currentPassword" type={showCurrentPassword ? 'text' : 'password'} value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} placeholder="••••••••" />
                        <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                          {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">Nueva Contraseña</Label>
                      <div className="relative">
                        <Input id="newPassword" type={showNewPassword ? 'text' : 'password'} value={passwords.new} onChange={(e) => setPasswords({ ...passwords, new: e.target.value })} placeholder="••••••••" />
                        <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                          {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      <StrengthIndicator password={passwords.new} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirmar Nueva Contraseña</Label>
                      <Input id="confirmPassword" type="password" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} placeholder="••••••••" />
                      {passwords.confirm && passwords.new !== passwords.confirm && <p className="text-xs text-red-500">Las contraseñas no coinciden</p>}
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handlePasswordChange} disabled={changePassword.isPending}>
                        <Save className="h-4 w-4 mr-1" />{changePassword.isPending ? 'Actualizando...' : 'Actualizar Contraseña'}
                      </Button>
                      <Button variant="ghost" onClick={() => { setShowPasswordForm(false); setPasswords({ current: '', new: '', confirm: '' }); }}>Cancelar</Button>
                    </div>
                  </motion.div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Smartphone className="h-5 w-5 text-primary" />
                  <span>Autenticación en Dos Factores (2FA)</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${twoFactorEnabled ? 'bg-green-500/10' : 'bg-muted'}`}>
                      <Shield className={`h-6 w-6 ${twoFactorEnabled ? 'text-green-500' : 'text-muted-foreground'}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">Autenticación en dos pasos</p>
                        <Badge variant={twoFactorEnabled ? 'success' : 'secondary'}>{twoFactorEnabled ? 'Activado' : 'Desactivado'}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{twoFactorEnabled ? 'Tu cuenta tiene una capa extra de protección' : 'Añade una capa extra de seguridad a tu cuenta'}</p>
                    </div>
                  </div>
                  <button onClick={handleToggle2FA} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${twoFactorEnabled ? 'bg-green-500' : 'bg-muted'}`}>
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${twoFactorEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>

                <AnimatePresence>
                  {show2FASetup && !twoFactorEnabled && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <div className="p-6 rounded-lg border border-primary/20 bg-primary/5 space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="otpCode">Código de verificación</Label>
                          <Input id="otpCode" placeholder="000000" maxLength={6} value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))} className="text-center text-lg tracking-[0.5em] font-mono" />
                        </div>
                        <div className="flex gap-2">
                          <Button onClick={() => enable2FA.mutate()} disabled={otpCode.length !== 6 || enable2FA.isPending}>
                            <CheckCircle className="h-4 w-4 mr-1" />{enable2FA.isPending ? 'Activando...' : 'Verificar y Activar'}
                          </Button>
                          <Button variant="ghost" onClick={() => { setShow2FASetup(false); setOtpCode(''); }}>Cancelar</Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <Laptop className="h-5 w-5 text-primary" />
                    <span>Sesiones Activas</span>
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {sessions.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">No hay sesiones activas</div>
                  ) : (
                    sessions.map((session: any) => (
                      <div key={session.id} className={`p-4 rounded-lg border ${session.isCurrent ? 'border-primary/20 bg-primary/5' : ''}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${session.isCurrent ? 'bg-primary/10' : 'bg-muted'}`}>
                              <DeviceIcon type={session.type || 'desktop'} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-medium">{session.device || 'Dispositivo'}</p>
                                {session.isCurrent && <Badge variant="success" dot>Sesión actual</Badge>}
                              </div>
                              <p className="text-sm text-muted-foreground">{session.browser || ''} · {session.os || ''}</p>
                              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                {session.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{session.location}</span>}
                                {session.ip && <span className="flex items-center gap-1"><Globe className="h-3 w-3" />{session.ip}</span>}
                                {session.lastActive && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{session.lastActive}</span>}
                              </div>
                            </div>
                          </div>
                          {!session.isCurrent && (
                            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-500/10" onClick={() => revokeSession.mutate(session.id)}>
                              <LogOut className="h-4 w-4 mr-1" />Cerrar sesión
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5 text-primary" />
                  <span>Historial de Actividad</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(showAllActivity ? activityLog : activityLog.slice(0, 5)).map((log: any) => (
                    <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{log.action}</p>
                        <p className="text-sm text-muted-foreground">{log.description}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span>{log.date}</span>
                          {log.ip && <><span>·</span><span>{log.ip}</span></>}
                          {log.location && <><span>·</span><span>{log.location}</span></>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {activityLog.length > 5 && (
                  <Button variant="ghost" className="w-full mt-4" onClick={() => setShowAllActivity(!showAllActivity)}>
                    {showAllActivity ? <><ChevronUp className="h-4 w-4 mr-1" />Mostrar menos</> : <><ChevronDown className="h-4 w-4 mr-1" />Ver todo ({activityLog.length})</>}
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <AnimatePresence>
          {toast && (
            <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
              className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 ${toast.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
              {toast.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <Activity className="h-5 w-5" />}
              <span className="font-medium">{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </DashboardLayout>
    </AuthGuard>
  );
}
