'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Save, Camera, Mail, Phone, MapPin, CheckCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { PageHeader } from '@/components/dashboard/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useAuthStore } from '@/lib/auth-store';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const storeUser = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.setUser);
  const [saved, setSaved] = useState(false);

  const { data: profileData, isLoading } = useQuery({
    queryKey: ['auth', 'profile'],
    queryFn: async () => {
      const { data } = await api.get('/auth/profile');
      return data;
    },
  });

  const profileUser = profileData?.data || profileData;

  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    province: '',
    postalCode: '',
    country: '',
    birthDate: '',
    dni: '',
  });

  useEffect(() => {
    const u = profileUser || storeUser;
    if (u) {
      setProfile({
        firstName: u.firstName || '',
        lastName: u.lastName || '',
        email: u.email || '',
        phone: u.phone || '',
        address: u.address || '',
        city: u.city || '',
        province: u.province || '',
        postalCode: u.postalCode || '',
        country: u.country || '',
        birthDate: u.birthDate || '',
        dni: u.dni || '',
      });
    }
  }, [profileUser, storeUser]);

  const updateProfile = useMutation({
    mutationFn: async (payload: Record<string, string>) => {
      const { data } = await api.put('/auth/profile', payload);
      return data;
    },
    onSuccess: (data) => {
      const updated = data?.data || data;
      if (updated) updateUser({ ...storeUser!, ...updated });
      queryClient.invalidateQueries({ queryKey: ['auth', 'profile'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const handleSave = () => updateProfile.mutate(profile);

  if (isLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Mi Perfil" sidebar="client">
          <div className="space-y-6 max-w-3xl">
            <Skeleton className="h-12 w-64" />
            <Skeleton className="h-96 rounded-xl" />
          </div>
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Mi Perfil" sidebar="client">
        <div className="space-y-6 max-w-3xl">
          <PageHeader title="Mi Perfil" description="Gestiona tu información personal" breadcrumbs={[{ label: 'Inicio', href: '/cliente' }, { label: 'Perfil' }]} />

          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center gap-6 mb-8">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-12 w-12 text-primary" />
                  </div>
                  <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors">
                    <Camera className="h-4 w-4" />
                  </button>
                </div>
                <div className="text-center md:text-left">
                  <h2 className="text-2xl font-bold">{profile.firstName} {profile.lastName}</h2>
                  <p className="text-muted-foreground">{profile.email}</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <User className="h-5 w-5 mr-2 text-primary" />
                    Información Personal
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">Nombre</Label>
                      <Input id="firstName" value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Apellido</Label>
                      <Input id="lastName" value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Mail className="h-5 w-5 mr-2 text-primary" />
                    Contacto
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Teléfono</Label>
                      <Input id="phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <MapPin className="h-5 w-5 mr-2 text-primary" />
                    Dirección
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="address">Dirección</Label>
                      <Input id="address" value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">Ciudad</Label>
                      <Input id="city" value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="province">Provincia</Label>
                      <Input id="province" value={profile.province} onChange={(e) => setProfile({ ...profile, province: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="postalCode">Código Postal</Label>
                      <Input id="postalCode" value={profile.postalCode} onChange={(e) => setProfile({ ...profile, postalCode: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="country">País</Label>
                      <Input id="country" value={profile.country} onChange={(e) => setProfile({ ...profile, country: e.target.value })} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <Button onClick={handleSave} disabled={updateProfile.isPending}>
                    {saved ? (
                      <><CheckCircle className="h-4 w-4 mr-2" />Guardado</>
                    ) : (
                      <><Save className="h-4 w-4 mr-2" />{updateProfile.isPending ? 'Guardando...' : 'Guardar Cambios'}</>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
