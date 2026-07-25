'use client';

import { useTranslations } from 'next-intl';
import { Bell, ShoppingBag, Tag, Info } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function NotificationsPage() {
  const t = useTranslations('Navbar');
  const [notifications, setNotifications] = useState<any[]>([]);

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
