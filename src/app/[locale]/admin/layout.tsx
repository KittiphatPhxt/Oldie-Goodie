import { ReactNode } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default async function AdminLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const session = await auth();
  const user = session?.user;
  
  if (!user || user.role !== 'ADMIN') {
    redirect('/');
  }

  // Pass user details to client component safely
  const safeUser = user ? {
    id: user.id,
    name: user.name,
    email: user.email,
  } : null;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden w-full absolute inset-0 z-[100]">
      
      {/* Sidebar (Responsive Client Component) */}
      <AdminSidebar user={safeUser} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden w-full">
        {/* Header padding left increased on mobile to accommodate the hamburger icon */}
        <header className="bg-white shadow-sm h-16 flex items-center px-4 md:px-8 pl-16 md:pl-8 shrink-0">
          <h1 className="text-xl font-semibold text-slate-800 truncate">Admin Oldie-Goodie</h1>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
      
    </div>
  );
}
