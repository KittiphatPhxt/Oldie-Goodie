import { auth } from "@/auth"
import createMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

export default auth((req) => {
  if (req.nextUrl.pathname.startsWith('/api')) {
    return;
  }

  const protectedRoutes = ['/admin', '/profile', '/checkout'];
  const isProtected = protectedRoutes.some(route => req.nextUrl.pathname.includes(route));

  if (!req.auth && isProtected) {
    const signInUrl = new URL('/sign-in', req.nextUrl.origin);
    return NextResponse.redirect(signInUrl);
  }

  return intlMiddleware(req);
});

export const config = {
  matcher: [
    '/',
    '/(th|en)/:path*',
    '/((?!_next|_vercel|.*\\..*).*)',
    '/(api|trpc)(.*)'
  ],
};
