'use client';

import { useTranslations } from 'next-intl';
import { Bell, ShoppingBag, Tag, Info } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    type: 'promo',
    icon: <Tag className="w-5 h-5 text-amber-500" />,
    title: '🔥 โปรโมชั่นจัดหนัก โค้ดส่งฟรีมาแล้ว!',
    desc: 'รีบเก็บโค้ดส่งฟรี ประจำเดือนนี้ ใช้ได้ถึงเที่ยงคืนวันนี้เท่านั้น ช้อปเลย!',
    time: '2 ชั่วโมงที่แล้ว',
    unread: true
  },
  {
    id: 2,
    type: 'order',
    icon: <ShoppingBag className="w-5 h-5 text-emerald-500" />,
    title: '📦 พัสดุของท่านถูกจัดส่งแล้ว',
    desc: 'คำสั่งซื้อ #ORD-202607-001 ของท่านได้รับการจัดส่งแล้ว หมายเลขพัสดุ: TH123456789',
    time: 'เมื่อวาน',
    unread: false
  },
  {
    id: 3,
    type: 'system',
    icon: <Info className="w-5 h-5 text-brand-blue-500" />,
    title: '✨ ยินดีต้อนรับสู่ Oldie Goodie',
    desc: 'ขอบคุณที่ร่วมเป็นส่วนหนึ่งของคอมมูนิตี้คนรักวินเทจ เริ่มต้นการช้อปปิ้งของคุณได้เลย',
    time: '3 วันที่แล้ว',
    unread: false
  }
];

export default function NotificationsPage() {
  const t = useTranslations('Navbar');
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, unread: false })));
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-blue-100 text-brand-blue-600 rounded-full flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{t('notifications')}</h1>
          </div>
          <button 
            onClick={markAllAsRead}
            className="text-sm font-medium text-brand-blue-600 hover:underline"
          >
            อ่านทั้งหมดแล้ว
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
          {notifications.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {notifications.map((notif) => (
                <div 
                  key={notif.id} 
                  className={`p-5 md:p-6 flex gap-4 transition-colors hover:bg-slate-50 cursor-pointer ${notif.unread ? 'bg-brand-blue-50/30' : ''}`}
                >
                  <div className="shrink-0 mt-1">
                    <div className="w-12 h-12 bg-white border border-slate-100 shadow-sm rounded-full flex items-center justify-center">
                      {notif.icon}
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-base mb-1 ${notif.unread ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                      {notif.title}
                    </h3>
                    <p className="text-sm text-slate-600 mb-2 leading-relaxed">{notif.desc}</p>
                    <span className="text-xs text-slate-400">{notif.time}</span>
                  </div>
                  {notif.unread && (
                    <div className="shrink-0 flex items-center">
                      <div className="w-2.5 h-2.5 bg-brand-blue-500 rounded-full"></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center">
              <Bell className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">ยังไม่มีการแจ้งเตือนใหม่</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
