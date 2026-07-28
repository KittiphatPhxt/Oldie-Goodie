import { ReactNode } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';
import prisma from '@/lib/prisma';

export default async function AdminLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const session = await auth();
  const sessionUser = session?.user;
  
  if (!sessionUser || !['ADMIN', 'MANAGER', 'STAFF'].includes(sessionUser.role)) {
    redirect('/');
  }

  // Fetch fresh user data from the database to ensure real-time profile updates are reflected immediately
  const dbUser = await prisma.user.findUnique({
    where: { id: sessionUser.id }
  });

  const safeUser = dbUser ? {
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    image: dbUser.image,
    role: dbUser.role || 'ADMIN',
  } : null;

  return (
    <div className="absolute inset-0 z-[100] flex h-dvh w-full overflow-hidden bg-sky-50/70 text-slate-800">
      <AdminSidebar user={safeUser} />

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center border-b border-sky-100 bg-white/95 pl-16 pr-4 shadow-sm backdrop-blur lg:h-[72px] lg:px-8">
          <div className="min-w-0">
            <h1 className="truncate text-base font-extrabold text-slate-900 sm:text-lg">ศูนย์จัดการร้าน Oldie Goodie</h1>
            <p className="hidden text-xs text-slate-500 sm:block">บริหารข้อมูลและตรวจสอบการดำเนินงานของร้านค้า</p>
          </div>
        </header>
        <main data-admin-main className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5 lg:p-7 xl:p-8">
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
