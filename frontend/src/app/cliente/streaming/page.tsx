'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Tv,
  Play,
  Search,
  TrendingUp,
  ShoppingCart,
  Clock,
  Sparkles,
  Loader2,
  Check,
  X,
  AlertCircle,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { AuthGuard } from '@/components/auth-guard';
import { useToast } from '@/components/providers/toast-provider';
import api, { getApiError } from '@/lib/api';

interface StreamingServiceData {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo_url?: string;
  base_price: number;
  currency: string;
  duration_days: number;
  max_profiles: number;
  features: string[];
  is_active: boolean;
  sort_order: number;
}

const serviceColorMap: Record<string, string> = {
  netflix: 'from-red-500 to-red-600',
  disney: 'from-blue-500 to-blue-600',
  hbo: 'from-purple-500 to-purple-600',
  spotify: 'from-green-500 to-green-600',
  amazon: 'from-amber-500 to-orange-500',
  star: 'from-blue-600 to-blue-700',
  apple: 'from-gray-500 to-gray-600',
  youtube: 'from-red-600 to-red-700',
};

const serviceIconMap: Record<string, string> = {
  netflix: '\u{1F3AC}',
  disney: '\u{2728}',
  hbo: '\u{1F3AD}',
  spotify: '\u{1F3B5}',
  amazon: '\u{1F4E6}',
  star: '\u{2B50}',
  apple: '\u{1F34E}',
  youtube: '\u{25B6}\u{FE0F}',
};

function getServiceColor(name: string): string {
  const lower = name.toLowerCase();
  for (const [key, color] of Object.entries(serviceColorMap)) {
    if (lower.includes(key)) return color;
  }
  return 'from-blue-500 to-blue-600';
}

function getServiceIcon(name: string): string {
  const lower = name.toLowerCase();
  for (const [key, icon] of Object.entries(serviceIconMap)) {
    if (lower.includes(key)) return icon;
  }
  return '\u{1F4FA}';
}

export default function StreamingCatalogPage() {
  const { addToast } = useToast();

  const [services, setServices] = useState<StreamingServiceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedService, setSelectedService] = useState<StreamingServiceData | null>(null);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [purchasing, setPurchasing] = useState(false);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/streaming/services');
      const data = res.data?.data ?? res.data ?? [];
      setServices(Array.isArray(data) ? data.filter((s: StreamingServiceData) => s.is_active) : []);
    } catch (error) {
      addToast({ type: 'error', title: 'Error', description: getApiError(error) });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const filteredServices = services.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.description || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePurchase = async () => {
    if (!selectedService) return;
    setPurchasing(true);
    try {
      const price = Number(selectedService.base_price);
      await api.post('/orders', {
        items: [
          {
            product_id: selectedService.id,
            product_name: `${selectedService.name} - ${selectedService.duration_days} dias`,
            quantity: 1,
            unit_price: price,
            total_price: price,
          },
        ],
        subtotal: price,
        total: price,
        currency: selectedService.currency || 'USD',
        notes: `Suscripcion streaming: ${selectedService.name}`,
      });
      addToast({
        type: 'success',
        title: 'Compra realizada',
        description: `Se ha procesado tu compra de ${selectedService.name} correctamente.`,
      });
      setShowPurchaseDialog(false);
      setSelectedService(null);
    } catch (error) {
      addToast({ type: 'error', title: 'Error en la compra', description: getApiError(error) });
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Catalogo Streaming" sidebar="client">
        <div className="space-y-6">
          {/* Stats */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-[120px] rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Servicios disponibles"
                value={services.length}
                icon={Tv}
                color="text-blue-500"
                bgColor="bg-blue-500/10"
              />
              <StatCard
                title="Duracion promedio"
                value={`${services.length > 0 ? Math.round(services.reduce((acc, s) => acc + s.duration_days, 0) / services.length) : 0}d`}
                icon={Clock}
                color="text-green-500"
                bgColor="bg-green-500/10"
              />
              <StatCard
                title="Precio promedio"
                value={`$${services.length > 0 ? (services.reduce((acc, s) => acc + Number(s.base_price), 0) / services.length).toFixed(2) : '0.00'}`}
                icon={TrendingUp}
                color="text-purple-500"
                bgColor="bg-purple-500/10"
              />
              <StatCard
                title="Perfiles totales"
                value={services.reduce((acc, s) => acc + s.max_profiles, 0)}
                icon={Sparkles}
                color="text-orange-500"
                bgColor="bg-orange-500/10"
              />
            </div>
          )}

          {/* Services Catalog */}
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <CardTitle className="flex items-center space-x-2">
                  <Tv className="h-5 w-5 text-primary" />
                  <span>Servicios Disponibles</span>
                </CardTitle>
                <div className="relative w-full md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar servicio..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="border rounded-xl p-5 space-y-4">
                      <div className="flex items-start space-x-3">
                        <Skeleton className="w-12 h-12 rounded-xl" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-5 w-24" />
                          <Skeleton className="h-4 w-40" />
                        </div>
                      </div>
                      <Skeleton className="h-8 w-20" />
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-10 w-full rounded-lg" />
                    </div>
                  ))}
                </div>
              ) : filteredServices.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <AlertCircle className="h-12 w-12 mb-4 opacity-50" />
                  <p className="text-lg font-medium">No se encontraron servicios</p>
                  <p className="text-sm mt-1">
                    {searchTerm ? 'Intenta con otro termino de busqueda' : 'No hay servicios de streaming disponibles actualmente'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredServices.map((service) => {
                    const colorGradient = getServiceColor(service.name);
                    const icon = getServiceIcon(service.name);

                    return (
                      <motion.div
                        key={service.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="border rounded-xl p-5 bg-card hover:shadow-md transition-all"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorGradient} flex items-center justify-center text-2xl`}>
                              {icon}
                            </div>
                            <div>
                              <h3 className="font-semibold">{service.name}</h3>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {service.description || 'Servicio de streaming'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mb-4">
                          <span className="text-2xl font-bold">${Number(service.base_price).toFixed(2)}</span>
                          <span className="text-sm text-muted-foreground">/{service.duration_days}d</span>
                        </div>

                        <div className="flex items-center justify-between mb-4 text-sm text-muted-foreground">
                          <span>{service.max_profiles} perfil{service.max_profiles !== 1 ? 'es' : ''}</span>
                        </div>

                        {service.features && service.features.length > 0 && (
                          <div className="mb-4 space-y-1.5">
                            {service.features.slice(0, 4).map((feature, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Check className="h-3.5 w-3.5 text-green-500 shrink-0" />
                                <span>{feature}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        <Button
                          className="w-full"
                          onClick={() => {
                            setSelectedService(service);
                            setShowPurchaseDialog(true);
                          }}
                        >
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          Comprar ahora
                        </Button>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Purchase Dialog */}
        <Dialog open={showPurchaseDialog} onOpenChange={setShowPurchaseDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Comprar Suscripcion</DialogTitle>
              <DialogDescription>
                Confirma la compra de tu suscripcion de streaming.
              </DialogDescription>
            </DialogHeader>
            {selectedService && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center space-x-4 p-4 rounded-xl bg-muted/50">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${getServiceColor(selectedService.name)} flex items-center justify-center text-3xl`}>
                    {getServiceIcon(selectedService.name)}
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg">{selectedService.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {selectedService.duration_days} dias de acceso
                    </p>
                  </div>
                </div>

                {selectedService.description && (
                  <p className="text-sm text-muted-foreground">{selectedService.description}</p>
                )}

                {selectedService.features && selectedService.features.length > 0 && (
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium">Incluye:</Label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {selectedService.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Check className="h-3.5 w-3.5 text-green-500 shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Servicio</span>
                    <span>{selectedService.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Duracion</span>
                    <span>{selectedService.duration_days} dias</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Perfiles</span>
                    <span>{selectedService.max_profiles}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Total</span>
                    <span>${Number(selectedService.base_price).toFixed(2)} {selectedService.currency || 'USD'}</span>
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowPurchaseDialog(false);
                      setSelectedService(null);
                    }}
                    disabled={purchasing}
                  >
                    Cancelar
                  </Button>
                  <Button onClick={handlePurchase} disabled={purchasing}>
                    {purchasing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Confirmar compra
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </DashboardLayout>
    </AuthGuard>
  );
}
