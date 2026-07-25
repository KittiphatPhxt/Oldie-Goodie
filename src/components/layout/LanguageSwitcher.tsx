"use client";

import { usePathname, Link } from '@/i18n/routing';
import { useLocale } from 'next-intl';

export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const nextLocale = locale === 'th' ? 'en' : 'th';

  return (
    <Link 
      href={pathname}
      locale={nextLocale}
      scroll={false}
      className="flex items-center gap-1.5 bg-brand-blue-600 hover:bg-brand-blue-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs text-white border border-white/20"
    >
      <span className={locale === 'th' ? 'text-white font-extrabold underline decoration-cyan-300 decoration-2 underline-offset-2' : 'text-blue-200 font-medium hover:text-white'}>TH</span>
      <span className="text-blue-300/60 font-normal">|</span>
      <span className={locale === 'en' ? 'text-white font-extrabold underline decoration-cyan-300 decoration-2 underline-offset-2' : 'text-blue-200 font-medium hover:text-white'}>EN</span>
    </Link>
  );
}
