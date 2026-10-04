'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function CookieBanner() {
  const pathname = usePathname();
  const isAdmin = pathname?.includes('/admin');
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isAdmin) return;
    // Check if user has already accepted or declined cookies
    const consent = localStorage.getItem('oldie_cookie_consent');
    if (!consent) {
      // Delay showing the banner slightly for better UX
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('oldie_cookie_consent', 'accepted');
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem('oldie_cookie_consent', 'declined');
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {!isAdmin && isVisible && (
        <motion.div
          initial={{ y: 150, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 150, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed bottom-4 left-4 right-4 md:left-8 md:bottom-8 md:right-auto md:max-w-[420px] z-[100]"
        >
          <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-100 p-5 md:p-6 overflow-hidden relative">
            
            {/* Background Decoration */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-blue-50 rounded-full blur-3xl opacity-60 pointer-events-none"></div>
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-cyan-50 rounded-full blur-3xl opacity-60 pointer-events-none"></div>

            <button 
              onClick={handleDecline}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors p-1"
              aria-label="ปิด"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex gap-4 relative z-10">
              <div className="shrink-0">
                <div className="w-10 h-10 bg-brand-blue-100 text-brand-blue-600 rounded-full flex items-center justify-center">
                  <Cookie className="w-5 h-5" />
                </div>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 mb-1">เราใช้คุกกี้ 🍪</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  เว็บไซต์นี้ใช้คุกกี้เพื่อเพิ่มประสิทธิภาพและประสบการณ์ที่ดีในการใช้งานเว็บไซต์ของคุณ การกด &quot;ยอมรับ&quot; ถือว่าคุณยินยอมให้เราใช้คุกกี้ตาม <Link href="/privacy" className="text-brand-blue-600 hover:underline font-medium">นโยบายความเป็นส่วนตัว</Link> ของเรา
                </p>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={handleAccept}
                    className="flex-1 bg-brand-blue-600 hover:bg-brand-blue-700 text-white text-sm font-bold py-2.5 px-4 rounded-xl shadow-sm transition-colors"
                  >
                    ยอมรับทั้งหมด
                  </button>
                  <button 
                    onClick={handleDecline}
                    className="flex-1 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold py-2.5 px-4 rounded-xl transition-all"
                  >
                    ปฏิเสธ
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
