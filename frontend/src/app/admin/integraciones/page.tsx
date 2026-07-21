'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Link2, Check, Settings, CreditCard, Mail, Bell, MessageSquare, Shield, Database, Cloud, BarChart3, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthGuard } from '@/components/auth-guard';
import api from '@/lib/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Integration {
  id: string;
  name: string;
  description: string;
  status: 'Conectado' | 'Desconectado';
  category: string;
  lastSync?: string;
}

const iconMap: Record<string, React.ElementType> = {
  CreditCard,
  Mail,
  Bell,
  MessageSquare,
  Shield,
  Database,
  Cloud,
  BarChart3,
  Settings,
};

export default function AdminIntegracionesPage() {
  const [configModalIntegration, setConfigModalIntegration] = useState<Integration | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [secretKey, setSecretKey] = useState('');

  const queryClient = useQueryClient();

  const { data: integrations = [], isLoading } = useQuery<Integration[]>({
    queryKey: ['integrations'],
    queryFn: async () => {
      const res = await api.get('/integrations');
      return res.data?.data ?? res.data ?? [];
    },
  });

  const connectMutation = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: 'connect' | 'disconnect' }) => {
      await api.post(`/integrations/${id}/${action}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
    },
  });

  const configMutation = useMutation({
    mutationFn: async ({ id, config }: { id: string; config: { apiKey: string; secretKey: string } }) => {
      await api.put(`/integrations/${id}/config`, config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      setConfigModalIntegration(null);
      setApiKey('');
      setSecretKey('');
    },
  });

  const connected = integrations.filter((i) => i.status === 'Conectado').length;
  const categories = [...new Set(integrations.map((i) => i.category))];

  const getIcon = (name: string) => {
    return iconMap[name] || Settings;
  };

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
    <DashboardLayout title="Integraciones">
      <div className="space-y-6">
        <div className="bg-card border rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{connected}</span> de <span className="font-semibold text-foreground">{integrations.length}</span> integraciones conectadas
            </p>
          </div>
          <Button size="sm"><Link2 className="mr-1.5 h-4 w-4" />Explorar marketplace</Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          categories.map((category) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">{category}</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {integrations.filter((i) => i.category === category).map((integration) => {
                  const IconComponent = getIcon(integration.name);
                  return (
                    <div key={integration.id} className="bg-card border rounded-xl p-5 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                            <IconComponent className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm">{integration.name}</h4>
                            <p className="text-xs text-muted-foreground">{integration.description}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-1.5">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                            integration.status === 'Conectado' ? 'bg-green-500/10 text-green-600' : 'bg-gray-500/10 text-gray-500'
                          }`}>
                            {integration.status === 'Conectado' && <Check className="h-3 w-3" />}
                            {integration.status}
                          </span>
                          {integration.lastSync && (
                            <span className="text-xs text-muted-foreground hidden sm:inline">{integration.lastSync}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => setConfigModalIntegration(integration)}>
                          <Settings className="mr-1 h-3.5 w-3.5" />Configurar
                        </Button>
                        <Button
                          variant={integration.status === 'Conectado' ? 'destructive' : 'default'}
                          size="sm"
                          onClick={() => connectMutation.mutate({
                            id: integration.id,
                            action: integration.status === 'Conectado' ? 'disconnect' : 'connect',
                          })}
                          disabled={connectMutation.isPending}
                        >
                          {connectMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : (
                            integration.status === 'Conectado' ? 'Desconectar' : 'Conectar'
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      <Dialog open={!!configModalIntegration} onOpenChange={() => setConfigModalIntegration(null)}>
        <DialogContent>
          {configModalIntegration && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Configurar {configModalIntegration.name}
                </DialogTitle>
                <DialogDescription>Ajusta la configuración de esta integración</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input placeholder="Ingresa tu API key" type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Secret Key</Label>
                  <Input placeholder="Ingresa tu secret key" type="password" value={secretKey} onChange={(e) => setSecretKey(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Webhook URL</Label>
                  <Input placeholder="https://tu-dominio.com/webhook" readOnly />
                </div>
                <div className="flex gap-2 justify-end pt-2">
                  <Button variant="outline" onClick={() => setConfigModalIntegration(null)}>Cancelar</Button>
                  <Button
                    onClick={() => configMutation.mutate({ id: configModalIntegration.id, config: { apiKey, secretKey } })}
                    disabled={configMutation.isPending}
                  >
                    {configMutation.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                    Guardar configuración
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
    </AuthGuard>
  );
}
