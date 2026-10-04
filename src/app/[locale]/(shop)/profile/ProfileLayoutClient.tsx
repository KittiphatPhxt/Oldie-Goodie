'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, MapPin, ShieldCheck, ChevronRight, Ticket } from 'lucide-react';

type ProfileUser = {
  id: string;
  name: string | null;
  email: string | null;
  username: string | null;
  image: string | null;
};

export default function ProfileLayoutClient({ user, children }: { user: ProfileUser; children: ReactNode }) {
  const pathname = usePathname();
  const isPurchasesPage = pathname?.endsWith('/profile/purchases');

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className={isPurchasesPage ? 'container mx-auto max-w-4xl px-4 md:px-6' : 'container mx-auto max-w-6xl px-4 md:px-6'}>
        <div className={isPurchasesPage ? 'w-full' : 'flex flex-col items-start gap-8 lg:flex-row'}>
          {!isPurchasesPage && (
            <aside className="hidden w-72 shrink-0 space-y-4 lg:block">
              <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-tr from-brand-blue-600 to-cyan-400 text-xl font-extrabold text-white shadow-md">
                  {user.image ? <img src={user.image} alt="รูปโปรไฟล์" className="h-full w-full object-cover" /> : (user.name?.charAt(0) || user.email?.charAt(0).toUpperCase() || 'U')}
                </div>
                <div className="w-full overflow-hidden">
                  <div className="truncate text-base font-bold text-slate-900">{user.name || 'สมาชิก'}</div>
                  <div className="mb-1.5 truncate text-xs text-slate-500">{user.email}</div>
                  <div className="mb-2 truncate rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 font-mono text-[11px] font-bold text-amber-700" title="รหัสประจำตัวลูกค้า">รหัสลูกค้า: {user.id}</div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-brand-blue-100 bg-brand-blue-50 px-2 py-0.5 text-[10px] font-semibold text-brand-blue-600"><ShieldCheck className="h-3 w-3" />สมาชิกที่ยืนยันตัวตนแล้ว</span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
                <div className="mb-1 px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-400">การตั้งค่าบัญชี</div>
                <nav className="space-y-1">
                  <ProfileLink href="/profile" label="ข้อมูลส่วนตัว" icon={<User className="h-5 w-5" />} colorClass="bg-blue-50 text-brand-blue-600 group-hover:bg-brand-blue-600" />
                  <ProfileLink href="/profile/addresses" label="ที่อยู่" icon={<MapPin className="h-5 w-5" />} colorClass="bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600" />
                  <ProfileLink href="/profile/coupons" label="คูปองของฉัน" icon={<Ticket className="h-5 w-5" />} colorClass="bg-amber-50 text-amber-600 group-hover:bg-amber-600" />
                </nav>
              </div>
            </aside>
          )}

          <main className="w-full flex-1 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:p-10">{children}</main>
        </div>
      </div>
    </div>
  );
}

function ProfileLink({ href, label, icon, colorClass }: { href: string; label: string; icon: ReactNode; colorClass: string }) {
  return (
    <Link href={href} className="group flex items-center justify-between rounded-xl px-3 py-3 font-medium text-slate-700 transition-all hover:bg-slate-50 hover:text-brand-blue-600">
      <div className="flex items-center gap-3"><div className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors group-hover:text-white ${colorClass}`}>{icon}</div><span>{label}</span></div>
      <ChevronRight className="h-4 w-4 text-slate-400 transition-colors group-hover:text-brand-blue-600" />
    </Link>
  );
}
