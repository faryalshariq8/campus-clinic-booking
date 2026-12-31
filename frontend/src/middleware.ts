import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request: NextRequest) {
  const correlationId = request.headers.get('x-correlation-id') || crypto.randomUUID();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-correlation-id', correlationId);

  const { pathname } = request.nextUrl;

  if (
    pathname === '/' ||
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/staff')
  ) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    // Landing page is only for logged-out users
    if (pathname === '/' && token) {
      const target = token.role === 'staff' ? '/staff' : '/dashboard';
      const redirectRes = NextResponse.redirect(new URL(target, request.url));
      redirectRes.headers.set('x-correlation-id', correlationId);
      return redirectRes;
    }

    if (pathname.startsWith('/dashboard') || pathname.startsWith('/staff')) {
      if (!token) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('callbackUrl', pathname);
        const redirectRes = NextResponse.redirect(loginUrl);
        redirectRes.headers.set('x-correlation-id', correlationId);
        return redirectRes;
      }

      if (pathname.startsWith('/staff') && token.role !== 'staff') {
        const redirectRes = NextResponse.redirect(new URL('/dashboard', request.url));
        redirectRes.headers.set('x-correlation-id', correlationId);
        return redirectRes;
      }

      if (pathname.startsWith('/dashboard') && token.role === 'staff') {
        const redirectRes = NextResponse.redirect(new URL('/staff', request.url));
        redirectRes.headers.set('x-correlation-id', correlationId);
        return redirectRes;
      }
    }
  }

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  response.headers.set('x-correlation-id', correlationId);
  return response;
}

export const config = {
  matcher: ['/', '/dashboard/:path*', '/staff/:path*', '/api/:path*'],
};
