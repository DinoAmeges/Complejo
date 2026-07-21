'use client';

import { useState, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { AdminSidebar } from '@/components/dashboard/admin/admin-sidebar';
import { ProviderSidebar } from '@/components/dashboard/provider/provider-sidebar';
import { AcademySidebar } from '@/components/dashboard/academy/academy-sidebar';
import { ClientSidebar } from '@/components/dashboard/client/client-sidebar';

interface DashboardLayoutProps {
  title: string;
  children: React.ReactNode;
  sidebar?: 'admin' | 'provider' | 'academy' | 'client';
}

function detectSidebar(pathname: string): 'admin' | 'provider' | 'academy' | 'client' {
  if (pathname.startsWith('/proveedor')) return 'provider';
  if (pathname.startsWith('/academia')) return 'academy';
  if (pathname.startsWith('/cliente')) return 'client';
  return 'admin';
}

export function DashboardLayout({ title, children, sidebar }: DashboardLayoutProps) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeSidebar = sidebar || detectSidebar(pathname);

  const SidebarComponent = useMemo(() => {
    switch (activeSidebar) {
      case 'provider': return ProviderSidebar;
      case 'academy': return AcademySidebar;
      case 'client': return ClientSidebar;
      default: return AdminSidebar;
    }
  }, [activeSidebar]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-background">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div className="hidden lg:block">
        <SidebarComponent isCollapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-y-0 left-0 z-40 lg:hidden">
          <SidebarComponent isCollapsed={false} onToggle={() => setMobileMenuOpen(false)} />
        </div>
      )}

      <div className={`transition-all duration-300 ease-in-out ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-72'}`}>
        <DashboardHeader
          title={title}
          onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
        <main className="p-4 md:p-6 lg:p-8 min-h-[calc(100vh-4rem)]">
          <div className="page-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
