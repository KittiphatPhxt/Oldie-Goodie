'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Bell, ShoppingBag, Info, Gift } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { getUserNotifications, markAsRead, markAllAsRead } from '@/app/actions/notifications';

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  link?: string | null;
  createdAt: string;
}

export default function NotificationDropdown({ iconOnly = false }: { iconOnly?: boolean }) {
  const t = useTranslations('Navbar');
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const res = await getUserNotifications();
      if (res.success) {
        setNotifications((res.notifications || []) as unknown as NotificationItem[]);
        setUnreadCount(res.unreadCount || 0);
      }
    } catch (e) {
      console.error('Error fetching notifications', e);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchNotifications, 0);
    // Refresh notifications every 60 seconds
    const interval = setInterval(fetchNotifications, 60000);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(fetchNotifications, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllAsRead = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await markAllAsRead();
    setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const handleItemClick = async (notif: NotificationItem) => {
    setIsOpen(false);
    if (!notif.isRead) {
      await markAsRead(notif.id);
      setNotifications(notifications.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'order':
        return <ShoppingBag className="w-4 h-4 text-brand-blue-600" />;
      case 'promotion':
      case 'announcement':
        return <Gift className="w-4 h-4 text-purple-600" />;
      default:
        return <Info className="w-4 h-4 text-amber-600" />;
    }
  };

  const formatTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      if (diffMins < 1) return 'เมื่อสักครู่';
      if (diffMins < 60) return `${diffMins} นาทีที่แล้ว`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours} ชม. ที่แล้ว`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays} วันที่แล้ว`;
    } catch {
      return '';
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={
          iconOnly
            ? "relative p-2 text-white hover:text-brand-blue-100 transition-colors group flex items-center cursor-pointer"
            : "hover:text-white transition-colors flex items-center gap-1 relative py-1 cursor-pointer"
        }
        title={t('notifications')}
      >
        <Bell className={iconOnly ? "w-7 h-7 md:w-8 md:h-8 group-hover:scale-110 transition-transform" : "w-4 h-4"} />
        {!iconOnly && t('notifications')}
        {unreadCount > 0 && (
          <span
            className={
              iconOnly
                ? "absolute top-0 right-0 min-w-[20px] h-5 px-1 bg-orange-500 border-2 border-brand-blue-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center"
                : "absolute -top-1 -right-2 min-w-[14px] h-3.5 px-1 bg-orange-500 border border-brand-blue-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center"
            }
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 max-w-[90vw] md:w-96 bg-white rounded-xl shadow-xl border border-slate-100 text-slate-800 z-50 overflow-hidden flex flex-col max-h-[80vh] animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
            <h3 className="font-bold text-slate-800">การแจ้งเตือนล่าสุด</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-xs font-medium text-brand-blue-600 hover:underline cursor-pointer"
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
                  <Link
                    href={notif.link || '/profile/purchases'}
                    onClick={() => handleItemClick(notif)}
                    key={notif.id}
                  >
                    <div
                      className={`p-4 flex gap-3 transition-colors hover:bg-slate-50 ${
                        !notif.isRead ? 'bg-brand-blue-50/40' : ''
                      }`}
                    >
                      <div className="shrink-0 mt-0.5">
                        <div className="w-8 h-8 bg-white border border-slate-100 shadow-sm rounded-full flex items-center justify-center">
                          {getIcon(notif.type)}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4
                          className={`text-sm mb-1 truncate ${
                            !notif.isRead ? 'font-bold text-slate-900' : 'font-medium text-slate-700'
                          }`}
                        >
                          {notif.title}
                        </h4>
                        <p className="text-xs text-slate-500 mb-1.5 line-clamp-2">{notif.message}</p>
                        <span className="text-[10px] text-slate-400 block">{formatTime(notif.createdAt)}</span>
                      </div>
                      {!notif.isRead && (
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
            href="/profile/purchases"
            onClick={() => setIsOpen(false)}
            className="block w-full text-center py-2.5 text-xs font-semibold text-brand-blue-600 bg-slate-50 hover:bg-brand-blue-50 border-t border-slate-100 transition-colors"
          >
            ดูประวัติคำสั่งซื้อทั้งหมด
          </Link>
        </div>
      )}
    </div>
  );
}
