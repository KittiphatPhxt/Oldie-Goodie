import Link from 'next/link';
import { ShoppingCart, Search, Bell, HelpCircle } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import LanguageSwitcher from './LanguageSwitcher';
import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import UserDropdown from './UserDropdown';
import NotificationDropdown from './NotificationDropdown';
import MobileMenu from './MobileMenu';

export default async function Navbar() {
  const session = await auth();
  let user = session?.user as any;

  let cartItemCount = 0;

  if (user?.id) {
    const dbUser = await prisma.user.findUnique({ 
      where: { id: user.id },
      select: { name: true, email: true, username: true, image: true, role: true }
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
        <div className="flex gap-4">
          <Link href="/seller" className="hover:text-white transition-colors">{t('seller_centre')}</Link>
          <span className="border-l border-brand-blue-400/50"></span>
          <Link href="/social" className="hover:text-white transition-colors">{t('follow_us')}</Link>
        </div>
        <div className="flex gap-4 items-center">
          <LanguageSwitcher />
          <span className="border-l border-brand-blue-400/50"></span>
          <NotificationDropdown />
          <Link href="/help" className="hover:text-white transition-colors flex items-center gap-1">
            <HelpCircle className="w-4 h-4" /> {t('help')}
          </Link>
          {user ? (
             <div className="ml-2"><UserDropdown user={user} /></div>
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
      <div className="container mx-auto px-4 py-4 md:py-5 flex items-center justify-between md:justify-start gap-4 md:gap-8">
        
        {/* Mobile Menu Trigger & Logo */}
        <div className="flex items-center gap-3 md:gap-4 shrink-0">
          <MobileMenu user={user} />
          <Link href="/" className="text-2xl md:text-3xl font-extrabold tracking-tighter text-white flex items-center gap-2">
            Oldie<span className="text-brand-blue-100">Goodie</span>
          </Link>
        </div>

        {/* Search Bar - Shopee Style (Desktop) */}
        <div className="flex-1 flex flex-col hidden md:flex">
          <div className="flex w-full bg-white rounded-xl overflow-hidden shadow-sm p-1.5 focus-within:ring-2 focus-within:ring-white/50 transition-all">
            <input 
              type="text" 
              placeholder={t('search_placeholder')}
              className="flex-1 px-4 py-2 text-slate-800 text-sm outline-none bg-transparent"
            />
            <button className="bg-brand-blue-600 text-white px-7 py-2 rounded-lg hover:bg-brand-blue-700 transition-colors shadow-sm flex items-center justify-center">
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cart Icon */}
        <div className="shrink-0 flex items-center pr-2">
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
