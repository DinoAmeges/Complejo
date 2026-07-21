'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Users, UserPlus, Shield, Search, Edit, Trash2, CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthGuard } from '@/components/auth-guard';
import { Label } from '@/components/ui/label';
import { useUsers } from '@/hooks/useUsers';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

const ITEMS_PER_PAGE = 10;

const roleColors: Record<string, string> = {
  super_admin: 'bg-red-500/10 text-red-600',
  admin: 'bg-blue-500/10 text-blue-600',
  provider: 'bg-green-500/10 text-green-600',
  employee: 'bg-violet-500/10 text-violet-600',
  client: 'bg-gray-500/10 text-gray-500',
};

export default function AdminUsuariosPage() {
  const { useGetUsers, useCreateUser, useUpdateUser, useDeleteUser } = useUsers();
  const { data: usersData, isLoading } = useGetUsers();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string>('Todos');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editUser, setEditUser] = useState<any>(null);
  const [showSuccess, setShowSuccess] = useState('');
  const [newUser, setNewUser] = useState({ firstName: '', lastName: '', email: '', password: '', role: 'client' });

  const users = Array.isArray(usersData) ? usersData : (usersData?.data || []);

  const filteredUsers = users.filter((u: any) => {
    const matchesSearch = !searchQuery ||
      u.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === 'Todos' || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const totalUsers = users.length;
  const activeUsers = users.filter((u: any) => u.is_active).length;
  const adminUsers = users.filter((u: any) => u.role === 'admin' || u.role === 'super_admin').length;
  const clientUsers = users.filter((u: any) => u.role === 'client').length;

  const handleCreate = async () => {
    if (!newUser.email || !newUser.password || !newUser.firstName) return;
    await createUser.mutateAsync({
      name: `${newUser.firstName} ${newUser.lastName}`,
      email: newUser.email,
      password: newUser.password,
      role: newUser.role,
    });
    setNewUser({ firstName: '', lastName: '', email: '', password: '', role: 'client' });
    setShowAddModal(false);
    setShowSuccess('Usuario creado correctamente');
    setTimeout(() => setShowSuccess(''), 3000);
  };

  const handleUpdate = async () => {
    if (!editUser) return;
    await updateUser.mutateAsync({
      id: editUser.id,
      firstName: editUser.first_name,
      lastName: editUser.last_name,
      email: editUser.email,
      role: editUser.role,
    });
    setEditUser(null);
    setShowSuccess('Usuario actualizado correctamente');
    setTimeout(() => setShowSuccess(''), 3000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de desactivar este usuario?')) return;
    await deleteUser.mutateAsync(id);
    setShowSuccess('Usuario desactivado');
    setTimeout(() => setShowSuccess(''), 3000);
  };

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
      <DashboardLayout title="Gestión de Usuarios">
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total usuarios" value={totalUsers} icon={Users} color="text-blue-600" bgColor="bg-blue-500/10" />
            <StatCard title="Activos" value={activeUsers} icon={CheckCircle} color="text-green-600" bgColor="bg-green-500/10" />
            <StatCard title="Admins" value={adminUsers} icon={Shield} color="text-violet-600" bgColor="bg-violet-500/10" />
            <StatCard title="Clientes" value={clientUsers} icon={Users} color="text-amber-600" bgColor="bg-amber-500/10" />
          </div>

          <div className="bg-card border rounded-xl p-4">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="flex gap-2 flex-wrap">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar usuario..."
                    className="pl-9 h-9 w-56"
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  />
                </div>
                <select
                  className="h-9 rounded-lg border bg-background px-3 text-sm"
                  value={filterRole}
                  onChange={(e) => { setFilterRole(e.target.value); setCurrentPage(1); }}
                >
                  <option>Todos</option>
                  <option value="admin">Admin</option>
                  <option value="provider">Proveedor</option>
                  <option value="employee">Empleado</option>
                  <option value="client">Cliente</option>
                </select>
              </div>
              <Button size="sm" onClick={() => setShowAddModal(true)}>
                <UserPlus className="mr-1.5 h-4 w-4" />Crear usuario
              </Button>
            </div>
          </div>

          <div className="bg-card border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="p-4 font-medium">Usuario</th>
                    <th className="p-4 font-medium">Rol</th>
                    <th className="p-4 font-medium">Estado</th>
                    <th className="p-4 font-medium hidden md:table-cell">Creado</th>
                    <th className="p-4 font-medium text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Cargando...</td></tr>
                  ) : paginatedUsers.length === 0 ? (
                    <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No se encontraron usuarios</td></tr>
                  ) : paginatedUsers.map((user: any) => (
                    <tr key={user.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="p-4">
                        <div>
                          <p className="font-medium">{user.first_name} {user.last_name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${roleColors[user.role] || 'bg-gray-500/10 text-gray-500'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${user.is_active ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'}`}>
                          {user.is_active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="p-4 text-muted-foreground text-xs hidden md:table-cell">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex gap-1 justify-end">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditUser(user)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => handleDelete(user.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Mostrando {(currentPage - 1) * ITEMS_PER_PAGE + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, filteredUsers.length)} de {filteredUsers.length}
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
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
              <DialogTitle>Crear nuevo usuario</DialogTitle>
              <DialogDescription>Complete los datos para registrar un nuevo usuario.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nombre</Label>
                  <Input placeholder="Nombre" value={newUser.firstName} onChange={e => setNewUser({...newUser, firstName: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Apellido</Label>
                  <Input placeholder="Apellido" value={newUser.lastName} onChange={e => setNewUser({...newUser, lastName: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" placeholder="usuario@email.com" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Contraseña</Label>
                <Input type="password" placeholder="••••••••" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Rol</Label>
                <select className="flex h-10 w-full rounded-lg border bg-background px-3 py-2 text-sm" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                  <option value="client">Cliente</option>
                  <option value="provider">Proveedor</option>
                  <option value="employee">Empleado</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancelar</Button>
                <Button onClick={handleCreate} disabled={!newUser.email || !newUser.password}>Crear usuario</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar usuario</DialogTitle>
              <DialogDescription>Modifique los datos del usuario.</DialogDescription>
            </DialogHeader>
            {editUser && (
              <div className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Nombre</Label>
                    <Input value={editUser.first_name || ''} onChange={e => setEditUser({...editUser, first_name: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Apellido</Label>
                    <Input value={editUser.last_name || ''} onChange={e => setEditUser({...editUser, last_name: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" value={editUser.email || ''} onChange={e => setEditUser({...editUser, email: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Rol</Label>
                  <select className="flex h-10 w-full rounded-lg border bg-background px-3 py-2 text-sm" value={editUser.role || 'client'} onChange={e => setEditUser({...editUser, role: e.target.value})}>
                    <option value="client">Cliente</option>
                    <option value="provider">Proveedor</option>
                    <option value="employee">Empleado</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
                <div className="flex gap-2 justify-end pt-2">
                  <Button variant="outline" onClick={() => setEditUser(null)}>Cancelar</Button>
                  <Button onClick={handleUpdate}>Guardar cambios</Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </DashboardLayout>
    </AuthGuard>
  );
}
