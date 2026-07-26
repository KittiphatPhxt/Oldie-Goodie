import Link from 'next/link';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { User, MapPin, ShoppingBag, ShieldCheck, Bell, ChevronRight } from 'lucide-react';
import prisma from '@/lib/prisma';

export default async function ProfileLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/sign-in');
  }

  // Fetch latest user data from DB to ensure it's always up to date
  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, username: true, image: true, role: true }
  });

  if (!dbUser) {
    redirect('/sign-in');
  }

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Sidebar - Hidden on mobile because it is already inside the Navbar hamburger menu */}
          <aside className="hidden lg:block w-72 shrink-0 space-y-4">
            
            {/* User Info Card */}
            <div className="flex items-center gap-4 p-5 bg-white rounded-2xl shadow-sm border border-slate-100">
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-brand-blue-600 to-cyan-400 flex items-center justify-center text-white font-extrabold text-xl shadow-md shrink-0 overflow-hidden">
                {dbUser.image ? (
                  <img src={dbUser.image} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  dbUser.name?.charAt(0) || dbUser.email?.charAt(0).toUpperCase() || 'U'
                )}
              </div>
              <div className="overflow-hidden w-full">
                <div className="font-bold text-slate-900 truncate text-base">{dbUser.name || 'Member'}</div>
                <div className="text-xs text-slate-500 truncate mb-1.5">{dbUser.email}</div>
                <div className="text-[11px] font-mono font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200 truncate mb-2" title="Customer UID">
                  UID: {dbUser.id}
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-brand-blue-50 text-brand-blue-600 px-2 py-0.5 rounded-full border border-brand-blue-100">
                  <ShieldCheck className="w-3 h-3" /> Verified Member
                </span>
              </div>
            </div>

            {/* Navigation Menu */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-3">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 py-2 mb-1">
                Account Settings
              </div>
              
              <nav className="space-y-1">
                <Link 
                  href="/profile" 
                  className="flex items-center justify-between px-3 py-3 text-slate-700 hover:bg-slate-50 hover:text-brand-blue-600 rounded-xl transition-all font-medium group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-brand-blue-600 flex items-center justify-center group-hover:bg-brand-blue-600 group-hover:text-white transition-colors">
                      <User className="w-5 h-5" />
                    </div>
                    <span>My Profile</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-brand-blue-600 transition-colors" />
                </Link>

                <Link 
                  href="/profile/addresses" 
                  className="flex items-center justify-between px-3 py-3 text-slate-700 hover:bg-slate-50 hover:text-brand-blue-600 rounded-xl transition-all font-medium group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <span>Addresses</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-brand-blue-600 transition-colors" />
                </Link>
              </nav>

              <div className="border-t border-slate-100 my-2 pt-2">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 py-2 mb-1">
                  Orders & Activity
                </div>
                
                <Link 
                  href="/profile/purchases" 
                  className="flex items-center justify-between px-3 py-3 text-slate-700 hover:bg-slate-50 hover:text-brand-blue-600 rounded-xl transition-all font-medium group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <span>My Purchases</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-brand-blue-600 transition-colors" />
                </Link>

                <Link 
                  href="#" 
                  className="flex items-center justify-between px-3 py-3 text-slate-700 hover:bg-slate-50 hover:text-brand-blue-600 rounded-xl transition-all font-medium group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors">
                      <Bell className="w-5 h-5" />
                    </div>
                    <span>Notifications</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-brand-blue-600 transition-colors" />
                </Link>
              </div>

            </div>

          </aside>

          {/* Main Content Area */}
          <main className="flex-1 w-full bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-10">
            {children}
          </main>
          
        </div>

      </div>
    </div>
  );
}
