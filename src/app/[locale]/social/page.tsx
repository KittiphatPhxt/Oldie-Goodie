import { getTranslations } from 'next-intl/server';
import { ThumbsUp, Camera, MessageSquare, MessageCircle, Video } from 'lucide-react';
import Link from 'next/link';

export default async function SocialMediaPage() {
  const t = await getTranslations('Navbar');

  const socialLinks = [
    {
      name: "Facebook",
      handle: "@oldiegoodie.th",
      desc: "อัปเดตคอลเลกชันใหม่ล่าสุด และโปรโมชั่นสุดพิเศษก่อนใคร",
      icon: <ThumbsUp className="w-8 h-8" />,
      color: "bg-blue-600",
      link: "#"
    },
    {
      name: "Instagram",
      handle: "@oldiegoodie_vintage",
      desc: "ไอเดียการแต่งตัวสไตล์วินเทจ และภาพถ่ายสินค้าสวยๆ",
      icon: <Camera className="w-8 h-8" />,
      color: "bg-pink-600",
      link: "#"
    },
    {
      name: "LINE Official",
      handle: "@oldiegoodie",
      desc: "สอบถามข้อมูล สั่งซื้อสินค้า และรับสิทธิพิเศษสำหรับสมาชิก",
      icon: <MessageCircle className="w-8 h-8" />,
      color: "bg-green-500",
      link: "#"
    },
    {
      name: "TikTok",
      handle: "@oldiegoodie.official",
      desc: "วิดีโอไลฟ์สไตล์ เทคนิคการดูเสื้อวินเทจ และเบื้องหลังร้าน",
      icon: <Video className="w-8 h-8" />,
      color: "bg-slate-900",
      link: "#"
    },
    {
      name: "X (Twitter)",
      handle: "@oldiegoodie_th",
      desc: "ติดตามเทรนด์แฟชั่นวินเทจ และพูดคุยแลกเปลี่ยนความคิดเห็น",
      icon: <MessageSquare className="w-8 h-8" />,
      color: "bg-slate-800",
      link: "#"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-brand-blue-700 to-brand-blue-500 text-white py-16 md:py-24 px-4 text-center">
        <h1 className="text-3xl md:text-5xl font-extrabold mb-4">{t('follow_us')}</h1>
        <p className="text-brand-blue-100 max-w-2xl mx-auto text-sm md:text-base">
          มาร่วมเป็นส่วนหนึ่งของคอมมูนิตี้คนรักแฟชั่นวินเทจ ติดตามเราได้ในทุกช่องทางที่คุณชื่นชอบ
        </p>
      </div>

      <div className="container mx-auto px-4 md:px-6 max-w-5xl -mt-10 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {socialLinks.map((social, index) => (
            <Link href={social.link} key={index} target="_blank" rel="noopener noreferrer">
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group h-full flex flex-col">
                <div className={`w-16 h-16 ${social.color} text-white rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  {social.icon}
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-1">{social.name}</h2>
                <p className="text-brand-blue-600 font-medium text-sm mb-3">{social.handle}</p>
                <p className="text-slate-600 text-sm leading-relaxed flex-1">
                  {social.desc}
                </p>
                <div className="mt-6 pt-4 border-t border-slate-100 text-sm font-bold text-slate-400 group-hover:text-brand-blue-600 transition-colors flex items-center justify-between">
                  <span>ติดตามเลย</span>
                  <span>→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
