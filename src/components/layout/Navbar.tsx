import Link from 'next/link';
import { ShoppingCart, HelpCircle, ShoppingBag, User, MapPin, Ticket } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import UserDropdown from './UserDropdown';
import NotificationDropdown from './NotificationDropdown';
import MobileMenu from './MobileMenu';
import NavbarSearch from './NavbarSearch';

export default async function Navbar() {
  const session = await auth();
  let user = session?.user as { id?: string; name?: string | null; email?: string | null; image?: string | null; role?: string; username?: string | null } | undefined;

  let cartItemCount = 0;

  if (user?.id) {
    const dbUser = await prisma.user.findUnique({ 
      where: { id: user.id },
      select: { id: true, name: true, email: true, username: true, image: true, role: true }
    });
    if (dbUser) {
      user = { ...user, ...dbUser };
    }

    // Fetch dynamic cart count
    const cartAggr = await prisma.cartItem.aggregate({
      where: { userId: user.id },
      _sum: { quantity: true }
    });
    cartItemCount = cartAggr._sum.quantity || 0;
  }

  const t = await getTranslations('Navbar');

  return (
    <header className="w-full bg-gradient-to-r from-brand-blue-600 via-brand-blue-500 to-cyan-600 text-white shadow-md sticky top-0 z-50">
      
      {/* Top Mini Bar */}
      <div className="hidden md:flex justify-between items-center container mx-auto px-4 pt-1.5 pb-1 h-auto text-[13px] font-medium text-brand-blue-50 border-b border-brand-blue-400/50">
        <div className="hidden lg:flex gap-4">
          <Link href="/social" className="hover:text-white transition-colors">{t('follow_us')}</Link>
        </div>
        <div className="ml-auto flex items-center gap-1.5 lg:gap-4">
          <Link href="/coupons" className="hidden lg:flex hover:text-white transition-colors items-center gap-1 font-semibold text-amber-200 hover:text-amber-100">
            <Ticket className="w-4 h-4 text-amber-300" /> โค้ดส่วนลด
          </Link>
          <span className="hidden lg:block border-l border-brand-blue-400/50 mx-1"></span>
          <Link href="/help" className="hidden lg:flex hover:text-white transition-colors items-center gap-1">
            <HelpCircle className="w-4 h-4" /> {t('help')}
          </Link>
          {user ? (
             <>
               <span className="hidden lg:block border-l border-brand-blue-400/50 mx-1"></span>
               <Link href="/profile" className="lg:hidden px-2 py-1 rounded-md hover:bg-white/10 hover:text-white transition-colors flex items-center gap-1">
                 <User className="w-4 h-4" /> ข้อมูลส่วนตัว
               </Link>
               <Link href="/profile/coupons" className="lg:hidden px-2 py-1 rounded-md hover:bg-white/10 hover:text-white transition-colors flex items-center gap-1">
                  <Ticket className="w-4 h-4" /> คูปองของฉัน
                </Link>
                <Link href="/profile/addresses" className="lg:hidden px-2 py-1 rounded-md hover:bg-white/10 hover:text-white transition-colors flex items-center gap-1">
                 <MapPin className="w-4 h-4" /> ที่อยู่
               </Link>
               <Link href="/profile/purchases" className="px-2 py-1 rounded-md hover:bg-white/10 hover:text-white transition-colors flex items-center gap-1">
                 <ShoppingBag className="w-4 h-4" /> รายการสั่งซื้อ
               </Link>
               <div className="ml-1 pl-2 border-l border-brand-blue-400/50"><UserDropdown user={user} /></div>
             </>
          ) : (
            <>
               <span className="border-l border-brand-blue-400/50 mx-1"></span>
               <Link href="/sign-up" className="hover:text-white font-bold transition-colors">{t('signup')}</Link>
               <span className="border-l border-brand-blue-400/50 mx-1"></span>
               <Link href="/sign-in" className="hover:text-white font-bold transition-colors">{t('login')}</Link>
            </>
          )}
        </div>
      </div>

      {/* Main Bar */}
      <div className="container mx-auto px-4 py-4 md:py-5 flex items-center justify-between gap-4 md:gap-8">
        
        {/* Mobile Menu Trigger & Logo */}
        <div className="flex items-center gap-3 md:gap-4 shrink-0">
          <MobileMenu user={user} />
          <Link href="/" className="text-2xl md:text-3xl font-extrabold tracking-tighter text-white flex items-center gap-2">
            Oldie<span className="text-brand-blue-100">Goodie</span>
          </Link>
        </div>

        {/* Search Bar - Desktop & Laptop */}
        <NavbarSearch />

        {/* Notifications & Cart Icons */}
        <div className="shrink-0 flex items-center gap-1 md:gap-2 pr-1 md:pr-2">
          <NotificationDropdown iconOnly />
          <Link href="/cart" className="relative p-2 text-white hover:text-brand-blue-100 transition-colors group flex items-center">
            <ShoppingCart className="w-7 h-7 md:w-8 md:h-8 group-hover:scale-110 transition-transform" />
            {cartItemCount > 0 && (
              <span className="absolute top-0 right-0 w-5 h-5 bg-orange-500 border-2 border-brand-blue-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {cartItemCount > 99 ? '99+' : cartItemCount}
              </span>
            )}
          </Link>
        </div>

      </div>
    </header>
  );
}
