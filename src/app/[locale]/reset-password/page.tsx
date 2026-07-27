'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!token) {
    return (
      <div className="text-center py-6">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-2xl font-extrabold text-slate-900 mb-2">ไม่พบ Token รีเซ็ตรหัสผ่าน</h3>
        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
          ลิงก์ที่คุณกดเข้ามาไม่ถูกต้องหรือขาด Token ยืนยันความปลอดภัย กรุณาทำรายการขอรีเซ็ตใหม่อีกครั้งครับ
        </p>
        <Link
          href="/forgot-password"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white bg-brand-blue-600 hover:bg-brand-blue-700 transition-colors shadow-md"
        >
          ขอลิงก์รีเซ็ตรหัสผ่านใหม่
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error('รหัสผ่านทั้งสองช่องไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง');
      return;
    }

    if (password.length < 6) {
      toast.error('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'เปลี่ยนรหัสผ่านใหม่สำเร็จแล้ว');
        setIsSuccess(true);
      } else {
        toast.error(data.error || 'เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน');
      }
    } catch (error) {
      toast.error('ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {!isSuccess ? (
        <>
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-brand-blue-100 text-brand-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
              <Lock className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">ตั้งรหัสผ่านใหม่</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              กรุณากำหนดรหัสผ่านใหม่สำหรับบัญชีของคุณ โดยต้องมีความยาวอย่างน้อย 6 ตัวอักษรครับ
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                รหัสผ่านใหม่ (New Password)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-3 rounded-xl border border-slate-300 text-slate-900 bg-white focus:ring-2 focus:ring-brand-blue-500 focus:border-brand-blue-500 transition-all outline-none shadow-sm"
                  placeholder="••••••••"
                />
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                ยืนยันรหัสผ่านใหม่ (Confirm New Password)
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-3 rounded-xl border border-slate-300 text-slate-900 bg-white focus:ring-2 focus:ring-brand-blue-500 focus:border-brand-blue-500 transition-all outline-none shadow-sm"
                  placeholder="••••••••"
                />
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl shadow-md text-base font-bold text-white bg-gradient-to-r from-brand-blue-600 to-cyan-600 hover:from-brand-blue-700 hover:to-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-[0.99]"
            >
              {isLoading ? 'กำลังเปลี่ยนรหัสผ่าน...' : 'บันทึกรหัสผ่านใหม่'}
            </button>
          </form>

          <div className="mt-8 text-center border-t border-slate-100 pt-6">
            <Link
              href="/sign-in"
              className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-brand-blue-600 transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> ยกเลิกกลับไปหน้าเข้าสู่ระบบ
            </Link>
          </div>
        </>
      ) : (
        <div className="text-center py-6 animate-in fade-in zoom-in-95 duration-300">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900 mb-3">เปลี่ยนรหัสผ่านสำเร็จแล้ว! 🎉</h3>
          <p className="text-sm text-slate-600 leading-relaxed mb-8">
            รหัสผ่านใหม่ของคุณถูกบันทึกลงระบบเรียบร้อยแล้ว ตอนนี้คุณสามารถใช้รหัสผ่านใหม่เพื่อเข้าสู่ระบบได้ทันทีครับ
          </p>
          <Link
            href="/sign-in"
            className="w-full block py-3.5 px-4 rounded-xl text-base font-bold text-white bg-brand-blue-600 hover:bg-brand-blue-700 transition-colors shadow-md"
          >
            ไปที่หน้าเข้าสู่ระบบ (Sign In)
          </Link>
        </div>
      )}
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[calc(100vh-180px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-900 via-slate-800 to-brand-blue-950 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-brand-blue-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full bg-white/95 backdrop-blur-xl p-8 sm:p-10 rounded-2xl shadow-2xl border border-white/20 relative z-10 transition-all duration-300">
        <Suspense fallback={<div className="text-center py-12 font-bold text-slate-500">กำลังโหลด...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
