'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth-store';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, BookOpen, GraduationCap, Users, BarChart3,
  Settings, ChevronLeft, ChevronRight, LogOut, Bell, FileText,
  Award, ClipboardList, FolderOpen, Calendar,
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

const sidebarSections: SidebarSection[] = [
  {
    title: 'Principal',
    items: [
      { title: 'Dashboard', href: '/academia', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Gestión Académica',
    items: [
      { title: 'Cursos', href: '/academia/cursos', icon: BookOpen },
      { title: 'Módulos', href: '/academia/modulos', icon: FolderOpen },
      { title: 'Clases', href: '/academia/clases', icon: Calendar },
      { title: 'Estudiantes', href: '/academia/estudiantes', icon: Users },
      { title: 'Evaluaciones', href: '/academia/evaluaciones', icon: ClipboardList },
    ],
  },
  {
    title: 'Certificación',
    items: [
      { title: 'Certificados', href: '/academia/certificados', icon: Award },
      { title: 'Categorías', href: '/academia/categorias', icon: FolderOpen },
    ],
  },
  {
    title: 'Reportes',
    items: [
      { title: 'Reportes', href: '/academia/reportes', icon: BarChart3 },
    ],
  },
  {
    title: 'Cuenta',
    items: [
      { title: 'Notificaciones', href: '/academia/notificaciones', icon: Bell },
      { title: 'Configuración', href: '/academia/configuracion', icon: Settings },
    ],
  },
];

interface AcademySidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function AcademySidebar({ isCollapsed, onToggle }: AcademySidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user } = useAuthStore();
  const [expandedSections, setExpandedSections] = useState<string[]>(['Principal', 'Gestión Académica']);

  const toggleSection = (title: string) => {
    setExpandedSections((prev) =>
      prev.includes(title) ? prev.filter((s) => s !== title) : [...prev, title]
    );
  };

  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()
    : 'AC';

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="fixed left-0 top-0 h-full bg-sidebar border-r border-sidebar-border z-40 flex flex-col"
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
        <Link href="/academia" className="flex items-center space-x-2.5 min-w-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-amber-500/20 flex-shrink-0">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden"
              >
                <p className="text-sm font-bold text-white whitespace-nowrap">Academia</p>
                <p className="text-[10px] text-amber-300/60 whitespace-nowrap">Panel Académico</p>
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

      <ScrollArea className="flex-1 px-3 py-3">
        <nav className="space-y-1">
          {sidebarSections.map((section) => {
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

      <div className="p-3 border-t border-sidebar-border">
        <div className={cn('flex items-center gap-3', isCollapsed && 'justify-center')}>
          <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {initials}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {user?.firstName || 'Instructor'} {user?.lastName || ''}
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

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round" className={className}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
