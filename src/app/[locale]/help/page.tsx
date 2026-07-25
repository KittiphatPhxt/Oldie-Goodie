import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Search, Package, ShieldAlert, CreditCard, UserCircle, Truck, HelpCircle, ArrowRight } from 'lucide-react';

export default async function HelpCenterPage() {
  const t = await getTranslations('Navbar');

  const helpTopics = [
    { title: "การติดตามพัสดุ", icon: <Truck className="w-6 h-6" />, link: "/shipping-and-returns" },
    { title: "การชำระเงิน", icon: <CreditCard className="w-6 h-6" />, link: "/faq" },
    { title: "การคืนสินค้าและคืนเงิน", icon: <ShieldAlert className="w-6 h-6" />, link: "/shipping-and-returns" },
    { title: "จัดการบัญชีผู้ใช้", icon: <UserCircle className="w-6 h-6" />, link: "/profile" },
    { title: "คำสั่งซื้อของฉัน", icon: <Package className="w-6 h-6" />, link: "/profile" },
    { title: "ข้อสงสัยอื่นๆ", icon: <HelpCircle className="w-6 h-6" />, link: "/faq" },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-brand-blue-600 py-16 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-6">ศูนย์ช่วยเหลือ (Help Center)</h1>
          <p className="text-brand-blue-100 mb-8 max-w-xl mx-auto text-lg">
            เราจะช่วยเหลือคุณอย่างไรได้บ้าง? ค้นหาคำตอบของปัญหาที่คุณพบได้ที่นี่
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <input 
              type="text" 
              placeholder="ค้นหาบทความ, หัวข้อ, หรือปัญหาที่คุณพบ..."
              className="w-full px-6 py-4 pl-14 rounded-2xl bg-white text-slate-900 shadow-lg border-0 focus:ring-4 focus:ring-brand-blue-400 outline-none transition-all"
            />
            <Search className="w-6 h-6 text-slate-400 absolute left-5 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 max-w-5xl py-16">
        <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">หมวดหมู่ความช่วยเหลือ</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {helpTopics.map((topic, index) => (
            <Link href={topic.link} key={index}>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-brand-blue-400 hover:shadow-md transition-all group flex flex-col h-full">
                <div className="w-12 h-12 bg-slate-50 group-hover:bg-brand-blue-50 text-slate-600 group-hover:text-brand-blue-600 rounded-xl flex items-center justify-center mb-4 transition-colors">
                  {topic.icon}
                </div>
                <h3 className="font-bold text-slate-900 group-hover:text-brand-blue-600 transition-colors">
                  {topic.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>

        {/* Contact Support Banner */}
        <div className="mt-16 bg-white rounded-3xl p-8 md:p-12 border border-slate-200 text-center shadow-sm max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">ไม่พบคำตอบที่คุณต้องการใช่ไหม?</h2>
          <p className="text-slate-600 mb-8">
            ทีมงานฝ่ายลูกค้าสัมพันธ์ของเราพร้อมดูแลและให้ความช่วยเหลือคุณในทุกเรื่อง
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/faq" className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-colors">
              ดูคำถามที่พบบ่อย (FAQ)
            </Link>
            <Link href="/contact-us" className="px-6 py-3 bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold rounded-xl transition-colors flex items-center gap-2">
              ติดต่อแอดมินโดยตรง <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
