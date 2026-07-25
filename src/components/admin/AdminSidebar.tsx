'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, Tags, ShoppingBag, LogOut, Menu, X } from 'lucide-react';

export default function AdminSidebar({ user }: { user: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Products', href: '/admin/products', icon: Package },
    { name: 'Categories', href: '/admin/categories', icon: Tags },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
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

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            {user?.imageUrl ? (
              <img src={user.imageUrl} alt="Profile" className="w-10 h-10 rounded-full bg-slate-800" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center">A</div>
            )}
            <div className="flex flex-col">
              <span className="text-sm font-semibold truncate w-32">{user?.firstName || 'Admin'}</span>
              <span className="text-xs text-slate-400">Administrator</span>
            </div>
          </div>
          <Link href="/" className="flex items-center gap-3 px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors w-full text-left">
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Back to Store</span>
          </Link>
        </div>
      </div>
    </>
  );
}
