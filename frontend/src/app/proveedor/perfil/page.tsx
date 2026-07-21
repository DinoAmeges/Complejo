'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { User, Save, Camera, Mail, Phone, MapPin, Building2, Globe, Star, Shield, CheckCircle, Loader2 } from 'lucide-react';

export default function PerfilPage() {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);

  const { data: profileRes, isLoading } = useQuery({
    queryKey: ['auth-profile'],
    queryFn: async () => {
      const { data } = await api.get('/auth/profile');
      return data;
    },
  });

  const profileData = profileRes?.data ?? profileRes ?? {};

  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    position: '',
    address: '',
    website: '',
    bio: '',
  });

  const [business, setBusiness] = useState({
    taxId: '',
    businessName: '',
    category: '',
    since: '',
    rating: 0,
    totalSales: 0,
  });

  const [initialized, setInitialized] = useState(false);

  if (profileData && !initialized) {
    setProfile({
      firstName: profileData.firstName ?? profileData.first_name ?? '',
      lastName: profileData.lastName ?? profileData.last_name ?? '',
      email: profileData.email ?? '',
      phone: profileData.phone ?? '',
      company: profileData.company ?? '',
      position: profileData.position ?? '',
      address: profileData.address ?? '',
      website: profileData.website ?? '',
      bio: profileData.bio ?? '',
    });
    setBusiness({
      taxId: profileData.taxId ?? profileData.tax_id ?? '',
      businessName: profileData.businessName ?? profileData.business_name ?? profileData.company ?? '',
      category: profileData.category ?? '',
      since: profileData.since ?? profileData.createdAt ?? '',
      rating: profileData.rating ?? 0,
      totalSales: profileData.totalSales ?? profileData.total_sales ?? 0,
    });
    setInitialized(true);
  }

  const updateMutation = useMutation({
    mutationFn: async () => {
      await api.put('/auth/profile', {
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        phone: profile.phone,
        company: profile.company,
        position: profile.position,
        address: profile.address,
        website: profile.website,
        bio: profile.bio,
        taxId: business.taxId,
        businessName: business.businessName,
        category: business.category,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth-profile'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const handleSave = () => {
    updateMutation.mutate();
  };

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Mi Perfil">
        <div className="space-y-6 max-w-3xl">
          {saved && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 text-green-600">
              <CheckCircle className="h-5 w-5" />
              <span className="text-sm font-medium">Perfil actualizado correctamente</span>
            </div>
          )}

          <Card>
            <CardContent className="p-6">
              {isLoading ? (
                <div className="flex items-center gap-6"><Skeleton className="h-24 w-24 rounded-full" /><Skeleton className="h-16 w-48" /></div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold">
                      {(profile.firstName[0] ?? '')}{(profile.lastName[0] ?? '')}
                    </div>
                    <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg">
                      <Camera className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="text-center sm:text-left flex-1">
                    <h2 className="text-2xl font-bold">{profile.firstName} {profile.lastName}</h2>
                    <p className="text-muted-foreground">{profile.position} {profile.company ? `en ${profile.company}` : ''}</p>
                    <div className="flex items-center gap-4 mt-2 justify-center sm:justify-start">
                      {business.rating > 0 && (
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          <span className="font-medium">{business.rating}</span>
                        </div>
                      )}
                      {business.totalSales > 0 && <span className="text-sm text-muted-foreground">{business.totalSales} ventas</span>}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" />Información Personal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Nombre</Label>
                      <Input value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>Apellido</Label>
                      <Input value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className="pl-10" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Teléfono</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="pl-10" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Dirección</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} className="pl-10" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Sitio Web</Label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input value={profile.website} onChange={(e) => setProfile({ ...profile, website: e.target.value })} className="pl-10" />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Biografía</Label>
                    <textarea value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} className="w-full px-3 py-2 rounded-lg border bg-background text-sm min-h-[80px] resize-none" />
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5" />Información Comercial</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Razón Social</Label>
                    <Input value={business.businessName} onChange={(e) => setBusiness({ ...business, businessName: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>CUIT / RUT</Label>
                    <Input value={business.taxId} onChange={(e) => setBusiness({ ...business, taxId: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Categoría</Label>
                    <Input value={business.category} onChange={(e) => setBusiness({ ...business, category: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Proveedor Desde</Label>
                    <Input type="date" value={business.since} onChange={(e) => setBusiness({ ...business, since: e.target.value })} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Button onClick={handleSave} className="w-full sm:w-auto" disabled={updateMutation.isPending || isLoading}>
            {updateMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Guardar Perfil
          </Button>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
