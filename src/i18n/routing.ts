import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  // เว็บไซต์รองรับภาษาไทยเพียงภาษาเดียว
  locales: ['th'],
  defaultLocale: 'th',
  localePrefix: 'as-needed',
  localeDetection: false
});

// Lightweight wrappers around Next.js' navigation APIs
// that will consider the routing configuration
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
