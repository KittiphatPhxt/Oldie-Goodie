/* eslint-disable @next/next/no-img-element, @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, Tags, ShoppingBag, Menu, X, Users, ShieldCheck, User, Store, Ticket, Bell, Megaphone, Images, BookOpenCheck, RotateCcw, Wallet } from 'lucide-react';

export default function AdminSidebar({ user }: { user: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navigation = [
    { name: 'ภาพรวมระบบ', href: '/admin', icon: LayoutDashboard },
    { name: 'สินค้า', href: '/admin/products', icon: Package },
    { name: 'หมวดหมู่สินค้า', href: '/admin/categories', icon: Tags },
    { name: 'คำสั่งซื้อ', href: '/admin/orders', icon: ShoppingBag },
    { name: 'คืนสินค้าและคืนเงิน', href: '/admin/refunds', icon: RotateCcw },
    { name: 'ยอดเงินรวม', href: '/admin/revenue', icon: Wallet },
    { name: 'ลูกค้า', href: '/admin/customers', icon: Users },
    { name: 'บัญชีและยอดขาย', href: '/admin/reports', icon: BookOpenCheck },
    { name: 'คูปองส่วนลด', href: '/admin/coupons', icon: Ticket },
    { name: 'การแจ้งเตือน', href: '/admin/notifications', icon: Bell },
    { name: 'แบนเนอร์ป๊อปอัป', href: '/admin/banners', icon: Megaphone },
    { name: 'แบนเนอร์หน้าแรก', href: '/admin/home-banners', icon: Images },
    { name: 'สิทธิ์ผู้ดูแล', href: '/admin/roles', icon: ShieldCheck },
  ];

  const roleLabel: Record<string, string> = {
    ADMIN: 'ผู้ดูแลระบบ',
    MANAGER: 'ผู้จัดการ',
    STAFF: 'เจ้าหน้าที่',
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="absolute left-3 top-3 z-[120] lg:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'ปิดเมนูผู้ดูแล' : 'เปิดเมนูผู้ดูแล'}
          className={`rounded-xl border p-2.5 transition-colors ${isOpen ? 'border-sky-200 bg-sky-100 text-sky-700' : 'border-sky-100 bg-white text-sky-700 shadow-sm'}`}
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-[100] bg-slate-950/35 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-[110]
        w-[280px] bg-gradient-to-b from-sky-50 via-white to-blue-50 text-slate-700 flex flex-col h-full shrink-0 border-r border-sky-100 shadow-xl lg:shadow-none
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="border-b border-sky-100 p-5 pt-16 lg:pt-6">
          <Link href="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-slate-900">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500 text-white shadow-sm"><Store className="h-5 w-5" /></span>
            <span>Oldie Goodie</span>
          </Link>
          <p className="ml-12 mt-[-6px] text-xs font-medium text-sky-700">ระบบบริหารจัดการร้านค้า</p>
        </div>
        
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            // Basic active state check, since actual locale is in URL, checking inclusion
            const isActive = pathname?.includes(item.href) && (item.href !== '/admin' || pathname.endsWith('/admin'));
            
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${isActive ? 'bg-sky-500 text-white shadow-sm shadow-sky-200' : 'text-slate-600 hover:bg-sky-100/80 hover:text-sky-800'}`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
              </Link>
            )
          })}
        </nav>

        <div className="space-y-2 border-t border-sky-100 bg-white/70 p-3">
          {/* Clickable Profile Card linked to /profile */}
          <Link 
            href="/profile" 
            title="ดูข้อมูลส่วนตัว"
            className="group flex items-center gap-3 rounded-xl border border-sky-100 bg-sky-50/70 p-2.5 transition-all hover:bg-sky-100"
          >
            {user?.image ? (
              <img src={user.image} alt="รูปโปรไฟล์" className="h-10 w-10 rounded-full border-2 border-white bg-sky-100 object-cover shadow-sm" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-brand-blue-600 text-white flex items-center justify-center font-extrabold shadow-sm">
                {(user?.name || user?.email || 'A')[0].toUpperCase()}
              </div>
            )}
            <div className="flex flex-col flex-1 min-w-0">
              <span className="truncate text-sm font-bold text-slate-800 transition-colors group-hover:text-sky-700">
                {user?.name || user?.email?.split('@')[0] || 'ผู้ดูแลระบบ'}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="rounded bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-700">
                  {roleLabel[user?.role] || 'ผู้ดูแลระบบ'}
                </span>
              </div>
            </div>
          </Link>

          {/* Action Links */}
          <div className="space-y-1 border-t border-sky-100 pt-2">
            <Link 
              href="/profile" 
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-sky-50 hover:text-sky-700"
            >
              <User className="w-4 h-4 text-brand-blue-400 shrink-0" />
              <span>ข้อมูลส่วนตัว</span>
            </Link>

            <Link 
              href="/" 
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-sky-50 hover:text-sky-700"
            >
              <Store className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>กลับไปยังหน้าร้าน</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

