'use client';

import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';

export default function MainLayoutWrapper({
  navbar,
  footer,
  children,
}: {
  navbar: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  // Check if current route is within the admin section
  const isAdmin = pathname?.includes('/admin');

  return (
    <>
      {!isAdmin && navbar}
      <main className="flex-1 flex flex-col w-full">
        {children}
      </main>
      {!isAdmin && footer}
    </>
  );
}
