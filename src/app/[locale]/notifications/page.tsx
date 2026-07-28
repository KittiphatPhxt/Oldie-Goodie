'use client';

import { useEffect, useState } from 'react';
import { Bell, Info, ShoppingBag, Tag } from 'lucide-react';
import { Link } from '@/i18n/routing';
import {
  getUserNotifications,
  markAllAsRead as markAllNotificationsAsRead,
  markAsRead,
} from '@/app/actions/notifications';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  link: string | null;
  type: string;
  isRead: boolean;
  createdAt: Date | string;
}

function NotificationIcon({ type }: { type: string }) {
  if (type === 'order') return <ShoppingBag className="h-5 w-5 text-sky-600" />;
  if (type === 'promotion') return <Tag className="h-5 w-5 text-amber-600" />;
  return <Info className="h-5 w-5 text-slate-600" />;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void getUserNotifications().then((result) => {
      if (active && result.success) setNotifications(result.notifications);
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const markAllAsRead = async () => {
    const result = await markAllNotificationsAsRead();
    if (result.success) {
      setNotifications((items) => items.map((item) => ({ ...item, isRead: true })));
    }
  };

  const openNotification = async (notification: NotificationItem) => {
    if (!notification.isRead) {
      const result = await markAsRead(notification.id);
      if (result.success) {
        setNotifications((items) =>
          items.map((item) => item.id === notification.id ? { ...item, isRead: true } : item),
        );
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-10">
      <div className="container mx-auto max-w-3xl px-4">
        <div className="mb-6 flex items-center justify-between gap-4 sm:mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-sky-600">
              <Bell className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">การแจ้งเตือน</h1>
          </div>
          {notifications.some((notification) => !notification.isRead) && (
            <button
              type="button"
              onClick={markAllAsRead}
              className="text-sm font-semibold text-sky-700 hover:underline"
            >
              ทำเครื่องหมายว่าอ่านแล้วทั้งหมด
            </button>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="py-20 text-center text-sm text-slate-500">กำลังเรียกดูการแจ้งเตือน...</div>
          ) : notifications.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {notifications.map((notification) => {
                const content = (
                  <div
                    className={`flex gap-4 p-5 transition-colors hover:bg-slate-50 sm:p-6 ${
                      notification.isRead ? '' : 'bg-sky-50/50'
                    }`}
                  >
                    <div className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-100 bg-white shadow-sm">
                      <NotificationIcon type={notification.type} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className={`mb-1 text-sm sm:text-base ${notification.isRead ? 'font-semibold text-slate-700' : 'font-bold text-slate-900'}`}>
                        {notification.title}
                      </h2>
                      <p className="mb-2 text-sm leading-relaxed text-slate-600">{notification.message}</p>
                      <time className="text-xs text-slate-400">
                        {new Date(notification.createdAt).toLocaleString('th-TH')}
                      </time>
                    </div>
                    {!notification.isRead && <span className="mt-3 h-2.5 w-2.5 shrink-0 rounded-full bg-sky-500" />}
                  </div>
                );

                return notification.link ? (
                  <Link
                    key={notification.id}
                    href={notification.link}
                    onClick={() => void openNotification(notification)}
                    className="block"
                  >
                    {content}
                  </Link>
                ) : (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => void openNotification(notification)}
                    className="block w-full text-left"
                  >
                    {content}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="py-20 text-center">
              <Bell className="mx-auto mb-4 h-12 w-12 text-slate-300" />
              <p className="text-slate-500">ขณะนี้ยังไม่มีการแจ้งเตือนใหม่</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
