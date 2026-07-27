'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { resetPassword } from '@/app/actions/auth';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams?.get('email') || '';

  const [email, setEmail] = useState(emailParam);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('กรุณาระบุอีเมลที่ต้องการเปลี่ยนรหัสผ่าน');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      return;
    }

    setIsLoading(true);
    try {
      const res = await resetPassword({ email, newPassword });
      if (res.error) {
        toast.error(res.error);
      } else if (res.success) {
        toast.success(res.message || 'เปลี่ยนรหัสผ่านใหม่สำเร็จ!');
        setIsSuccess(true);
        setTimeout(() => {
          router.push('/sign-in');
        }, 2000);
      }
    } catch (err) {
      toast.error('เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="text-center space-y-6 py-6">
        <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto animate-bounce" />
        <h3 className="text-2xl font-extrabold text-slate-900">
          ตั้งรหัสผ่านใหม่สำเร็จแล้ว!
        </h3>
        <p className="text-sm text-slate-600">
          ระบบกำลังนำคุณไปยังหน้าเข้าสู่ระบบ (Sign in) ในอีกสักครู่...
        </p>
        <div className="pt-4">
          <Link
            href="/sign-in"
            className="inline-flex items-center justify-center px-6 py-3 bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold rounded-xl transition-colors shadow-sm"
          >
            เข้าสู่ระบบทันที (Go to Sign in)
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">
          อีเมลบัญชีผู้ใช้ (Email Address)
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          readOnly={!!emailParam}
          className={`w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-900 focus:ring-2 focus:ring-brand-blue-500 focus:border-brand-blue-500 outline-none transition-all ${
            emailParam ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white'
          }`}
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">
          รหัสผ่านใหม่ (New Password)
        </label>
        <div className="relative">
          <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 text-slate-900 bg-white focus:ring-2 focus:ring-brand-blue-500 focus:border-brand-blue-500 outline-none transition-all"
            placeholder="อย่างน้อย 6 ตัวอักษร"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-2">
          ยืนยันรหัสผ่านใหม่ (Confirm New Password)
        </label>
        <div className="relative">
          <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 text-slate-900 bg-white focus:ring-2 focus:ring-brand-blue-500 focus:border-brand-blue-500 outline-none transition-all"
            placeholder="พิมพ์รหัสผ่านใหม่อีกครั้ง"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-brand-blue-600 hover:bg-brand-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
      >
        {isLoading ? 'กำลังบันทึกรหัสผ่าน...' : 'บันทึกรหัสผ่านใหม่ (Reset Password)'}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-2xl shadow-xl border border-slate-100">
        <div className="text-center">
          <div className="mx-auto w-14 h-14 bg-brand-blue-50 text-brand-blue-600 rounded-full flex items-center justify-center mb-4 shadow-inner">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            ตั้งรหัสผ่านใหม่
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            กำหนดรหัสผ่านใหม่สำหรับบัญชีของคุณเพื่อความปลอดภัย
          </p>
        </div>

        <Suspense fallback={<div className="text-center py-8 text-slate-500">กำลังโหลด...</div>}>
          <ResetPasswordForm />
        </Suspense>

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
