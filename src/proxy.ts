import { NextRequest, NextResponse } from 'next/server';
import { verifySession } from '@/lib/auth/session';

// Routes that don't need authentication
const PUBLIC_PATHS = ['/', '/login', '/register'];
const PUBLIC_PREFIXES = ['/api/auth', '/_next', '/favicon.ico', '/ws'];

function isPublic(pathname: string): boolean {
  if (PUBLIC_PATHS.includes(pathname)) return true;
  return PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

// Routes restricted to admins only
const ADMIN_PREFIXES = ['/admin', '/api/admin'];
function isAdminPath(pathname: string): boolean {
  return ADMIN_PREFIXES.some((p) => pathname.startsWith(p));
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public routes
  if (isPublic(pathname)) return NextResponse.next();

  // Verify session cookie
  const token = req.cookies.get('neo_session')?.value;
  const session = token ? await verifySession(token) : null;

  if (!session) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Admin-only enforcement
  if (isAdminPath(pathname) && session.role !== 'admin') {
    const url = req.nextUrl.clone();
    url.pathname = '/unauthorized';
    return NextResponse.redirect(url);
  }

  // Onboarding enforcement
  const isOnboardingPath = pathname.startsWith('/dashboard/onboarding');
  if (pathname.startsWith('/dashboard')) {
    if (!session.isOnboarded && !isOnboardingPath) {
      // Force to onboarding
      return NextResponse.redirect(new URL('/dashboard/onboarding', req.url));
    }
    if (session.isOnboarded && isOnboardingPath) {
      // Already onboarded, get out of onboarding page
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon\.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

