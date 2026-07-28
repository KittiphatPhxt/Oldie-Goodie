'use client';

import { useState } from 'react';
import { Bell, Send, User, Globe, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { sendBroadcastNotification, sendDirectNotification } from '@/app/actions/notifications';

export default function NotificationsClient() {
  const [mode, setMode] = useState<'BROADCAST' | 'DIRECT'>('BROADCAST');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [formData, setFormData] = useState({
    targetUserId: '',
    title: '',
    message: '',
    link: '/products',
    type: 'announcement',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      if (mode === 'BROADCAST') {
        const res = await sendBroadcastNotification({
          title: formData.title,
          message: formData.message,
          link: formData.link,
          type: formData.type,
        });

        if (res.success) {
          setStatus({
            type: 'success',
            message: `🎉 ประกาศสำเร็จ! ส่งข้อความแจ้งเตือนไปยังลูกค้าทั้งหมด ${res.count} คนแล้ว`,
          });
          setFormData({ targetUserId: '', title: '', message: '', link: '/products', type: 'announcement' });
        } else {
          setStatus({ type: 'error', message: res.error || 'เกิดข้อผิดพลาดในการประกาศ' });
        }
      } else {
        const res = await sendDirectNotification({
          targetUserId: formData.targetUserId,
          title: formData.title,
          message: formData.message,
          link: formData.link,
          type: formData.type,
        });

        if (res.success) {
          setStatus({
            type: 'success',
            message: `✅ ส่งข้อความแจ้งเตือนส่วนตัวไปยังลูกค้ารายนี้เรียบร้อยแล้ว`,
          });
          setFormData({ ...formData, title: '', message: '' });
        } else {
          setStatus({ type: 'error', message: res.error || 'ไม่พบคู่มือผู้ใช้งานหรือเกิดข้อผิดพลาด' });
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดระหว่างส่งการแจ้งเตือน';
      setStatus({ type: 'error', message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
      <div className="rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-100/80 via-white to-cyan-50 p-4 shadow-sm sm:p-6">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Bell className="w-7 h-7 text-brand-blue-600" />
          ศูนย์ส่งข้อความแจ้งเตือนลูกค้า
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          ส่งประกาศและโปรโมชั่นให้ลูกค้าทุกคนพร้อมกัน หรือส่งข้อความเฉพาะรายด้วยรหัสลูกค้า
        </p>
      </div>

      {status && (
        <div
          className={`p-4 rounded-2xl flex items-start gap-3 border ${
            status.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div className="text-sm font-medium">{status.message}</div>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <label className="block text-xs font-semibold text-slate-700 uppercase mb-3">
            เลือกรูปแบบการส่งแจ้งเตือน
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => {
                setMode('BROADCAST');
                setStatus(null);
              }}
              className={`p-4 rounded-xl border flex items-center gap-3 text-left transition-all ${
                mode === 'BROADCAST'
                  ? 'border-brand-blue-600 bg-brand-blue-50/50 text-brand-blue-900 shadow-sm ring-1 ring-brand-blue-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className={`p-3 rounded-xl ${mode === 'BROADCAST' ? 'bg-brand-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                <Globe className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-sm">🌐 ประกาศถึงลูกค้าทุกท่าน</div>
                <div className="text-xs text-slate-500 mt-0.5">ส่งเข้ากระดิ่งแจ้งเตือนของลูกค้าทุกคนในระบบ</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('DIRECT');
                setStatus(null);
              }}
              className={`p-4 rounded-xl border flex items-center gap-3 text-left transition-all ${
                mode === 'DIRECT'
                  ? 'border-brand-blue-600 bg-brand-blue-50/50 text-brand-blue-900 shadow-sm ring-1 ring-brand-blue-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className={`p-3 rounded-xl ${mode === 'DIRECT' ? 'bg-brand-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                <User className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-sm">👤 ส่งรายบุคคลด้วยรหัสผู้ใช้หรืออีเมล</div>
                <div className="text-xs text-slate-500 mt-0.5">ระบุรหัสผู้ใช้หรืออีเมลเพื่อส่งข้อความส่วนตัว</div>
              </div>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {mode === 'DIRECT' && (
            <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200/60">
              <label className="block text-xs font-semibold text-amber-900 uppercase mb-1">
                ระบุรหัสลูกค้าหรืออีเมลของลูกค้าเป้าหมาย *
              </label>
              <input
                type="text"
                required={mode === 'DIRECT'}
                placeholder="เช่น cm1234... หรือ customer@example.com"
                value={formData.targetUserId}
                onChange={(e) => setFormData({ ...formData, targetUserId: e.target.value })}
                className="w-full px-4 py-2.5 bg-white border border-amber-300 rounded-xl text-sm font-mono focus:outline-none focus:border-amber-500"
              />
              <p className="text-xs text-amber-700 mt-1.5">
                💡 สามารถดูรหัสผู้ใช้ของลูกค้าแต่ละท่านได้ที่เมนู <b>&quot;ลูกค้า&quot;</b> หรือใช้อีเมลก็ได้
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              หัวข้อแจ้งเตือน *
            </label>
            <input
              type="text"
              required
              placeholder="เช่น 🎉 โค้ดส่วนลดพิเศษส่งฟรีมาแล้ว!"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:border-brand-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              ข้อความรายละเอียด *
            </label>
            <textarea
              required
              rows={4}
              placeholder="เช่น กรอกโค้ด FREESHIP99 ตอนชำระเงิน รับสิทธิ์ส่งฟรีทันทีเมื่อซื้อครบ 99 บาท! ด่วนมีจำนวนจำกัด"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700 uppercase">
                  ลิงก์ปลายทางเมื่อกดการแจ้งเตือน
                </label>
                {formData.link && (
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, link: '' })}
                    className="text-[11px] text-red-500 hover:text-red-700 font-bold cursor-pointer transition-colors"
                  >
                    [❌ ล้างลิงก์]
                  </button>
                )}
              </div>
              <input
                type="text"
                placeholder="/products หรือพิมพ์ลิงก์ที่ต้องการ..."
                value={formData.link}
                onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-brand-blue-500 bg-white"
              />
              <div className="mt-2">
                <select
                  onChange={(e) => {
                    if (e.target.value !== undefined) {
                      setFormData({ ...formData, link: e.target.value });
                    }
                  }}
                  value={formData.link}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-700 hover:bg-slate-100 font-medium focus:outline-none focus:border-brand-blue-500 cursor-pointer transition-colors shadow-2xs"
                >
                  <option value="">⚡ เลือกเส้นทางด่วนอัตโนมัติ...</option>
                  <option value="/products">🛍️ หน้ารวมสินค้าทั้งหมด</option>
                  <option value="/products?category=Vintage%20T-Shirt">👕 หมวดหมู่เสื้อยืดวินเทจ</option>
                  <option value="/products?category=Vintage%20Jacket">🧥 หมวดหมู่เสื้อแจ็คเก็ต</option>
                  <option value="/products?category=Vintage%20Jeans">👖 หมวดหมู่กางเกงยีนส์</option>
                  <option value="/cart">🛒 หน้าตะกร้าสินค้าและชำระเงิน</option>
                  <option value="/profile">👤 หน้าโปรไฟล์ลูกค้า</option>
                  <option value="/profile?tab=purchases">📦 หน้าเช็คสถานะคำสั่งซื้อ</option>
                  <option value="/about">ℹ️ หน้าเกี่ยวกับเรา</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                ประเภทการแจ้งเตือน
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-brand-blue-500"
              >
                <option value="announcement">📣 ประกาศโปรโมชั่น / ข่าวสาร</option>
                <option value="promotion">🎁 โค้ดส่วนลดและของขวัญ</option>
                <option value="system">⚙️ ระบบ / การอัปเดตทั่วไป</option>
              </select>
            </div>
          </div>

          <div className="flex justify-stretch border-t border-slate-100 pt-4 sm:justify-end">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-sky-600 hover:shadow-lg disabled:opacity-50 sm:w-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> กำลังส่งแจ้งเตือน...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" /> ยืนยันส่งข้อความแจ้งเตือน ({mode === 'BROADCAST' ? 'ทุกคนในเว็บ' : 'รายบุคคล'})
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
