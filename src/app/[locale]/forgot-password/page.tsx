'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import { forgotPassword } from '@/app/actions/auth';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resetLink, setResetLink] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('กรุณากรอกอีเมลของคุณ');
      return;
    }

    setIsLoading(true);
    try {
      const res = await forgotPassword(email);
      if (res.error) {
        toast.error(res.error);
      } else if (res.success) {
        toast.success(res.message || 'ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว!');
        if (res.resetLink) {
          setResetLink(res.resetLink);
        }
      }
    } catch (err) {
      toast.error('เกิดข้อผิดพลาดในการส่งลิงก์');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-2xl shadow-xl border border-slate-100">
        <div className="text-center">
          <div className="mx-auto w-14 h-14 bg-brand-blue-50 text-brand-blue-600 rounded-full flex items-center justify-center mb-4 shadow-inner">
            <KeyRound className="w-7 h-7" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            ลืมรหัสผ่าน (Forgot Password)
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            กรุณากรอกอีเมลที่ใช้สมัครสมาชิก ระบบจะสร้างลิงก์สำหรับตั้งค่ารหัสผ่านใหม่ให้กับคุณ
          </p>
        </div>

        {!resetLink ? (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                อีเมลของคุณ (Email Address)
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 text-slate-900 bg-white focus:ring-2 focus:ring-brand-blue-500 focus:border-brand-blue-500 outline-none transition-all"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-brand-blue-600 hover:bg-brand-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              {isLoading ? 'กำลังดำเนินการ...' : 'ส่งลิงก์รีเซ็ตรหัสผ่าน'}
            </button>
          </form>
        ) : (
          <div className="mt-6 p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-lg font-bold text-emerald-900">
              ตรวจสอบอีเมลของคุณ
            </h3>
            <p className="text-sm text-emerald-700">
              ระบบได้สร้างคำขอรีเซ็ตรหัสผ่านสำหรับอีเมล <strong>{email}</strong> เรียบร้อยแล้ว
            </p>
            <div className="pt-2 border-t border-emerald-200/80">
              <p className="text-xs text-slate-500 mb-3">
                * สำหรับโหมดจำลอง (Demo): คุณสามารถคลิกปุ่มด้านล่างเพื่อไปที่หน้าตั้งรหัสผ่านใหม่ได้ทันทีโดยไม่ต้องรอรับอีเมล
              </p>
              <Link
                href={resetLink}
                className="w-full inline-flex items-center justify-center px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg transition-colors shadow-sm"
              >
                ⚡ ไปตั้งรหัสผ่านใหม่ (Reset Now)
              </Link>
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/sign-in"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand-blue-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            กลับไปหน้าเข้าสู่ระบบ (Back to Sign in)
          </Link>
        </div>
      </div>
    </div>
  );
}
