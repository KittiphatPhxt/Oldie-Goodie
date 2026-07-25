import { getTranslations } from 'next-intl/server';
import { Ruler } from 'lucide-react';

export default async function SizeGuidePage() {
  const t = await getTranslations('Footer');

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-20 max-w-4xl">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-brand-blue-50 text-brand-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Ruler className="w-8 h-8" />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">{t('size_guide')}</h1>
          <p className="text-slate-500 max-w-xl mx-auto">
            เนื่องจากสินค้าวินเทจเป็นสินค้าจากหลากหลายยุคสมัยและแบรนด์ ป้ายไซส์ที่ติดมากับเสื้ออาจไม่ตรงกับมาตรฐานปัจจุบัน 
            ทางร้านจึงใช้วิธีการวัดขนาดจริงจากตัวเสื้อเป็นหลัก (หน่วยเป็นนิ้ว)
          </p>
        </div>
        
        <div className="bg-slate-50 rounded-3xl p-6 md:p-10 border border-slate-100 mb-10">
          <h2 className="text-xl font-bold text-slate-900 mb-6">วิธีการวัดขนาดเสื้อยืดและแจ็คเก็ต (T-Shirts & Jackets)</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center text-brand-blue-600 font-bold shrink-0">1</div>
                <div>
                  <h3 className="font-bold text-slate-800">รอบอก (Chest)</h3>
                  <p className="text-sm text-slate-600 mt-1">วัดจากใต้รักแร้ซ้ายไปขวา แล้วคูณสอง (เช่น วัดได้ 20 นิ้ว = รอบอก 40 นิ้ว)</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center text-brand-blue-600 font-bold shrink-0">2</div>
                <div>
                  <h3 className="font-bold text-slate-800">ความยาว (Length)</h3>
                  <p className="text-sm text-slate-600 mt-1">วัดจากจุดสูงสุดของคอเสื้อด้านหลัง จนถึงชายเสื้อด้านล่าง</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center text-brand-blue-600 font-bold shrink-0">3</div>
                <div>
                  <h3 className="font-bold text-slate-800">ความยาวแขน (Sleeve)</h3>
                  <p className="text-sm text-slate-600 mt-1">วัดจากรอยต่อหัวไหล่ จนถึงปลายแขนเสื้อ</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <table className="w-full text-sm text-center">
                <thead>
                  <tr className="border-b-2 border-brand-blue-100 bg-brand-blue-50/50">
                    <th className="py-3 px-2 font-bold text-slate-800">Size โดยประมาณ</th>
                    <th className="py-3 px-2 font-bold text-slate-800">รอบอก (นิ้ว)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 font-semibold text-slate-900">S</td>
                    <td className="py-3">34" - 36"</td>
                  </tr>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 font-semibold text-slate-900">M</td>
                    <td className="py-3">38" - 40"</td>
                  </tr>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 font-semibold text-slate-900">L</td>
                    <td className="py-3">42" - 44"</td>
                  </tr>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 font-semibold text-slate-900">XL</td>
                    <td className="py-3">46" - 48"</td>
                  </tr>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 font-semibold text-slate-900">2XL (Oversize)</td>
                    <td className="py-3">50" ขึ้นไป</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <div className="text-center text-slate-500 text-sm">
          <p>เพื่อความแม่นยำที่สุด แนะนำให้นำเสื้อตัวเก่งของคุณมาวางราบกับพื้นแล้วใช้สายวัดเทียบสัดส่วนตามวิธีด้านบน</p>
        </div>
      </div>
    </div>
  );
}
