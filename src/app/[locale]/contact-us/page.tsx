'use client';

import { FormEvent, useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { toast } from 'sonner';

const STORE_EMAIL = process.env.NEXT_PUBLIC_STORE_EMAIL;
const STORE_PHONE = process.env.NEXT_PUBLIC_STORE_PHONE;
const STORE_ADDRESS = process.env.NEXT_PUBLIC_STORE_ADDRESS;

export default function ContactUsPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          subject: data.get('subject'),
          message: data.get('message'),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      toast.success('ส่งข้อความเรียบร้อยแล้ว ทีมงานจะติดต่อกลับโดยเร็วที่สุด');
      form.reset();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'ไม่สามารถส่งข้อความได้');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">ติดต่อเรา</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            หากท่านมีข้อสงสัยเกี่ยวกับสินค้า คำสั่งซื้อ หรือการจัดส่ง กรุณาส่งรายละเอียดผ่านแบบฟอร์ม
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <section className="rounded-3xl border border-sky-100 bg-sky-50 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">ข้อมูลติดต่อร้านค้า</h2>
            <div className="mt-6 space-y-5 text-sm text-slate-700">
              {STORE_EMAIL && (
                <a className="flex items-start gap-3 hover:text-sky-700" href={`mailto:${STORE_EMAIL}`}>
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
                  <span>{STORE_EMAIL}</span>
                </a>
              )}
              {STORE_PHONE && (
                <a className="flex items-start gap-3 hover:text-sky-700" href={`tel:${STORE_PHONE}`}>
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
                  <span>{STORE_PHONE}</span>
                </a>
              )}
              {STORE_ADDRESS && (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
                  <span>{STORE_ADDRESS}</span>
                </div>
              )}
              {!STORE_EMAIL && !STORE_PHONE && !STORE_ADDRESS && (
                <p className="leading-7">
                  ข้อมูลช่องทางติดต่ออยู่ระหว่างการปรับปรุง กรุณาใช้แบบฟอร์มด้านล่าง
                </p>
              )}
            </div>
          </section>

          <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">ส่งข้อความถึงทีมงาน</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">
                ชื่อและนามสกุล
                <input name="name" required minLength={2} maxLength={100} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal" />
              </label>
              <label className="text-sm font-semibold text-slate-700">
                อีเมล
                <input name="email" type="email" required maxLength={254} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal" />
              </label>
            </div>
            <label className="block text-sm font-semibold text-slate-700">
              หัวข้อ
              <input name="subject" required minLength={2} maxLength={120} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              รายละเอียด
              <textarea name="message" required minLength={10} maxLength={3000} rows={6} className="mt-2 w-full resize-y rounded-xl border border-slate-300 px-4 py-3 font-normal" />
            </label>
            <button disabled={isSubmitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 font-bold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60">
              <Send className="h-4 w-4" />
              {isSubmitting ? 'กำลังส่งข้อความ...' : 'ส่งข้อความ'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
