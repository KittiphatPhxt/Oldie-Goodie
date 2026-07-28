import { auth } from "@/auth"
import createMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

export default auth((req) => {
  if (req.nextUrl.pathname.startsWith('/api')) {
    return;
  }

  // Preserve existing shared links from the former English version, but always
  // serve the Thai route.
  if (req.nextUrl.pathname === '/en' || req.nextUrl.pathname.startsWith('/en/')) {
    const thaiUrl = req.nextUrl.clone();
    thaiUrl.pathname = req.nextUrl.pathname.replace(/^\/en(?=\/|$)/, '') || '/';
    return NextResponse.redirect(thaiUrl);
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
