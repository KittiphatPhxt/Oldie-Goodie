'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Bell, ShoppingBag, Tag, Info } from 'lucide-react';
import { useTranslations } from 'next-intl';

const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    type: 'promo',
    icon: <Tag className="w-4 h-4 text-amber-500" />,
    title: '🔥 โปรโมชั่นจัดหนัก โค้ดส่งฟรีมาแล้ว!',
    desc: 'รีบเก็บโค้ดส่งฟรี ประจำเดือนนี้ ใช้ได้ถึงเที่ยงคืนวันนี้เท่านั้น ช้อปเลย!',
    time: '2 ชั่วโมงที่แล้ว',
    unread: true
  },
  {
    id: 2,
    type: 'order',
    icon: <ShoppingBag className="w-4 h-4 text-emerald-500" />,
    title: '📦 พัสดุของท่านถูกจัดส่งแล้ว',
    desc: 'คำสั่งซื้อ #ORD-202607-001 ของท่านได้รับการจัดส่งแล้ว หมายเลขพัสดุ: TH123456789',
    time: 'เมื่อวาน',
    unread: false
  },
  {
    id: 3,
    type: 'system',
    icon: <Info className="w-4 h-4 text-brand-blue-500" />,
    title: '✨ ยินดีต้อนรับสู่ Oldie Goodie',
    desc: 'ขอบคุณที่ร่วมเป็นส่วนหนึ่งของคอมมูนิตี้คนรักวินเทจ เริ่มต้นการช้อปปิ้งของคุณได้เลย',
    time: '3 วันที่แล้ว',
    unread: false
  }
];

export default function NotificationDropdown() {
  const t = useTranslations('Navbar');
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => n.unread).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllAsRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(notifications.map(n => ({ ...n, unread: false })));
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="hover:text-white transition-colors flex items-center gap-1 relative py-1"
      >
        <Bell className="w-4 h-4" /> {t('notifications')}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-2 w-3.5 h-3.5 bg-orange-500 border border-brand-blue-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 md:w-96 bg-white rounded-xl shadow-xl border border-slate-100 text-slate-800 z-50 overflow-hidden flex flex-col max-h-[80vh]">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
            <h3 className="font-bold text-slate-800">การแจ้งเตือนล่าสุด</h3>
            {unreadCount > 0 && (
              <button 
                onClick={markAllAsRead}
                className="text-xs font-medium text-brand-blue-600 hover:underline"
              >
                อ่านทั้งหมดแล้ว
              </button>
            )}
          </div>

          {/* List */}
          <div className="overflow-y-auto flex-1">
            {notifications.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {notifications.map((notif) => (
                  <Link href={`/notifications`} onClick={() => setIsOpen(false)} key={notif.id}>
                    <div className={`p-4 flex gap-3 transition-colors hover:bg-slate-50 ${notif.unread ? 'bg-brand-blue-50/40' : ''}`}>
                      <div className="shrink-0 mt-0.5">
                        <div className="w-8 h-8 bg-white border border-slate-100 shadow-sm rounded-full flex items-center justify-center">
                          {notif.icon}
                        </div>
                      </div>
                      <div className="flex-1">
                        <h4 className={`text-sm mb-1 ${notif.unread ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                          {notif.title}
                        </h4>
                        <p className="text-xs text-slate-500 mb-1.5 line-clamp-2">{notif.desc}</p>
                        <span className="text-[10px] text-slate-400 block">{notif.time}</span>
                      </div>
                      {notif.unread && (
                        <div className="shrink-0 flex items-center h-full pt-2">
                          <div className="w-2 h-2 bg-brand-blue-500 rounded-full"></div>
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center">
                <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-500">ไม่มีการแจ้งเตือนใหม่</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <Link 
            href="/notifications" 
            onClick={() => setIsOpen(false)}
            className="block w-full text-center py-2.5 text-sm font-semibold text-brand-blue-600 bg-slate-50 hover:bg-brand-blue-50 border-t border-slate-100 transition-colors"
          >
            ดูการแจ้งเตือนทั้งหมด
          </Link>
        </div>
      )}
    </div>
  );
}
