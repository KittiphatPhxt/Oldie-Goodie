'use client';

import { useTranslations } from 'next-intl';
import { MapPin, Mail, Phone, Clock, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

export default function ContactUsPage() {
  const t = useTranslations('Footer');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success('ข้อความของคุณถูกส่งเรียบร้อยแล้ว ทีมงานจะติดต่อกลับโดยเร็วที่สุด');
      (e.target as HTMLFormElement).reset();
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header Banner */}
      <div className="bg-brand-blue-900 text-white py-16 md:py-24 px-4 text-center">
        <h1 className="text-3xl md:text-5xl font-extrabold mb-4">{t('contact_us')}</h1>
        <p className="text-brand-blue-200 max-w-2xl mx-auto text-sm md:text-base">
          หากท่านมีข้อสงสัย ต้องการความช่วยเหลือ หรือแนะนำติชม สามารถติดต่อทีมงาน Oldie Goodie ได้ผ่านช่องทางด้านล่างนี้
        </p>
      </div>

      <div className="container mx-auto px-4 md:px-6 max-w-6xl -mt-10 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* Contact Information Cards */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200/80">
              <h2 className="text-xl font-bold text-slate-900 mb-6">{t('contact')}</h2>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-blue-50 text-brand-blue-600 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">ที่อยู่สำนักงานใหญ่</h3>
                    <p className="text-slate-600 text-sm mt-1 leading-relaxed">
                      123 ถนนสุขุมวิท แขวงคลองเตยเหนือ เขตวัฒนา กรุงเทพมหานคร 10110
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-blue-50 text-brand-blue-600 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">อีเมล</h3>
                    <p className="text-brand-blue-600 font-medium text-sm mt-1 hover:underline cursor-pointer">
                      support@oldiegoodie.com
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-blue-50 text-brand-blue-600 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">โทรศัพท์</h3>
                    <p className="text-slate-600 font-medium text-sm mt-1">
                      02-XXX-XXXX
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-blue-50 text-brand-blue-600 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">เวลาทำการ</h3>
                    <p className="text-slate-600 text-sm mt-1 leading-relaxed">
                      วันจันทร์ - ศุกร์: 09:00 - 18:00 น.<br/>
                      วันเสาร์ - อาทิตย์ และวันหยุดนักขัตฤกษ์: ปิดทำการ
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-3 bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-slate-200/80">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">ส่งข้อความถึงเรา</h2>
            <p className="text-slate-500 text-sm mb-8">กรอกรายละเอียดด้านล่างเพื่อให้ทีมงานติดต่อกลับ</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">ชื่อ - นามสกุล *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="นาย วินเทจ สุดคลาสสิก"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500 focus:bg-white transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">อีเมล *</label>
                  <input 
                    type="email" 
                    required
                    placeholder="your@email.com"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">หัวข้อที่ต้องการติดต่อ *</label>
                <select 
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500 focus:bg-white transition-colors"
                >
                  <option value="">-- กรุณาเลือกหัวข้อ --</option>
                  <option value="order">สอบถามข้อมูลสินค้า / คำสั่งซื้อ</option>
                  <option value="shipping">การจัดส่ง / ติดตามพัสดุ</option>
                  <option value="return">แจ้งเปลี่ยน / คืนสินค้า</option>
                  <option value="other">เรื่องอื่นๆ (ข้อเสนอแนะ/ติชม)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">ข้อความ *</label>
                <textarea 
                  required
                  rows={5}
                  placeholder="รายละเอียดที่ต้องการสอบถาม..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500 focus:bg-white transition-colors resize-none"
                ></textarea>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full sm:w-auto bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold px-8 py-3.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>กำลังส่งข้อมูล...</>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> ส่งข้อความ
                  </>
                )}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
