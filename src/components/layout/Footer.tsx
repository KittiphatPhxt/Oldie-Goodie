import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export default async function Footer() {
  const t = await getTranslations('Footer');
  const storeEmail = process.env.NEXT_PUBLIC_STORE_EMAIL;
  const storePhone = process.env.NEXT_PUBLIC_STORE_PHONE;
  const storeAddress = process.env.NEXT_PUBLIC_STORE_ADDRESS;

  return (
    <footer className="bg-brand-blue-50 dark:bg-slate-900 border-t border-brand-blue-100 dark:border-slate-800 pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Brand Info */}
          <div className="md:col-span-1">
            <Link href="/" className="text-2xl font-bold tracking-tighter text-brand-blue-600 dark:text-brand-blue-500 mb-4 block">
              Oldie Goodie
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
              {storeAddress && <li className="leading-relaxed">{storeAddress}</li>}
              {storeEmail && <li><a href={`mailto:${storeEmail}`} className="hover:text-brand-blue-600">{storeEmail}</a></li>}
              {storePhone && <li><a href={`tel:${storePhone}`} className="hover:text-brand-blue-600">{storePhone}</a></li>}
            </ul>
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
