import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export default async function Footer() {
  const t = await getTranslations('Footer');

  return (
    <footer className="bg-brand-blue-50 dark:bg-slate-900 border-t border-brand-blue-100 dark:border-slate-800 pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Brand Info */}
          <div className="md:col-span-1">
            <Link href="/" className="text-2xl font-bold tracking-tighter text-brand-blue-600 dark:text-brand-blue-500 mb-4 flex items-center gap-2 group">
              <img 
                src="/images/icons/Oldie_Logo.png" 
                alt="Oldie Goodie Logo" 
                className="w-8 h-8 object-contain group-hover:scale-105 transition-transform shrink-0 rounded-lg" 
              />
              <span>Oldie Goodie</span>
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
              {t('description')}
            </p>
          </div>

          {/* About Us */}
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-5 text-base">{t('about_us')}</h3>
            <ul className="space-y-3.5 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/privacy-policy" className="hover:text-brand-blue-600 transition-colors">{t('privacy_policy')}</Link></li>
              <li><Link href="/terms-of-service" className="hover:text-brand-blue-600 transition-colors">{t('terms')}</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-5 text-base">{t('support')}</h3>
            <ul className="space-y-3.5 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/faq" className="hover:text-brand-blue-600 transition-colors">{t('faq')}</Link></li>
              <li><Link href="/shipping-and-returns" className="hover:text-brand-blue-600 transition-colors">{t('shipping_returns')}</Link></li>
              <li><Link href="/size-guide" className="hover:text-brand-blue-600 transition-colors">{t('size_guide')}</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-5 text-base">{t('contact')}</h3>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/contact-us" className="hover:text-brand-blue-600 font-medium transition-colors block mb-2">{t('contact_us')}</Link></li>
              <li className="leading-relaxed">{t('address')}</li>
              <li>{t('email')}</li>
              <li>{t('phone')}</li>
            </ul>
          </div>
        </div>

        {/* Newsletter & Bottom */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-8 pb-4 flex flex-col lg:flex-row justify-between items-center gap-6">
          <div className="w-full lg:w-1/3">
            <h3 className="font-bold text-slate-900 dark:text-white mb-2 text-sm">{t('stay_in_loop')}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{t('newsletter_desc')}</p>
            <form className="flex gap-2">
              <input 
                type="email" 
                placeholder={t('email_placeholder')}
                className="flex-1 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-brand-blue-500 focus:ring-1 focus:ring-brand-blue-500"
              />
              <button 
                type="button" 
                className="px-5 py-2.5 bg-brand-blue-600 text-white text-sm font-bold rounded-xl hover:bg-brand-blue-700 transition-colors shadow-sm"
              >
                {t('subscribe')}
              </button>
            </form>
          </div>
        </div>

        {/* Copyright & Legal */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>&copy; {new Date().getFullYear()} Oldie Goodie. {t('rights_reserved')}</p>
          <div className="flex gap-4">
            <Link href="/privacy-policy" className="hover:text-slate-900 dark:hover:text-white transition-colors">{t('privacy_policy')}</Link>
            <Link href="/terms-of-service" className="hover:text-slate-900 dark:hover:text-white transition-colors">{t('terms')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
