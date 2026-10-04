'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { 
  Menu, X, User, ShoppingBag, MapPin, Package, LogOut, 
  Home, HelpCircle, ShieldCheck, ChevronRight, Copy, Ticket
} from 'lucide-react';
import { toast } from 'sonner';

export default function MobileMenu({ user }: { user?: { id?: string; name?: string | null; email?: string | null; image?: string | null; role?: string; username?: string | null } | null }) {
  const [isOpen, setIsOpen] = useState(false);

  // Close menu when route changes or pressing ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const displayName = user?.username || (user?.email ? user.email.split('@')[0] : user?.name) || 'สมาชิก';

  return (
    <>
      {/* Hamburger Trigger Button */}
      <button 
        onClick={() => setIsOpen(true)}
        aria-label="เปิดเมนู"
        className="md:hidden p-2 text-white hover:bg-white/15 rounded-xl transition-colors cursor-pointer flex items-center justify-center shrink-0"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Backdrop Overlay */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-xs md:hidden animate-fadeIn"
        />
      )}

      {/* Slide-over Drawer Panel */}
      <div 
        className={`fixed inset-y-0 left-0 w-[85%] max-w-sm bg-slate-50 text-slate-900 z-50 shadow-2xl flex flex-col justify-between transform transition-transform duration-300 md:hidden overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Drawer Header / Profile Banner */}
          <div className="bg-gradient-to-tr from-brand-blue-600 via-brand-blue-500 to-cyan-500 text-white p-6 rounded-br-3xl shadow-md relative">
            <button 
              onClick={() => setIsOpen(false)}
              aria-label="ปิดเมนู"
              className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 text-white rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {user ? (
              <div className="flex items-center gap-4 mt-2">
                {user.image ? (
                  <img 
                    src={user.image} 
                    alt="รูปโปรไฟล์"
                    className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md shrink-0 bg-white"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-white text-brand-blue-600 flex items-center justify-center font-black text-2xl shadow-md shrink-0">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="overflow-hidden w-full">
                  <div className="font-extrabold text-lg tracking-tight truncate">{displayName}</div>
                  <div className="text-xs text-brand-blue-100 truncate mb-1.5">{user.email}</div>
                  {user.id && (
                    <div className="text-[10px] font-mono font-bold text-cyan-100 bg-black/20 px-2.5 py-1 rounded-lg border border-white/20 truncate mb-2 flex items-center justify-between gap-2">
                      <span className="truncate">UID: {user.id}</span>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(user.id!);
                          toast.success('คัดลอกรหัสผู้ใช้เรียบร้อยแล้ว');
                        }}
                        className="text-white hover:text-cyan-200 p-0.5 rounded cursor-pointer shrink-0 active:scale-95"
                        title="คัดลอกรหัสผู้ใช้"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-white/20 px-2.5 py-0.5 rounded-full border border-white/30 backdrop-blur-xs">
                    <ShieldCheck className="w-3 h-3 text-cyan-200" /> สมาชิกที่ยืนยันตัวตนแล้ว
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-4 space-y-3">
                <div className="font-extrabold text-xl">ยินดีต้อนรับสู่ Oldie Goodie</div>
                <p className="text-xs text-brand-blue-100">เลือกชมเสื้อผ้าวินเทจและเสื้อผ้ามือสองคุณภาพดีได้ที่นี่</p>
                <div className="flex gap-3 pt-2">
                  <Link 
                    href="/sign-in" 
                    onClick={() => setIsOpen(false)}
                    className="flex-1 text-center bg-white text-brand-blue-600 font-bold py-2.5 rounded-xl text-sm shadow-sm hover:bg-brand-blue-50 transition-colors"
                  >
                    เข้าสู่ระบบ
                  </Link>
                  <Link 
                    href="/sign-up" 
                    onClick={() => setIsOpen(false)}
                    className="flex-1 text-center bg-brand-blue-700/60 border border-white/40 text-white font-bold py-2.5 rounded-xl text-sm hover:bg-brand-blue-700 transition-colors"
                  >
                    สมัครสมาชิก
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Sections */}
          <div className="p-4 space-y-6">
            
            {/* User Profile Links */}
            {user && (
              <div className="bg-white rounded-2xl p-3 shadow-xs border border-slate-200/80 space-y-1">
                <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider px-3 py-1.5">
                  บัญชีของฉัน
                </div>
                
                <Link 
                  href="/profile" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-50 hover:text-brand-blue-600 font-medium transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-brand-blue-600 flex items-center justify-center">
                      <User className="w-4 h-4" />
                    </div>
                    <span className="text-sm">ข้อมูลส่วนตัว</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>

                <Link 
                  href="/profile/purchases" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-50 hover:text-brand-blue-600 font-medium transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <span className="text-sm">รายการสั่งซื้อของฉัน</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>

                <Link 
                  href="/profile/coupons" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-50 hover:text-amber-700 font-medium transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 text-amber-600 flex items-center justify-center">
                      <Ticket className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-semibold">คูปองของฉัน</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>

                <Link 
                  href="/profile/addresses" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-50 hover:text-brand-blue-600 font-medium transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <span className="text-sm">ที่อยู่จัดส่ง</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>

                {user.role === 'ADMIN' && (
                  <Link 
                    href="/admin" 
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-brand-blue-600 bg-brand-blue-50/50 hover:bg-brand-blue-50 font-semibold transition-colors mt-1"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-brand-blue-500 text-white flex items-center justify-center">
                        <Package className="w-4 h-4" />
                      </div>
                      <span className="text-sm">ระบบผู้ดูแล
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-brand-blue-500" />
                  </Link>
                )}
              </div>
            )}

            {/* General Links */}
            <div className="bg-white rounded-2xl p-3 shadow-xs border border-slate-200/80 space-y-1">
              <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider px-3 py-1.5">
                เมนูและบริการ
              </div>

              <Link 
                href="/" 
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors"
              >
                <Home className="w-4 h-4 text-slate-500" /> หน้าหลัก
              </Link>

              <Link 
                href="/coupons" 
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors"
              >
                <Ticket className="w-4 h-4 text-amber-500" /> ศูนย์รวมโค้ดส่วนลด
              </Link>

              <Link 
                href="/help" 
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors"
              >
                <HelpCircle className="w-4 h-4 text-slate-500" /> ศูนย์ช่วยเหลือ
              </Link>
            </div>

          </div>
        </div>

        {/* Drawer Footer / Logout Button */}
        {user && (
          <div className="p-4 border-t border-slate-200/80 bg-white">
            <button 
              onClick={() => {
                setIsOpen(false);
                signOut({ callbackUrl: '/' });
              }}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-red-50 hover:bg-red-100/80 text-red-600 font-bold rounded-xl text-sm transition-colors shadow-2xs cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> ออกจากระบบ
            </button>
          </div>
        )}
      </div>
    </>
  );
}
