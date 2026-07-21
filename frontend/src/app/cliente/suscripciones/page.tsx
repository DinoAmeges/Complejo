'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Crown,
  Star,
  Zap,
  Check,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
  Calendar,
  Download,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AuthGuard } from '@/components/auth-guard';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadingSpinner } from '@/components/ui/loading';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface PlanTier {
  id: string;
  name: string;
  price: number;
  badge: string;
  badgeColor: string;
  highlighted: boolean;
  features: { text: string; included: boolean }[];
}

const tiers: PlanTier[] = [
  {
    id: 'basico',
    name: 'Basico',
    price: 0,
    badge: 'Gratuito',
    badgeColor: 'bg-gray-100 text-gray-700',
    highlighted: false,
    features: [
      { text: 'Contenido gratuito', included: true },
      { text: 'Acceso limitado al catalogo', included: true },
      { text: 'Sin descuentos', included: false },
      { text: 'Requiere aprobacion del admin', included: false },
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 6.99,
    badge: 'Recomendado',
    badgeColor: 'bg-primary text-primary-foreground',
    highlighted: true,
    features: [
      { text: 'Catalogo completo', included: true },
      { text: 'Compra directa sin aprobacion', included: true },
      { text: 'Soporte prioritario', included: true },
      { text: 'Sin descuentos adicionales', included: false },
    ],
  },
  {
    id: 'vip',
    name: 'VIP',
    price: 9.99,
    badge: 'Maximo valor',
    badgeColor: 'bg-yellow-500 text-white',
    highlighted: false,
    features: [
      { text: 'Todo lo del Premium', included: true },
      { text: '5% de descuento en productos', included: true },
      { text: 'Acceso anticipado a contenidos', included: true },
      { text: 'Soporte VIP 24/7', included: true },
    ],
  },
];

interface BillingRecord {
  id: string;
  date: string;
  description: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
}

const mockBillingHistory: BillingRecord[] = [
  { id: 'FAC-2026-001', date: '2026-07-01', description: 'Suscripcion Premium - Julio', amount: 6.99, status: 'paid' },
  { id: 'FAC-2026-002', date: '2026-06-01', description: 'Suscripcion Premium - Junio', amount: 6.99, status: 'paid' },
  { id: 'FAC-2026-003', date: '2026-05-01', description: 'Suscripcion Premium - Mayo', amount: 6.99, status: 'paid' },
  { id: 'FAC-2026-004', date: '2026-04-15', description: 'Curso React Avanzado', amount: 49.00, status: 'paid' },
];

const statusConfig = {
  paid: { label: 'Pagado', className: 'bg-green-100 text-green-700' },
  pending: { label: 'Pendiente', className: 'bg-yellow-100 text-yellow-700' },
  failed: { label: 'Fallido', className: 'bg-red-100 text-red-700' },
};

export default function ClientSubscriptionsPage() {
  const [currentPlan, setCurrentPlan] = useState<string>('premium');
  const [loading, setLoading] = useState(true);
  const [billingHistory, setBillingHistory] = useState<BillingRecord[]>([]);
  const [renewDialogOpen, setRenewDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // TODO: Replace with real API call when endpoint is available
        // const { data } = await api.get('/subscriptions');
        await new Promise((resolve) => setTimeout(resolve, 800));
        setBillingHistory(mockBillingHistory);
      } catch (error) {
        console.error('Error fetching subscriptions:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleRenew = async () => {
    setActionLoading(true);
    try {
      // TODO: Replace with real API call
      // await api.post('/subscriptions/renew');
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setRenewDialogOpen(false);
    } catch (error) {
      console.error('Error renewing subscription:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    setActionLoading(true);
    try {
      // TODO: Replace with real API call
      // await api.post('/subscriptions/cancel');
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setCurrentPlan('basico');
      setCancelDialogOpen(false);
    } catch (error) {
      console.error('Error canceling subscription:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const currentPlanData = tiers.find((t) => t.id === currentPlan);
  const totalBilled = billingHistory
    .filter((r) => r.status === 'paid')
    .reduce((sum, r) => sum + r.amount, 0);

  if (loading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Suscripciones Streaming" sidebar="client">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[120px] rounded-xl" />
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[400px] rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-[250px] rounded-xl" />
          </div>
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Suscripciones Streaming" sidebar="client">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard
              title="Plan actual"
              value={currentPlanData?.name ?? 'Ninguno'}
              icon={Crown}
              color="text-primary"
              bgColor="bg-primary/10"
            />
            <StatCard
              title="Proximo cobro"
              value={currentPlanData?.price ? `$${currentPlanData.price}` : '$0'}
              icon={Calendar}
              color="text-blue-500"
              bgColor="bg-blue-500/10"
              change="01/ago/2026"
              changeLabel="fecha de renovacion"
            />
            <StatCard
              title="Total facturado"
              value={`$${totalBilled.toFixed(2)}`}
              icon={Receipt}
              color="text-green-500"
              bgColor="bg-green-500/10"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tiers.map((tier, index) => (
              <motion.div
                key={tier.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card
                  className={`relative h-full ${
                    tier.highlighted ? 'border-primary shadow-lg ring-2 ring-primary/20' : ''
                  } ${currentPlan === tier.id ? 'border-green-500' : ''}`}
                >
                  {currentPlan === tier.id && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-green-500 text-white text-xs font-medium px-3 py-1 rounded-full">
                        Plan Actual
                      </span>
                    </div>
                  )}
                  <CardHeader className="text-center pb-2">
                    <div className="flex justify-center mb-2">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${tier.badgeColor}`}>
                        {tier.badge}
                      </span>
                    </div>
                    <CardTitle className="text-2xl">{tier.name}</CardTitle>
                    <div className="mt-2">
                      <span className="text-4xl font-bold">
                        {tier.price === 0 ? 'Gratis' : `$${tier.price}`}
                      </span>
                      {tier.price > 0 && <span className="text-muted-foreground">/mes</span>}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-3">
                      {tier.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2">
                          {feature.included ? (
                            <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                          ) : (
                            <X className="h-5 w-5 text-muted-foreground/50 shrink-0 mt-0.5" />
                          )}
                          <span className={`text-sm ${feature.included ? '' : 'text-muted-foreground'}`}>
                            {feature.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-4">
                      {currentPlan === tier.id ? (
                        <div className="space-y-2">
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => setRenewDialogOpen(true)}
                          >
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Renovar
                          </Button>
                          {tier.id !== 'basico' && (
                            <Button
                              variant="ghost"
                              className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={() => setCancelDialogOpen(true)}
                            >
                              <X className="h-4 w-4 mr-2" />
                              Cancelar
                            </Button>
                          )}
                        </div>
                      ) : tier.price === 0 ? (
                        <Button variant="outline" className="w-full">
                          <ArrowDownRight className="h-4 w-4 mr-2" />
                          Degradar a Gratis
                        </Button>
                      ) : tier.price > (currentPlanData?.price ?? 0) ? (
                        <Button className="w-full">
                          <ArrowUpRight className="h-4 w-4 mr-2" />
                          Mejorar a {tier.name}
                        </Button>
                      ) : (
                        <Button variant="outline" className="w-full">
                          <ArrowDownRight className="h-4 w-4 mr-2" />
                          Degradar a {tier.name}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Receipt className="h-5 w-5" />
                  <span>Historial de Facturacion</span>
                </CardTitle>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">ID</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Fecha</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Descripcion</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Monto</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {billingHistory.map((record) => (
                      <tr key={record.id} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="py-3 px-4 text-sm font-mono">{record.id}</td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">{record.date}</td>
                        <td className="py-3 px-4 font-medium">{record.description}</td>
                        <td className="py-3 px-4 font-medium">${record.amount.toFixed(2)}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusConfig[record.status].className}`}>
                            {statusConfig[record.status].label}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        <AlertDialog open={renewDialogOpen} onOpenChange={setRenewDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Renovar suscripcion</AlertDialogTitle>
              <AlertDialogDescription>
                Se renovara tu suscripcion <strong>{currentPlanData?.name}</strong> por{' '}
                <strong>${currentPlanData?.price}/mes</strong>. El cobro se realizara
                automaticamente en la fecha de renovacion.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={actionLoading}>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleRenew} disabled={actionLoading}>
                {actionLoading ? (
                  <LoadingSpinner size="sm" className="mr-2" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Confirmar renovacion
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                Cancelar suscripcion
              </AlertDialogTitle>
              <AlertDialogDescription>
                Estas seguro que deseas cancelar tu suscripcion <strong>{currentPlanData?.name}</strong>?
                Perderas acceso a las ventajas de tu plan al final del periodo de facturacion actual.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={actionLoading}>No, mantener</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleCancel}
                disabled={actionLoading}
                className="bg-red-600 hover:bg-red-700"
              >
                {actionLoading ? (
                  <LoadingSpinner size="sm" className="mr-2" />
                ) : (
                  <X className="h-4 w-4 mr-2" />
                )}
                Si, cancelar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DashboardLayout>
    </AuthGuard>
  );
}
