'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Mail, ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [providerInfo, setProviderInfo] = useState<string | null>(null);
  const [warningInfo, setWarningInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setProviderInfo(null);
    setWarningInfo(null);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'ส่งลิงก์รีเซ็ตรหัสผ่านเรียบร้อยแล้ว');
        setIsSubmitted(true);
        if (data.provider) setProviderInfo(data.provider);
        if (data.warning) setWarningInfo(data.warning);
      } else {
        toast.error(data.error || 'เกิดข้อผิดพลาดในการส่งข้อมูล');
      }
    } catch (error) {
      toast.error('ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-180px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-900 via-slate-800 to-brand-blue-950 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-brand-blue-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full bg-white/95 backdrop-blur-xl p-8 sm:p-10 rounded-2xl shadow-2xl border border-white/20 relative z-10 transition-all duration-300">
        {!isSubmitted ? (
          <>
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-brand-blue-100 text-brand-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                <Mail className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">ลืมรหัสผ่านใช่ไหม?</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                ไม่ต้องกังวลครับ! เพียงกรอกอีเมลที่เชื่อมโยงกับบัญชีของคุณ เราจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปให้ทางอีเมลครับ
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  อีเมลของคุณ (Email Address)
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 text-slate-900 bg-white focus:ring-2 focus:ring-brand-blue-500 focus:border-brand-blue-500 transition-all outline-none shadow-sm"
                    placeholder="name@example.com"
                  />
                  <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl shadow-md text-base font-bold text-white bg-gradient-to-r from-brand-blue-600 to-cyan-600 hover:from-brand-blue-700 hover:to-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-[0.99]"
              >
                {isLoading ? 'กำลังส่งลิงก์รีเซ็ต...' : 'ส่งลิงก์รีเซ็ตรหัสผ่าน'}
              </button>
            </form>

            <div className="mt-8 text-center border-t border-slate-100 pt-6">
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-brand-blue-600 transition-colors group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> กลับไปหน้าเข้าสู่ระบบ (Sign In)
              </Link>
            </div>
          </>
        ) : (
          <div className="text-center py-4 animate-in fade-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900 mb-3">กรุณาตรวจสอบอีเมลของคุณ 📧</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              ระบบได้ทำการส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปยังอีเมล <br />
              <strong className="text-slate-900 bg-slate-100 px-2 py-0.5 rounded font-mono">{email}</strong> เรียบร้อยแล้ว<br />
              <span className="text-xs text-slate-500 mt-3 inline-block font-medium bg-slate-50 py-1.5 px-3 rounded-md border border-slate-100">💡 หากไม่พบอีเมลในกล่องจดหมายเข้า (Inbox) กรุณาตรวจสอบในโฟลเดอร์จดหมายขยะ (Spam / Junk)</span>
            </p>

            {warningInfo && (
              <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-left flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-800">
                  <span className="font-bold block mb-1">โหมดจำลองระบบ (Console Fallback)</span>
                  {warningInfo} (เปิดดูใน Terminal ของ VS Code ได้เลยครับ)
                </div>
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setEmail('');
                }}
                className="w-full py-3 px-4 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                ระบุอีเมลใหม่อีกครั้ง
              </button>

              <Link
                href="/sign-in"
                className="w-full block py-3 px-4 rounded-xl text-sm font-bold text-white bg-brand-blue-600 hover:bg-brand-blue-700 transition-colors shadow-sm"
              >
                กลับสู่หน้าเข้าสู่ระบบ
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
