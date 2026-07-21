import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const panelRoutes = {
  '/admin': ['admin', 'super_admin'],
  '/proveedor': ['provider'],
  '/academia': ['employee'],
  '/cliente': ['client'],
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check if accessing a protected panel route
  for (const [prefix, allowedRoles] of Object.entries(panelRoutes)) {
    if (pathname.startsWith(prefix)) {
      // Get auth token from cookie or localStorage (middleware can only access cookies/headers)
      const token = request.cookies.get('auth-token')?.value;
      
      if (!token) {
        // Redirect to login with return URL
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('from', pathname);
        return NextResponse.redirect(loginUrl);
      }
      // Token exists - let the client-side handle role verification
      return NextResponse.next();
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/proveedor/:path*', '/academia/:path*', '/cliente/:path*'],
};
