'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2, CheckCircle } from 'lucide-react';
import {
  Store, Save, Eye, Palette, Image, Link, Star, ShoppingCart, TrendingUp, Globe, Upload,
} from 'lucide-react';

export default function TiendaPage() {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);

  const { data: storeRes, isLoading } = useQuery({
    queryKey: ['store-owner'],
    queryFn: async () => {
      const { data } = await api.get('/stores/owner/me');
      return data;
    },
  });

  const storeData = storeRes?.data ?? storeRes;

  const [store, setStore] = useState({
    nombre: '',
    descripcion: '',
    slogan: '',
    email: '',
    telefono: '',
    direccion: '',
    website: '',
    colorPrimario: '#7c3aed',
    colorSecundario: '#a855f7',
  });

  const [initialized, setInitialized] = useState(false);

  if (storeData && !initialized) {
    setStore({
      nombre: storeData.name ?? storeData.nombre ?? '',
      descripcion: storeData.description ?? storeData.descripcion ?? '',
      slogan: storeData.slogan ?? '',
      email: storeData.email ?? '',
      telefono: storeData.phone ?? storeData.telefono ?? '',
      direccion: storeData.address ?? storeData.direccion ?? '',
      website: storeData.website ?? '',
      colorPrimario: storeData.primaryColor ?? storeData.colorPrimario ?? '#7c3aed',
      colorSecundario: storeData.secondaryColor ?? storeData.colorSecundario ?? '#a855f7',
    });
    setInitialized(true);
  }

  const updateMutation = useMutation({
    mutationFn: async () => {
      const id = storeData?.id;
      if (id) {
        await api.put(`/stores/${id}`, {
          name: store.nombre,
          description: store.descripcion,
          slogan: store.slogan,
          email: store.email,
          phone: store.telefono,
          address: store.direccion,
          website: store.website,
          primaryColor: store.colorPrimario,
          secondaryColor: store.colorSecundario,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['store-owner'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const handleSave = () => {
    updateMutation.mutate();
  };

  const stats = storeData?.stats ?? {};

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Gestionar Tienda">
        <div className="space-y-6">
          {saved && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 text-green-600">
              <CheckCircle className="h-5 w-5" />
              <span className="text-sm font-medium">Tienda actualizada correctamente</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
              ))
            ) : (
              <>
                <StatCard title="Visitas Hoy" value={stats.visits ?? 0} icon={Eye} color="text-blue-500" bgColor="bg-blue-500/10" />
                <StatCard title="Conversión" value={`${stats.conversion ?? 0}%`} icon={TrendingUp} color="text-green-500" bgColor="bg-green-500/10" />
                <StatCard title="Calificación" value={stats.rating ?? 0} icon={Star} color="text-yellow-500" bgColor="bg-yellow-500/10" />
                <StatCard title="Ventas Totales" value={stats.totalSales ?? 0} icon={ShoppingCart} color="text-purple-500" bgColor="bg-purple-500/10" />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Store className="h-5 w-5" />
                  Información de la Tienda
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoading ? (
                  <div className="space-y-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label>Nombre de la Tienda</Label>
                      <Input value={store.nombre} onChange={(e) => setStore({ ...store, nombre: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>Descripción</Label>
                      <textarea
                        value={store.descripcion}
                        onChange={(e) => setStore({ ...store, descripcion: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border bg-background text-sm min-h-[80px] resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Slogan</Label>
                      <Input value={store.slogan} onChange={(e) => setStore({ ...store, slogan: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Email de Contacto</Label>
                        <Input type="email" value={store.email} onChange={(e) => setStore({ ...store, email: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Teléfono</Label>
                        <Input value={store.telefono} onChange={(e) => setStore({ ...store, telefono: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Dirección</Label>
                        <Input value={store.direccion} onChange={(e) => setStore({ ...store, direccion: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Sitio Web</Label>
                        <Input value={store.website} onChange={(e) => setStore({ ...store, website: e.target.value })} />
                      </div>
                    </div>
                    <Button onClick={handleSave} disabled={updateMutation.isPending}>
                      {updateMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                      Guardar Cambios
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Apariencia
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Color Primario</Label>
                    <div className="flex items-center gap-3">
                      <input type="color" value={store.colorPrimario} onChange={(e) => setStore({ ...store, colorPrimario: e.target.value })} className="w-10 h-10 rounded-lg border cursor-pointer" />
                      <Input value={store.colorPrimario} onChange={(e) => setStore({ ...store, colorPrimario: e.target.value })} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Color Secundario</Label>
                    <div className="flex items-center gap-3">
                      <input type="color" value={store.colorSecundario} onChange={(e) => setStore({ ...store, colorSecundario: e.target.value })} className="w-10 h-10 rounded-lg border cursor-pointer" />
                      <Input value={store.colorSecundario} onChange={(e) => setStore({ ...store, colorSecundario: e.target.value })} />
                    </div>
                  </div>
                  <div className="p-4 rounded-lg border-2 border-dashed text-center">
                    <Image className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Logo de la tienda</p>
                    <Button variant="outline" size="sm" className="mt-2">
                      <Upload className="h-4 w-4 mr-2" />
                      Subir Logo
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Link className="h-5 w-5" />
                    Enlace Público
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <code className="text-sm bg-muted px-2 py-1 rounded">
                      {store.website || 'complejo-alfa.com/tienda/'}
                    </code>
                  </div>
                  <Button variant="outline" size="sm" className="mt-3 w-full">
                    <Eye className="h-4 w-4 mr-2" />
                    Ver Tienda Pública
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
