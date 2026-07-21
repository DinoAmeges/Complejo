'use client';

import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { AuthGuard } from '@/components/auth-guard';
import { StatCard } from '@/components/dashboard/stat-card';
import { useUsers } from '@/hooks/useUsers';
import { Users, UserCheck, Clock, UserX, Plus, Search, Eye, Edit, Trash2, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface User {
  _id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role: string;
  status?: string;
  createdAt?: string;
}

interface UserForm {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: string;
}

const emptyForm: UserForm = { firstName: '', lastName: '', email: '', password: '', role: 'user' };

const roleColors: Record<string, 'purple' | 'info' | 'secondary' | 'default'> = {
  admin: 'purple',
  super_admin: 'purple',
  user: 'info',
  guest: 'secondary',
};

const statusColors: Record<string, 'success' | 'warning' | 'error'> = {
  active: 'success',
  inactive: 'error',
  suspended: 'warning',
};

const ITEMS_PER_PAGE = 10;

export default function AdminClientesPage() {
  const { useGetUsers, useCreateUser, useUpdateUser, useDeleteUser } = useUsers();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [createForm, setCreateForm] = useState<UserForm>(emptyForm);
  const [editForm, setEditForm] = useState<UserForm>(emptyForm);
  const [successMessage, setSuccessMessage] = useState('');

  const filters = useMemo(() => {
    const f: Record<string, unknown> = {};
    if (searchQuery.trim()) f.search = searchQuery.trim();
    if (filterRole !== 'all') f.role = filterRole;
    f.page = currentPage;
    f.limit = ITEMS_PER_PAGE;
    return f;
  }, [searchQuery, filterRole, currentPage]);

  const { data, isLoading, isFetching } = useGetUsers(filters);
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const users: User[] = data?.users ?? data?.data ?? data ?? [];
  const totalCount: number = data?.total ?? data?.totalCount ?? users.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / ITEMS_PER_PAGE));

  const activeCount = useMemo(() => users.filter((u) => u.status === 'active').length, [users]);

  const filteredForStats = useMemo(() => {
    if (!data?.users && !data?.data && !Array.isArray(data)) return { total: totalCount, active: 0 };
    return { total: totalCount, active: activeCount };
  }, [data, totalCount, activeCount]);

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const getInitials = (user: User) => {
    const first = user.firstName || user.name?.split(' ')[0] || '';
    const last = user.lastName || user.name?.split(' ').slice(1).join(' ') || '';
    return `${first[0] ?? ''}${last[0] ?? ''}`.toUpperCase() || '?';
  };

  const getDisplayName = (user: User) => {
    if (user.firstName || user.lastName) {
      return `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();
    }
    return user.name ?? '';
  };

  const handleCreate = () => {
    const name = `${createForm.firstName} ${createForm.lastName}`.trim();
    createUser.mutate(
      { name, email: createForm.email, password: createForm.password, role: createForm.role },
      {
        onSuccess: () => {
          setShowCreateDialog(false);
          setCreateForm(emptyForm);
          showSuccess('Usuario creado correctamente');
        },
      }
    );
  };

  const handleEdit = () => {
    if (!selectedUser) return;
    updateUser.mutate(
      {
        id: selectedUser._id,
        firstName: editForm.firstName,
        lastName: editForm.lastName,
        email: editForm.email,
        role: editForm.role,
      },
      {
        onSuccess: () => {
          setShowEditDialog(false);
          setSelectedUser(null);
          setEditForm(emptyForm);
          showSuccess('Usuario actualizado correctamente');
        },
      }
    );
  };

  const handleDelete = () => {
    if (!selectedUser) return;
    deleteUser.mutate(selectedUser._id, {
      onSuccess: () => {
        setShowDeleteDialog(false);
        setSelectedUser(null);
        showSuccess('Usuario eliminado correctamente');
      },
    });
  };

  const openEdit = (user: User) => {
    setSelectedUser(user);
    setEditForm({
      firstName: user.firstName ?? user.name?.split(' ')[0] ?? '',
      lastName: user.lastName ?? user.name?.split(' ').slice(1).join(' ') ?? '',
      email: user.email ?? '',
      password: '',
      role: user.role ?? 'user',
    });
    setShowEditDialog(true);
  };

  const openView = (user: User) => {
    setSelectedUser(user);
    setShowViewDialog(true);
  };

  const openDelete = (user: User) => {
    setSelectedUser(user);
    setShowDeleteDialog(true);
  };

  return (
    <AuthGuard allowedRoles={['admin', 'super_admin']}>
      <DashboardLayout title="Gestión de Clientes">
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total usuarios"
              value={filteredForStats.total}
              icon={Users}
              color="text-blue-600"
              bgColor="bg-blue-500/10"
              change={0}
              trend="up"
            />
            <StatCard
              title="Activos"
              value={filteredForStats.active}
              icon={UserCheck}
              color="text-green-600"
              bgColor="bg-green-500/10"
              change={0}
              trend="up"
            />
            <StatCard
              title="Pendientes"
              value={0}
              icon={Clock}
              color="text-yellow-600"
              bgColor="bg-yellow-500/10"
              change={0}
              trend="down"
            />
            <StatCard
              title="Inactivos"
              value={filteredForStats.total - filteredForStats.active}
              icon={UserX}
              color="text-red-600"
              bgColor="bg-red-500/10"
              change={0}
              trend="down"
            />
          </div>

          {/* Search + Filters */}
          <div className="bg-card border rounded-xl p-4">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="flex gap-2 flex-wrap">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por nombre o email..."
                    className="pl-9 h-9 w-64"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                </div>
                <Select
                  value={filterRole}
                  onValueChange={(v) => {
                    setFilterRole(v);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="h-9 w-[160px]">
                    <SelectValue placeholder="Todos los roles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los roles</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="super_admin">Super Admin</SelectItem>
                    <SelectItem value="user">User</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                size="sm"
                onClick={() => {
                  setCreateForm(emptyForm);
                  setShowCreateDialog(true);
                }}
              >
                <Plus className="mr-1.5 h-4 w-4" />Agregar usuario
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-card border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="p-4 font-medium">Nombre</th>
                    <th className="p-4 font-medium">Email</th>
                    <th className="p-4 font-medium">Rol</th>
                    <th className="p-4 font-medium">Estado</th>
                    <th className="p-4 font-medium">Registro</th>
                    <th className="p-4 font-medium text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading
                    ? Array.from({ length: ITEMS_PER_PAGE }).map((_, i) => (
                        <tr key={`skel-${i}`} className="border-b last:border-0">
                          <td className="p-4"><Skeleton className="h-9 w-48" /></td>
                          <td className="p-4"><Skeleton className="h-4 w-40" /></td>
                          <td className="p-4"><Skeleton className="h-5 w-16 rounded-full" /></td>
                          <td className="p-4"><Skeleton className="h-5 w-16 rounded-full" /></td>
                          <td className="p-4"><Skeleton className="h-4 w-24" /></td>
                          <td className="p-4"><Skeleton className="h-8 w-24 ml-auto" /></td>
                        </tr>
                      ))
                    : users.map((user) => (
                        <tr key={user._id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-9 w-9">
                                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                  {getInitials(user)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{getDisplayName(user)}</p>
                                <p className="text-xs text-muted-foreground md:hidden">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-muted-foreground hidden md:table-cell">{user.email}</td>
                          <td className="p-4">
                            <Badge variant={roleColors[user.role] ?? 'default'}>{user.role}</Badge>
                          </td>
                          <td className="p-4">
                            <Badge variant={statusColors[user.status ?? 'active'] ?? 'secondary'} dot>
                              {user.status ?? 'active'}
                            </Badge>
                          </td>
                          <td className="p-4 text-muted-foreground text-xs hidden lg:table-cell">
                            {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                          </td>
                          <td className="p-4">
                            <div className="flex gap-1 justify-end">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openView(user)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(user)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => openDelete(user)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  {!isLoading && users.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-muted-foreground">
                        No se encontraron usuarios
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="p-4 border-t flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {isFetching && !isLoading ? 'Actualizando...' : ''}
                {totalCount > 0
                  ? `Mostrando ${(currentPage - 1) * ITEMS_PER_PAGE + 1}-${Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} de ${totalCount}`
                  : 'Sin resultados'}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={currentPage === 1 || isFetching}
                  onClick={() => setCurrentPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="flex items-center text-sm text-muted-foreground px-2">
                  {currentPage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={currentPage === totalPages || isFetching}
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Success feedback */}
        {successMessage && (
          <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg bg-green-500/10 text-green-600 border border-green-200 shadow-lg">
            <CheckCircle className="h-5 w-5" />
            <span className="text-sm font-medium">{successMessage}</span>
          </div>
        )}

        {/* Create User Dialog */}
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Crear nuevo usuario</DialogTitle>
              <DialogDescription>Complete los datos para registrar un nuevo usuario.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nombre</Label>
                  <Input
                    placeholder="Ej: Juan"
                    value={createForm.firstName}
                    onChange={(e) => setCreateForm({ ...createForm, firstName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Apellido</Label>
                  <Input
                    placeholder="Ej: Pérez"
                    value={createForm.lastName}
                    onChange={(e) => setCreateForm({ ...createForm, lastName: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  placeholder="Ej: juan@email.com"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Contraseña</Label>
                <Input
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Rol</Label>
                <Select value={createForm.role} onValueChange={(v) => setCreateForm({ ...createForm, role: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="super_admin">Super Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancelar
                </Button>
                <Button
                  onClick={handleCreate}
                  disabled={
                    !createForm.firstName.trim() ||
                    !createForm.email.trim() ||
                    createForm.password.length < 6 ||
                    createUser.isPending
                  }
                >
                  {createUser.isPending ? 'Creando...' : 'Crear usuario'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit User Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar usuario</DialogTitle>
              <DialogDescription>Modifique los datos del usuario.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nombre</Label>
                  <Input
                    placeholder="Nombre"
                    value={editForm.firstName}
                    onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Apellido</Label>
                  <Input
                    placeholder="Apellido"
                    value={editForm.lastName}
                    onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  placeholder="Email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Rol</Label>
                <Select value={editForm.role} onValueChange={(v) => setEditForm({ ...editForm, role: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="super_admin">Super Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                  Cancelar
                </Button>
                <Button
                  onClick={handleEdit}
                  disabled={!editForm.firstName.trim() || !editForm.email.trim() || updateUser.isPending}
                >
                  {updateUser.isPending ? 'Guardando...' : 'Guardar cambios'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* View User Dialog */}
        <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Detalle del usuario</DialogTitle>
            </DialogHeader>
            {selectedUser && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-4">
                  <Avatar className="h-14 w-14">
                    <AvatarFallback className="bg-primary/10 text-primary text-lg">
                      {getInitials(selectedUser)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-lg font-semibold">{getDisplayName(selectedUser)}</p>
                    <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Rol</p>
                    <Badge variant={roleColors[selectedUser.role] ?? 'default'}>{selectedUser.role}</Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Estado</p>
                    <Badge variant={statusColors[selectedUser.status ?? 'active'] ?? 'secondary'} dot>
                      {selectedUser.status ?? 'active'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground">ID</p>
                    <p className="font-mono text-xs">{selectedUser._id}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Registro</p>
                    <p>{selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString() : '-'}</p>
                  </div>
                </div>
                <div className="flex justify-end pt-2">
                  <Button variant="outline" onClick={() => setShowViewDialog(false)}>
                    Cerrar
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar usuario?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción no se puede deshacer. Se eliminará permanentemente el usuario{' '}
                <strong>{selectedUser ? getDisplayName(selectedUser) : ''}</strong>.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                disabled={deleteUser.isPending}
              >
                {deleteUser.isPending ? 'Eliminando...' : 'Eliminar'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DashboardLayout>
    </AuthGuard>
  );
}
