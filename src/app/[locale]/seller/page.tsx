import { getTranslations } from 'next-intl/server';
import { Store, TrendingUp, ShieldCheck, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default async function SellerCentrePage() {
  const t = await getTranslations('Navbar');

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <div className="bg-brand-blue-900 text-white py-20 px-4">
        <div className="container mx-auto max-w-5xl text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6">เริ่มขายสินค้ากับ Oldie Goodie</h1>
          <p className="text-lg md:text-xl text-brand-blue-100 max-w-2xl mx-auto mb-10 leading-relaxed">
            เปลี่ยนเสื้อผ้าวินเทจในตู้ของคุณให้เป็นรายได้ เปิดร้านค้าง่ายๆ วันนี้ และเข้าถึงฐานลูกค้าที่รักแฟชั่นยั่งยืนนับแสนคน
          </p>
          <button className="bg-white text-brand-blue-600 hover:bg-slate-100 font-bold text-lg px-8 py-4 rounded-full shadow-lg transition-transform hover:scale-105">
            ลงทะเบียนผู้ขายใหม่
          </button>
        </div>
      </div>

      {/* Benefits */}
      <div className="container mx-auto max-w-5xl px-4 py-20">
        <h2 className="text-3xl font-bold text-center text-slate-900 mb-16">ทำไมต้องขายกับเรา?</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center">
            <div className="w-16 h-16 bg-blue-50 text-brand-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Store className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-4">เปิดร้านฟรี ไม่มีค่าใช้จ่ายแฝง</h3>
            <p className="text-slate-600 leading-relaxed">
              ลงขายสินค้าได้ไม่จำกัดจำนวนชิ้น โดยไม่มีค่าธรรมเนียมแรกเข้า จ่ายเพียงค่าคอมมิชชันเมื่อขายสินค้าได้เท่านั้น
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <TrendingUp className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-4">เข้าถึงกลุ่มลูกค้าโดยตรง</h3>
            <p className="text-slate-600 leading-relaxed">
              แพลตฟอร์มของเรารวบรวมคนรักแฟชั่นวินเทจโดยเฉพาะ ทำให้สินค้าของคุณมีโอกาสขายออกได้รวดเร็วและตรงกลุ่มเป้าหมาย
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center">
            <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-4">ระบบจัดการร้านค้าครบวงจร</h3>
            <p className="text-slate-600 leading-relaxed">
              มีระบบจัดการสต๊อก ติดตามพัสดุ และสรุปยอดขายที่ใช้งานง่าย พร้อมทีมงานช่วยเหลือตลอด 24 ชั่วโมง
            </p>
          </div>
        </div>
      </div>
      
      {/* FAQ Link */}
      <div className="container mx-auto max-w-3xl px-4 pb-20 text-center">
        <div className="bg-brand-blue-50 border border-brand-blue-100 rounded-2xl p-8 flex flex-col items-center">
          <h3 className="text-xl font-bold text-slate-900 mb-2">มีข้อสงสัยเกี่ยวกับการเป็นผู้ขายใช่ไหม?</h3>
          <p className="text-slate-600 mb-6">อ่านรายละเอียดเพิ่มเติมเกี่ยวกับค่าธรรมเนียมและการจัดส่งได้ที่ศูนย์ช่วยเหลือ</p>
          <Link href="/help" className="flex items-center gap-2 text-brand-blue-600 font-bold hover:underline">
            ไปที่ศูนย์ช่วยเหลือ <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
