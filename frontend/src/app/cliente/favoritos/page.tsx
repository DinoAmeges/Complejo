'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Heart, ShoppingCart, Trash2, Search, Star, Tv, BookOpen, Package,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { PageHeader } from '@/components/dashboard/page-header';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';

const typeIcons: Record<string, any> = {
  streaming: Tv,
  course: BookOpen,
  product: Package,
};

const typeLabels: Record<string, string> = {
  streaming: 'Streaming',
  course: 'Curso',
  product: 'Producto',
};

interface FavoriteItem {
  id: string;
  type: string;
  name: string;
  description: string;
  price: number;
  rating?: number;
  icon?: string;
  addedDate?: string;
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('favorites');
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem('favorites', JSON.stringify(favorites));
    }
  }, [favorites, loading]);

  const filteredFavorites = favorites.filter((f) => {
    const matchesSearch = f.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || f.type === filterType;
    return matchesSearch && matchesType;
  });

  const removeFromFavorites = (id: string) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id));
  };

  const streamingCount = favorites.filter((f) => f.type === 'streaming').length;
  const coursesCount = favorites.filter((f) => f.type === 'course').length;
  const productsCount = favorites.filter((f) => f.type === 'product').length;

  if (loading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Mis Favoritos" sidebar="client">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-64 rounded-xl" />
          </div>
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Mis Favoritos" sidebar="client">
        <div className="space-y-6">
          <PageHeader
            title="Mis Favoritos"
            description="Todos los productos, cursos y servicios que guardaste"
            breadcrumbs={[{ label: 'Inicio', href: '/cliente' }, { label: 'Favoritos' }]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total favoritos" value={favorites.length} icon={Heart} color="text-red-500" bgColor="bg-red-500/10" />
            <StatCard title="Streaming" value={streamingCount} icon={Tv} color="text-purple-500" bgColor="bg-purple-500/10" />
            <StatCard title="Cursos" value={coursesCount} icon={BookOpen} color="text-blue-500" bgColor="bg-blue-500/10" />
            <StatCard title="Productos" value={productsCount} icon={Package} color="text-green-500" bgColor="bg-green-500/10" />
          </div>

          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Buscar favoritos..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                </div>
                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-4 py-2 rounded-lg border bg-background text-sm">
                  <option value="all">Todos los tipos</option>
                  <option value="streaming">Streaming</option>
                  <option value="course">Cursos</option>
                  <option value="product">Productos</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {filteredFavorites.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No hay favoritos</h3>
                <p className="text-muted-foreground">
                  {searchTerm || filterType !== 'all'
                    ? 'No se encontraron resultados con esos filtros'
                    : 'Agrega productos a tu lista de favoritos para verlos aquí'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFavorites.map((item, index) => {
                const TypeIcon = typeIcons[item.type] || Package;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="h-full hover:shadow-lg transition-shadow">
                      <div className="h-32 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center relative">
                        <span className="text-5xl">{item.icon || '⭐'}</span>
                        <div className="absolute top-2 right-2">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-background/80 backdrop-blur-sm">
                            {typeLabels[item.type] || item.type}
                          </span>
                        </div>
                      </div>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold">{item.name}</h3>
                          <button onClick={() => removeFromFavorites(item.id)} className="text-red-500 hover:text-red-600 transition-colors">
                            <Heart className="h-5 w-5 fill-current" />
                          </button>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{item.description}</p>
                        <div className="flex items-center justify-between">
                          <p className="text-xl font-bold">${item.price.toFixed(2)}</p>
                          <Button size="sm">
                            <ShoppingCart className="h-4 w-4 mr-1" />Comprar
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
