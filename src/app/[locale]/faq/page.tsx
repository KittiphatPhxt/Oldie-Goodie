'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    category: "การสั่งซื้อและการชำระเงิน (Ordering & Payment)",
    questions: [
      {
        q: "รองรับวิธีการชำระเงินแบบใดบ้าง?",
        a: "เรารองรับการชำระเงินหลากหลายช่องทาง ได้แก่ การโอนเงินผ่านบัญชีธนาคาร (พร้อมเพย์/QR Code), บัตรเครดิต/เดบิต (Visa, Mastercard, JCB) และบริการเก็บเงินปลายทาง (COD)"
      },
      {
        q: "ฉันสามารถยกเลิกคำสั่งซื้อได้หรือไม่?",
        a: "ท่านสามารถยกเลิกคำสั่งซื้อได้ภายใน 1 ชั่วโมงหลังจากทำการสั่งซื้อ โดยเข้าไปที่เมนู 'การสั่งซื้อของฉัน' และกดปุ่มยกเลิก หากสินค้าเข้าสู่สถานะ 'กำลังเตรียมจัดส่ง' จะไม่สามารถยกเลิกได้"
      }
    ]
  },
  {
    category: "สินค้าและคุณภาพ (Products & Quality)",
    questions: [
      {
        q: "สินค้าวินเทจเป็นของแท้หรือไม่?",
        a: "สินค้าทุกชิ้นผ่านการตรวจสอบความถูกต้องและสภาพอย่างละเอียดจากทีมผู้เชี่ยวชาญของเรา เราคัดสรรเฉพาะสินค้าคุณภาพพรีเมียมและรับประกันความแท้ 100%"
      },
      {
        q: "ร่องรอยการใช้งานบนสินค้าวินเทจคืออะไร?",
        a: "สินค้าวินเทจคือสินค้าที่ผ่านกาลเวลา อาจมีรอยเฟดของสี รอยขาดเล็กน้อย หรือรอยเปื้อนจางๆ ซึ่งถือเป็นเสน่ห์ของงานวินเทจ เราจะถ่ายรูปร่องรอยที่ชัดเจนและแจ้งให้ทราบในรายละเอียดสินค้าทุกครั้ง"
      }
    ]
  },
  {
    category: "บัญชีผู้ใช้งาน (Account & Membership)",
    questions: [
      {
        q: "ลืมรหัสผ่านต้องทำอย่างไร?",
        a: "ท่านสามารถคลิกที่ปุ่ม 'ลืมรหัสผ่าน' ในหน้าเข้าสู่ระบบ ระบบจะส่งลิงก์สำหรับรีเซ็ตรหัสผ่านใหม่ไปยังอีเมลที่ท่านลงทะเบียนไว้"
      },
      {
        q: "การเป็นสมาชิกระดับ Verified Member คืออะไร?",
        a: "สมาชิกระดับ Verified Member คือผู้ใช้งานที่ได้ทำการยืนยันตัวตนผ่านอีเมลและเบอร์โทรศัพท์เรียบร้อยแล้ว ซึ่งจะได้รับสิทธิประโยชน์พิเศษ เช่น โค้ดส่งฟรี และการเข้าถึงสินค้าคอลเลกชันพิเศษก่อนใคร"
      }
    ]
  }
];

export default function FAQPage() {
  const t = useTranslations('Footer');
  const [openIndex, setOpenIndex] = useState<string | null>("0-0");

  const toggleFAQ = (id: string) => {
    setOpenIndex(openIndex === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-brand-blue-900 text-white py-16 md:py-24 px-4 text-center">
        <h1 className="text-3xl md:text-5xl font-extrabold mb-4">{t('faq')}</h1>
        <p className="text-brand-blue-200 max-w-2xl mx-auto text-sm md:text-base">
          รวมคำตอบสำหรับคำถามที่พบบ่อยเกี่ยวกับการบริการของ Oldie Goodie หากท่านมีข้อสงสัยเพิ่มเติม สามารถติดต่อเราได้ตลอดเวลา
        </p>
      </div>

      <div className="container mx-auto px-4 md:px-6 max-w-3xl -mt-10">
        <div className="space-y-8">
          {FAQS.map((group, groupIdx) => (
            <div key={groupIdx} className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-100">
                <h2 className="font-bold text-slate-800 text-lg">{group.category}</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {group.questions.map((faq, faqIdx) => {
                  const id = `${groupIdx}-${faqIdx}`;
                  const isOpen = openIndex === id;
                  
                  return (
                    <div key={faqIdx} className="group">
                      <button 
                        onClick={() => toggleFAQ(id)}
                        className="w-full text-left px-6 py-5 flex items-start justify-between gap-4 focus:outline-none"
                      >
                        <span className={`font-semibold transition-colors ${isOpen ? 'text-brand-blue-600' : 'text-slate-700 group-hover:text-brand-blue-500'}`}>
                          {faq.q}
                        </span>
                        <ChevronDown className={`w-5 h-5 shrink-0 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-brand-blue-500' : ''}`} />
                      </button>
                      <div 
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
                      >
                        <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed pt-0">
                          {faq.a}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
