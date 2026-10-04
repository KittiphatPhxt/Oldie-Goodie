/* eslint-disable @next/next/no-img-element */
'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { getActiveBanner } from '@/app/actions/banners';
import { useRouter, usePathname } from 'next/navigation';

interface Banner {
  id: string;
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  linkUrl?: string | null;
  buttonText?: string | null;
  isActive: boolean;
}

export default function PromoPopupModal() {
  const pathname = usePathname();
  const isAdmin = pathname?.includes('/admin');
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [dontShowToday, setDontShowToday] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (isAdmin) return;
    let isMounted = true;

    async function fetchBanner() {
      try {
        const res = await getActiveBanner();
        if (res.success && res.banner && isMounted) {
          const b = res.banner;
          const storageKey = `oldiegoodie_popup_closed_${b.id}`;
          const closedDate = localStorage.getItem(storageKey);
          const todayStr = new Date().toDateString();

          // If not closed today, show modal
          if (closedDate !== todayStr) {
            setBanner(b);
            // slight delay for dramatic entry after initial page render
            setTimeout(() => {
              if (isMounted) setIsOpen(true);
            }, 600);
          }
        }
      } catch {
        // ignore fetch error on public storefront
      }
    }

    fetchBanner();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isAdmin || !isOpen || !banner || !banner.imageUrl) return null;

  const handleClose = () => {
    if (dontShowToday && banner) {
      const storageKey = `oldiegoodie_popup_closed_${banner.id}`;
      localStorage.setItem(storageKey, new Date().toDateString());
    }
    setIsOpen(false);
  };

  const handleAction = () => {
    handleClose();
    if (banner.linkUrl) {
      router.push(banner.linkUrl);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative w-full max-w-md animate-in zoom-in-95 duration-300 flex flex-col items-center">
        
        <div className="relative w-full">
          {/* Floating circular Close button */}
          <button
            onClick={handleClose}
            className="absolute -top-4 -right-4 bg-white text-slate-500 hover:text-slate-800 border border-slate-200 p-2 rounded-full hover:bg-slate-50 transition-all shadow-lg cursor-pointer z-30 flex items-center justify-center"
            title="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Image Poster */}
          <div 
            onClick={handleAction}
            className="w-full rounded-2xl overflow-hidden shadow-2xl cursor-pointer group bg-white"
          >
            <img 
              src={banner.imageUrl} 
              alt={banner.title || 'Promotion Banner'} 
              className="w-full h-auto object-cover transform group-hover:scale-[1.02] transition-transform duration-500" 
            />
          </div>
        </div>

        {/* Don't show again checkbox */}
        <div className="mt-4 bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-xl shadow-sm border border-slate-200">
          <label className="inline-flex items-center gap-2 cursor-pointer group text-xs text-slate-600 hover:text-brand-blue-600 transition-colors select-none">
            <input
              type="checkbox"
              checked={dontShowToday}
              onChange={(e) => setDontShowToday(e.target.checked)}
              className="w-4 h-4 rounded text-brand-blue-500 border-slate-300 focus:ring-brand-blue-500 cursor-pointer"
            />
            <span className="font-medium">ไม่ต้องแสดงหน้าต่างนี้อีกในวันนี้</span>
          </label>
        </div>

      </div>
    </div>
  );
}
