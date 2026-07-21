'use client';

import { usePathname } from 'next/navigation';
import { Header } from './header';
import { Footer } from './footer';

const DASHBOARD_PREFIXES = ['/admin', '/proveedor', '/academia', '/cliente'];
const AUTH_PATHS = ['/login', '/registro', '/forgot-password', '/verify-code', '/reset-password', '/terminos', '/privacidad'];

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = DASHBOARD_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isAuth = AUTH_PATHS.some((path) => pathname === path);

  return (
    <div className="flex min-h-screen flex-col">
      {!isDashboard && !isAuth && <Header />}
      <main className="flex-1">{children}</main>
      {!isDashboard && !isAuth && <Footer />}
    </div>
  );
}
