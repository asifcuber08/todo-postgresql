import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value;
  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = ['/', '/auth/login', '/auth/register'];
  
  // API routes that handle their own authentication
  if (pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  // If no token and trying to access protected route
  if (!token && !publicRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  // If has token and trying to access auth pages, redirect to appropriate dashboard
  if (token && (pathname.startsWith('/auth/') || pathname === '/')) {
    // Note: In a real app, you'd validate the token and check the role here
    // For now, we'll redirect to the general dashboard
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|uploads).*)',
  ],
};