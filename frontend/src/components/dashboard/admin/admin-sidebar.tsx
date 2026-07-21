'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, ShoppingCart, Tv, GraduationCap, DollarSign,
  UserCog, Settings, Shield, BarChart3, Bell, ChevronLeft, ChevronRight,
  LogOut, Headphones, Link2, FileText, Receipt, Store, Package, Tag,
  CreditCard, ClipboardList, Warehouse, Megaphone, Ticket, Building2,
  Globe, Key, Zap, ChevronDown, Search, X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface SidebarSection {
  title: string;
  items: {
    title: string;
    href: string;
    icon: React.ElementType;
    badge?: string;
  }[];
}

const sidebarSections: SidebarSection[] = [
  {
    title: 'Principal',
    items: [
      { title: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Gestión',
    items: [
      { title: 'Clientes', href: '/admin/clientes', icon: Users, badge: '342' },
      { title: 'Proveedores', href: '/admin/proveedores', icon: Building2 },
      { title: 'Empleados', href: '/admin/empleados', icon: UserCog },
      { title: 'Usuarios', href: '/admin/usuarios', icon: Users },
    ],
  },
  {
    title: 'Comercial',
    items: [
      { title: 'Tiendas', href: '/admin/tiendas', icon: Store },
      { title: 'Productos', href: '/admin/productos', icon: Package },
      { title: 'Categorías', href: '/admin/categorias', icon: Tag },
      { title: 'Órdenes', href: '/admin/ordenes', icon: ClipboardList },
      { title: 'Inventario', href: '/admin/inventario', icon: Warehouse },
    ],
  },
  {
    title: 'Finanzas',
    items: [
      { title: 'Finanzas', href: '/admin/finanzas', icon: DollarSign },
      { title: 'Facturación', href: '/admin/facturacion', icon: Receipt },
      { title: 'Pagos', href: '/admin/pagos', icon: CreditCard },
      { title: 'Promociones', href: '/admin/promociones', icon: Megaphone },
      { title: 'Cupones', href: '/admin/cupones', icon: Ticket },
    ],
  },
  {
    title: 'Servicios',
    items: [
      { title: 'Streaming', href: '/admin/streaming', icon: Tv },
      { title: 'Academia', href: '/admin/academia', icon: GraduationCap },
      { title: 'Soporte', href: '/admin/soporte', icon: Headphones, badge: '5' },
    ],
  },
  {
    title: 'Sistema',
    items: [
      { title: 'Reportes', href: '/admin/reportes', icon: BarChart3 },
      { title: 'Auditoría', href: '/admin/auditoria', icon: Shield },
      { title: 'Integraciones', href: '/admin/integraciones', icon: Link2 },
      { title: 'Configuración', href: '/admin/configuracion', icon: Settings },
    ],
  },
];

interface AdminSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function AdminSidebar({ isCollapsed, onToggle }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user } = useAuthStore();
  const [expandedSections, setExpandedSections] = useState<string[]>(['Principal', 'Gestión']);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleSection = (title: string) => {
    setExpandedSections((prev) =>
      prev.includes(title) ? prev.filter((s) => s !== title) : [...prev, title]
    );
  };

  const filteredSections = sidebarSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    }))
    .filter((section) => section.items.length > 0);

  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()
    : 'AD';

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="fixed left-0 top-0 h-full bg-sidebar border-r border-sidebar-border z-40 flex flex-col"
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
        <Link href="/admin" className="flex items-center space-x-2.5 min-w-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-500/20 flex-shrink-0">
            <span className="text-sm font-bold text-white">CA</span>
          </div>
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden"
              >
                <p className="text-sm font-bold text-white whitespace-nowrap">Complejo Alpha</p>
                <p className="text-[10px] text-blue-300/60 whitespace-nowrap">Panel Administrativo</p>
              </motion.div>
            )}
          </AnimatePresence>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="h-7 w-7 text-sidebar-foreground/60 hover:text-white hover:bg-white/10 flex-shrink-0"
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Search */}
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-3 pt-3"
          >
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-sidebar-foreground/40" />
              <Input
                placeholder="Buscar menú..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 pl-8 pr-8 text-xs bg-white/5 border-white/10 text-white placeholder:text-sidebar-foreground/40 focus-visible:ring-blue-500/50"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-sidebar-foreground/40 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-3">
        <nav className="space-y-1">
          {filteredSections.map((section) => {
            const isExpanded = expandedSections.includes(section.title) || searchQuery;
            return (
              <div key={section.title}>
                {!isCollapsed && section.title !== 'Principal' && (
                  <button
                    onClick={() => toggleSection(section.title)}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold text-sidebar-foreground/40 uppercase tracking-wider hover:text-sidebar-foreground/60 transition-colors"
                  >
                    {section.title}
                    <ChevronDown
                      className={cn(
                        'h-3 w-3 transition-transform duration-200',
                        isExpanded && 'rotate-180'
                      )}
                    />
                  </button>
                )}

                <AnimatePresence>
                  {(isExpanded || isCollapsed) && (
                    <motion.div
                      initial={false}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      {section.items.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                              'sidebar-item group relative',
                              isActive ? 'sidebar-item-active' : 'text-sidebar-foreground/60 sidebar-item-hover hover:text-white'
                            )}
                          >
                            {isActive && (
                              <motion.div
                                layoutId="activeSidebar"
                                className="absolute inset-0 rounded-lg bg-primary/10"
                                transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                              />
                            )}
                            <item.icon className={cn(
                              'h-4 w-4 flex-shrink-0 relative z-10',
                              isActive ? 'text-primary' : 'text-sidebar-foreground/50 group-hover:text-white'
                            )} />
                            <AnimatePresence mode="wait">
                              {!isCollapsed && (
                                <motion.span
                                  initial={{ opacity: 0, width: 0 }}
                                  animate={{ opacity: 1, width: 'auto' }}
                                  exit={{ opacity: 0, width: 0 }}
                                  className="font-medium text-sm overflow-hidden whitespace-nowrap relative z-10 flex-1"
                                >
                                  {item.title}
                                </motion.span>
                              )}
                            </AnimatePresence>
                            {!isCollapsed && item.badge && (
                              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-primary/20 text-primary rounded-md">
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>
      </ScrollArea>

      {/* User section */}
      <div className="p-3 border-t border-sidebar-border">
        <div className={cn('flex items-center gap-3', isCollapsed && 'justify-center')}>
          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {initials}
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="flex-1 min-w-0"
              >
                <p className="text-sm font-medium text-white truncate">
                  {user?.firstName || 'Admin'} {user?.lastName || ''}
                </p>
                <p className="text-[11px] text-sidebar-foreground/40 truncate">{user?.email || 'admin@complejoalpha.com'}</p>
              </motion.div>
            )}
          </AnimatePresence>
          {!isCollapsed && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-sidebar-foreground/40 hover:text-red-400 hover:bg-red-500/10"
              onClick={() => { logout(); router.push('/login'); }}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
