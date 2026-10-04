'use client';

import { useState } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { User, LogOut, ShieldCheck, Copy, Ticket, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';

export default function UserDropdown({ user }: { user: { id?: string; name?: string | null; email?: string | null; image?: string | null; role?: string; username?: string | null } }) {
  const [isOpen, setIsOpen] = useState(false);

  const displayName = user.username || (user.email ? user.email.split('@')[0] : user.name) || 'สมาชิก';

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 hover:bg-brand-blue-600 px-3 py-1.5 rounded-md transition-colors"
      >
        {user.image ? (
          <img src={user.image} alt="รูปโปรไฟล์" className="w-6 h-6 rounded-full object-cover border border-white/50" />
        ) : (
          <div className="w-6 h-6 bg-brand-blue-400 rounded-full flex items-center justify-center font-bold text-xs text-white">
            {displayName.charAt(0).toUpperCase()}
          </div>
        )}
        <span className="text-sm font-medium hidden md:block max-w-[120px] truncate">
          {displayName}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 py-1 text-slate-800 z-50 animate-in fade-in zoom-in-95 duration-150">
          {user.id && (
            <div className="px-4 py-2 border-b border-slate-100 bg-slate-50/70 mb-1 flex items-center justify-between gap-2">
              <div className="overflow-hidden">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">รหัสประจำตัวลูกค้า</div>
                <div className="text-xs font-mono font-bold text-amber-700 truncate">{user.id}</div>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(user.id!);
                  toast.success('คัดลอกรหัสประจำตัวลูกค้าเรียบร้อยแล้ว');
                }}
                className="p-1.5 text-amber-600 hover:text-amber-800 hover:bg-amber-100/50 rounded-lg transition-colors cursor-pointer shrink-0 active:scale-90"
                title="คัดลอกรหัสประจำตัวลูกค้า"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <Link 
            href="/profile" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 transition-colors font-medium text-slate-700"
          >
            <User className="w-4 h-4 text-slate-500" /> ข้อมูลส่วนตัว
          </Link>
          <Link 
            href="/profile/purchases" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 transition-colors font-medium text-slate-700"
          >
            <ShoppingBag className="w-4 h-4 text-slate-500" /> รายการสั่งซื้อของฉัน
          </Link>
          <Link 
            href="/profile/coupons" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 transition-colors font-medium text-slate-700"
          >
            <Ticket className="w-4 h-4 text-amber-600" /> คูปองของฉัน
          </Link>
          {user.role && ['ADMIN', 'MANAGER', 'STAFF'].includes(user.role) && (
            <Link 
              href="/admin" 
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 transition-colors text-brand-blue-600 font-bold"
            >
              <ShieldCheck className="w-4 h-4 text-brand-blue-600" /> ระบบผู้ดูแล
            </Link>
          )}
          <div className="h-px bg-slate-100 my-1"></div>
          <button 
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 transition-colors w-full text-left text-red-600"
          >
            <LogOut className="w-4 h-4" /> ออกจากระบบ
          </button>
        </div>
      )}
    </div>
  );
}
