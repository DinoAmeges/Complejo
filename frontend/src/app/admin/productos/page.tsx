'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Package, Tag, ShoppingCart, DollarSign, Plus, Search, Edit, Trash2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthGuard } from '@/components/auth-guard';
import { Label } from '@/components/ui/label';
import { useProducts } from '@/hooks/useProducts';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

export default function AdminProductosPage() {
  const { useGetProducts, useCreateProduct, useUpdateProduct, useDeleteProduct } = useProducts();
  const { data: productsData, isLoading } = useGetProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('Todas');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);
  const [showSuccess, setShowSuccess] = useState('');
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', sku: '', stock: '' });

  const products = Array.isArray(productsData) ? productsData : (productsData?.data || []);

  const filteredProducts = products.filter((p: any) => {
    const matchSearch = !searchQuery || p.name?.toLowerCase().includes(searchQuery.toLowerCase()) || p.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = filterCategory === 'Todas' || p.category?.name === filterCategory;
    return matchSearch && matchCategory;
  });

  const totalProducts = products.length;
  const activeProducts = products.filter((p: any) => p.is_active !== false).length;
  const totalStock = products.reduce((sum: number, p: any) => sum + (p.stock || 0), 0);

  const handleCreate = async () => {
    if (!newProduct.name || !newProduct.price) return;
    await createProduct.mutateAsync({
      name: newProduct.name,
      description: newProduct.description,
      price: parseFloat(newProduct.price),
      sku: newProduct.sku || `SKU-${Date.now()}`,
      stock: parseInt(newProduct.stock) || 0,
    });
    setNewProduct({ name: '', description: '', price: '', sku: '', stock: '' });
    setShowAddModal(false);
    setShowSuccess('Producto creado correctamente');
    setTimeout(() => setShowSuccess(''), 3000);
  };

  const handleUpdate = async () => {
    if (!editProduct) return;
    await updateProduct.mutateAsync({
      id: editProduct.id,
      name: editProduct.name,
      description: editProduct.description,
      price: parseFloat(editProduct.price),
    });
    setEditProduct(null);
    setShowSuccess('Producto actualizado');
    setTimeout(() => setShowSuccess(''), 3000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este producto?')) return;
    await deleteProduct.mutateAsync(id);
    setShowSuccess('Producto eliminado');
    setTimeout(() => setShowSuccess(''), 3000);
  };

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
      <DashboardLayout title="Catálogo de Productos">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total productos" value={totalProducts} icon={Package} color="text-blue-600" bgColor="bg-blue-500/10" />
            <StatCard title="Activos" value={activeProducts} icon={Tag} color="text-green-600" bgColor="bg-green-500/10" />
            <StatCard title="Stock total" value={totalStock} icon={ShoppingCart} color="text-violet-600" bgColor="bg-violet-500/10" />
            <StatCard title="Categorías" value={new Set(products.map((p: any) => p.category?.name).filter(Boolean)).size} icon={DollarSign} color="text-amber-600" bgColor="bg-amber-500/10" />
          </div>

          <div className="bg-card border rounded-xl p-4">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="flex gap-2 flex-wrap">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Buscar producto..." className="pl-9 h-9 w-56" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
                <select className="h-9 rounded-lg border bg-background px-3 text-sm" value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
                  <option>Todas</option>
                  <option>Streaming</option>
                  <option>Hosting</option>
                  <option>Curso</option>
                </select>
              </div>
              <Button size="sm" onClick={() => setShowAddModal(true)}>
                <Plus className="mr-1.5 h-4 w-4" />Agregar producto
              </Button>
            </div>
          </div>

          <div className="bg-card border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="p-4 font-medium">Producto</th>
                    <th className="p-4 font-medium">SKU</th>
                    <th className="p-4 font-medium">Precio</th>
                    <th className="p-4 font-medium">Stock</th>
                    <th className="p-4 font-medium">Estado</th>
                    <th className="p-4 font-medium text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Cargando...</td></tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No se encontraron productos</td></tr>
                  ) : filteredProducts.map((product: any) => (
                    <tr key={product.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="p-4">
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-xs text-muted-foreground line-clamp-1">{product.description}</p>
                        </div>
                      </td>
                      <td className="p-4 text-xs font-mono">{product.sku}</td>
                      <td className="p-4 font-semibold">${product.price}</td>
                      <td className="p-4">
                        <span className={`font-medium ${(product.stock || 0) < 10 ? 'text-red-500' : ''}`}>
                          {product.stock || 0}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${product.is_active !== false ? 'bg-green-500/10 text-green-600' : 'bg-gray-500/10 text-gray-500'}`}>
                          {product.is_active !== false ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex gap-1 justify-end">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditProduct(product)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => handleDelete(product.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {showSuccess && (
          <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg bg-green-500/10 text-green-600 border border-green-200 shadow-lg">
            <CheckCircle className="h-5 w-5" />
            <span className="text-sm font-medium">{showSuccess}</span>
          </div>
        )}

        <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Agregar producto</DialogTitle>
              <DialogDescription>Complete los datos del nuevo producto.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Nombre</Label>
                <Input placeholder="Ej: Netflix Premium" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Input placeholder="Descripción del producto" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Precio ($)</Label>
                  <Input type="number" step="0.01" placeholder="0.00" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Stock</Label>
                  <Input type="number" placeholder="0" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>SKU</Label>
                <Input placeholder="Auto-generado si se deja vacío" value={newProduct.sku} onChange={e => setNewProduct({...newProduct, sku: e.target.value})} />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancelar</Button>
                <Button onClick={handleCreate} disabled={!newProduct.name || !newProduct.price}>Crear producto</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={!!editProduct} onOpenChange={() => setEditProduct(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar producto</DialogTitle>
            </DialogHeader>
            {editProduct && (
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Nombre</Label>
                  <Input value={editProduct.name || ''} onChange={e => setEditProduct({...editProduct, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Descripción</Label>
                  <Input value={editProduct.description || ''} onChange={e => setEditProduct({...editProduct, description: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Precio ($)</Label>
                  <Input type="number" step="0.01" value={editProduct.price || ''} onChange={e => setEditProduct({...editProduct, price: e.target.value})} />
                </div>
                <div className="flex gap-2 justify-end pt-2">
                  <Button variant="outline" onClick={() => setEditProduct(null)}>Cancelar</Button>
                  <Button onClick={handleUpdate}>Guardar</Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </DashboardLayout>
    </AuthGuard>
  );
}
