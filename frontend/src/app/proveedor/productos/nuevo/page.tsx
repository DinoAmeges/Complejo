'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Save,
  ArrowLeft,
  Package,
  Upload,
  CheckCircle,
} from 'lucide-react';
import Link from 'next/link';

export default function NuevoProductoPage() {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [product, setProduct] = useState({
    name: '',
    category: 'Streaming',
    description: '',
    price: '',
    costPrice: '',
    stock: '',
    minStock: '',
    sku: '',
    weight: '',
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => {
      router.push('/proveedor/productos');
    }, 1500);
  };

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Nuevo Producto">
        <div className="space-y-6 max-w-3xl">
          {saved && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 text-green-600">
              <CheckCircle className="h-5 w-5" />
              <span className="text-sm font-medium">Producto creado correctamente</span>
            </div>
          )}

          <div className="flex items-center gap-4">
            <Link href="/proveedor/productos">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver
              </Button>
            </Link>
            <div>
              <h2 className="text-2xl font-bold">Crear Nuevo Producto</h2>
              <p className="text-muted-foreground">Agrega un nuevo producto a tu tienda</p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Información del Producto
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Nombre del Producto *</Label>
                <Input
                  placeholder="Ej: Netflix Premium"
                  value={product.name}
                  onChange={(e) => setProduct({ ...product, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Categoría</Label>
                  <select
                    value={product.category}
                    onChange={(e) => setProduct({ ...product, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border bg-background text-sm"
                  >
                    <option>Streaming</option>
                    <option>Música</option>
                    <option>Juegos</option>
                    <option>Otro</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>SKU</Label>
                  <Input
                    placeholder="Ej: NET-PREM-001"
                    value={product.sku}
                    onChange={(e) => setProduct({ ...product, sku: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Descripción</Label>
                <textarea
                  placeholder="Describe tu producto..."
                  value={product.description}
                  onChange={(e) => setProduct({ ...product, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border bg-background text-sm min-h-[100px] resize-none"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Precio de Venta ($) *</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={product.price}
                    onChange={(e) => setProduct({ ...product, price: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Precio de Compra ($)</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={product.costPrice}
                    onChange={(e) => setProduct({ ...product, costPrice: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Stock Inicial</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={product.stock}
                    onChange={(e) => setProduct({ ...product, stock: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Stock Mínimo</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={product.minStock}
                    onChange={(e) => setProduct({ ...product, minStock: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Imagen del Producto</Label>
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Arrastra una imagen o haz clic para subir</p>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG hasta 5MB</p>
                  <Button variant="outline" size="sm" className="mt-3">
                    Seleccionar Archivo
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center gap-3">
            <Button onClick={handleSave} disabled={!product.name || !product.price}>
              <Save className="h-4 w-4 mr-2" />
              Crear Producto
            </Button>
            <Link href="/proveedor/productos">
              <Button variant="outline">Cancelar</Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
