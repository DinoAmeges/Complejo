'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, ShoppingCart, BarChart3, History, Bell,
  Settings, ChevronLeft, ChevronRight, ChevronDown, LogOut, Store, Wallet, Tag,
  Megaphone, Ticket, Users, Building2, FileText, CreditCard,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface SidebarSection {
  title: string;
  items: {
    title: string;
    href: string;
    icon: React.ElementType;
  }[];
}

const internalSections: SidebarSection[] = [
  {
    title: 'Principal',
    items: [
      { title: 'Dashboard', href: '/proveedor', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Mi Tienda',
    items: [
      { title: 'Gestionar Tienda', href: '/proveedor/tienda', icon: Store },
      { title: 'Productos', href: '/proveedor/productos', icon: Package },
      { title: 'Pedidos', href: '/proveedor/pedidos', icon: ShoppingCart },
      { title: 'Inventario', href: '/proveedor/inventario', icon: Package },
    ],
  },
  {
    title: 'Finanzas',
    items: [
      { title: 'Ganancias', href: '/proveedor/ganancias', icon: DollarSign },
      { title: 'Comisiones', href: '/proveedor/comisiones', icon: Wallet },
      { title: 'Reportes', href: '/proveedor/reportes', icon: BarChart3 },
    ],
  },
  {
    title: 'Marketing',
    items: [
      { title: 'Promociones', href: '/proveedor/promociones', icon: Megaphone },
      { title: 'Cupones', href: '/proveedor/cupones', icon: Ticket },
    ],
  },
  {
    title: 'Cuenta',
    items: [
      { title: 'Mi Perfil', href: '/proveedor/perfil', icon: Users },
      { title: 'Notificaciones', href: '/proveedor/notificaciones', icon: Bell },
      { title: 'Configuración', href: '/proveedor/configuracion', icon: Settings },
    ],
  },
];

const externalSections: SidebarSection[] = [
  {
    title: 'Principal',
    items: [
      { title: 'Dashboard', href: '/proveedor', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Gestión',
    items: [
      { title: 'Clientes', href: '/proveedor/clientes', icon: Users },
      { title: 'Productos', href: '/proveedor/productos', icon: Package },
      { title: 'Inventario', href: '/proveedor/inventario', icon: Package },
    ],
  },
  {
    title: 'Finanzas',
    items: [
      { title: 'Panel Financiero', href: '/proveedor/finanzas', icon: DollarSign },
      { title: 'Ingresos', href: '/proveedor/ingresos', icon: Wallet },
      { title: 'Egresos', href: '/proveedor/egresos', icon: FileText },
      { title: 'Gastos', href: '/proveedor/gastos', icon: CreditCard },
      { title: 'Cuentas por Cobrar', href: '/proveedor/cuentas-cobrar', icon: DollarSign },
      { title: 'Cuentas por Pagar', href: '/proveedor/cuentas-pagar', icon: DollarSign },
    ],
  },
  {
    title: 'Herramientas',
    items: [
      { title: 'Reportes', href: '/proveedor/reportes', icon: BarChart3 },
      { title: 'Historial', href: '/proveedor/historial', icon: History },
      { title: 'Calendario', href: '/proveedor/calendario', icon: BarChart3 },
    ],
  },
  {
    title: 'Cuenta',
    items: [
      { title: 'Notificaciones', href: '/proveedor/notificaciones', icon: Bell },
      { title: 'Configuración', href: '/proveedor/configuracion', icon: Settings },
    ],
  },
];

function DollarSign(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="12" x2="12" y1="2" y2="22" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

interface ProviderSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function ProviderSidebar({ isCollapsed, onToggle }: ProviderSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user } = useAuthStore();
  const [expandedSections, setExpandedSections] = useState<string[]>(['Principal', 'Mi Tienda']);

  const providerType = user?.role === 'provider' ? 'externo' as const : 'interno' as const;
  const sections = providerType === 'interno' ? internalSections : externalSections;

  const toggleSection = (title: string) => {
    setExpandedSections((prev) =>
      prev.includes(title) ? prev.filter((s) => s !== title) : [...prev, title]
    );
  };

  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()
    : 'PV';

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="fixed left-0 top-0 h-full bg-sidebar border-r border-sidebar-border z-40 flex flex-col"
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
        <Link href="/proveedor" className="flex items-center space-x-2.5 min-w-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/20 flex-shrink-0">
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
                <p className="text-sm font-bold text-white whitespace-nowrap">Panel Proveedor</p>
                <p className="text-[10px] text-violet-300/60 whitespace-nowrap">
                  {providerType === 'interno' ? 'Proveedor Interno' : 'Proveedor Externo'}
                </p>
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

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-3">
        <nav className="space-y-1">
          {sections.map((section) => {
            const isExpanded = expandedSections.includes(section.title);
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
                            {!isCollapsed && (
                              <motion.span
                                initial={{ opacity: 0, width: 0 }}
                                animate={{ opacity: 1, width: 'auto' }}
                                exit={{ opacity: 0, width: 0 }}
                                className="font-medium text-sm overflow-hidden whitespace-nowrap relative z-10"
                              >
                                {item.title}
                              </motion.span>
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
          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {initials}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {user?.firstName || 'Proveedor'} {user?.lastName || ''}
              </p>
              <p className="text-[11px] text-sidebar-foreground/40 truncate">{user?.email || ''}</p>
            </div>
          )}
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
