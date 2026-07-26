/* eslint-disable @next/next/no-img-element, @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, Tags, ShoppingBag, Menu, X, Users, ShieldCheck, User, Store, Ticket, Bell, Megaphone } from 'lucide-react';

export default function AdminSidebar({ user }: { user: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Products', href: '/admin/products', icon: Package },
    { name: 'Categories', href: '/admin/categories', icon: Tags },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
    { name: 'Customers', href: '/admin/customers', icon: Users },
    { name: 'Coupons', href: '/admin/coupons', icon: Ticket },
    { name: 'Notifications', href: '/admin/notifications', icon: Bell },
    { name: 'Popup Banners', href: '/admin/banners', icon: Megaphone },
    { name: 'Staff Roles', href: '/admin/roles', icon: ShieldCheck },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="md:hidden absolute top-4 left-4 z-[120]">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`p-2 rounded-md ${isOpen ? 'text-white' : 'text-slate-800 bg-white shadow-sm'}`}
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-[100] md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed md:static inset-y-0 left-0 z-[110]
        w-64 bg-slate-900 text-white flex flex-col h-full shrink-0
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 pt-16 md:pt-6">
          <Link href="/" className="text-2xl font-extrabold tracking-tighter text-white flex items-center gap-2">
            Oldie<span className="text-brand-blue-400">Admin</span>
          </Link>
          <p className="text-xs text-slate-400 mt-2">Manage your store</p>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;
            // Basic active state check, since actual locale is in URL, checking inclusion
            const isActive = pathname?.includes(item.href) && (item.href !== '/admin' || pathname.endsWith('/admin'));
            
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${isActive ? 'bg-brand-blue-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          {/* Clickable Profile Card linked to /profile */}
          <Link 
            href="/profile" 
            title="Click to view main Store Profile"
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/80 transition-all border border-transparent hover:border-slate-700 group"
          >
            {user?.image ? (
              <img src={user.image} alt="Profile" className="w-10 h-10 rounded-full bg-slate-800 object-cover border border-slate-700" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-brand-blue-600 text-white flex items-center justify-center font-extrabold shadow-sm">
                {(user?.name || user?.email || 'A')[0].toUpperCase()}
              </div>
            )}
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-bold text-white truncate group-hover:text-brand-blue-400 transition-colors">
                {user?.name || user?.email?.split('@')[0] || 'Admin'}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] bg-brand-blue-500/20 text-brand-blue-400 font-extrabold px-2 py-0.5 rounded uppercase tracking-wider">
                  {user?.role || 'ADMIN'}
                </span>
              </div>
            </div>
          </Link>

          {/* Action Links */}
          <div className="pt-2 border-t border-slate-800/60 space-y-1">
            <Link 
              href="/profile" 
              className="flex items-center gap-3 px-3 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors text-xs font-bold w-full"
            >
              <User className="w-4 h-4 text-brand-blue-400 shrink-0" />
              <span>Main Profile / หน้าโปรไฟล์</span>
            </Link>

            <Link 
              href="/" 
              className="flex items-center gap-3 px-3 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors text-xs font-bold w-full"
            >
              <Store className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Back to Store / กลับหน้าร้าน</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

