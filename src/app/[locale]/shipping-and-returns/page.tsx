import { getTranslations } from 'next-intl/server';
import { Truck, RotateCcw, ShieldCheck, Clock } from 'lucide-react';

export default async function ShippingAndReturnsPage() {
  const t = await getTranslations('Footer');

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-20 max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">{t('shipping_returns')}</h1>
          <p className="text-slate-500">นโยบายการจัดส่งและเงื่อนไขการคืนสินค้าอย่างเป็นทางการ</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Shipping Policy */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200/80">
            <div className="flex items-center gap-4 mb-8 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 bg-blue-50 text-brand-blue-600 rounded-2xl flex items-center justify-center">
                <Truck className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">การจัดส่งสินค้า</h2>
            </div>
            
            <div className="space-y-6 text-slate-600 leading-relaxed text-sm">
              <div>
                <h3 className="font-bold text-slate-900 text-base mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand-blue-500" /> ระยะเวลาการจัดส่ง
                </h3>
                <p>
                  เราดำเนินการจัดส่งสินค้าทุกวันจันทร์ - เสาร์ (เว้นวันหยุดนักขัตฤกษ์) 
                  คำสั่งซื้อที่ได้รับการยืนยันการชำระเงินก่อนเวลา 14:00 น. จะถูกจัดส่งภายในวันเดียวกัน
                </p>
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  <li>กรุงเทพฯ และปริมณฑล: 1-2 วันทำการ</li>
                  <li>ต่างจังหวัด: 2-4 วันทำการ</li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 text-base mb-2">อัตราค่าจัดส่ง</h3>
                <p>
                  ค่าจัดส่งเริ่มต้นที่ 40 บาท ทั่วประเทศ และ <strong>จัดส่งฟรี!</strong> สำหรับยอดสั่งซื้อตั้งแต่ 990 บาทขึ้นไป
                </p>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 text-base mb-2">การติดตามสถานะ</h3>
                <p>
                  เมื่อสินค้าถูกจัดส่ง ท่านจะได้รับหมายเลขติดตามพัสดุ (Tracking Number) ทางอีเมล หรือสามารถตรวจสอบได้ที่เมนู "การสั่งซื้อของฉัน" (My Purchases)
                </p>
              </div>
            </div>
          </div>

          {/* Returns Policy */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200/80">
            <div className="flex items-center gap-4 mb-8 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                <RotateCcw className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">การคืนสินค้าและการคืนเงิน</h2>
            </div>
            
            <div className="space-y-6 text-slate-600 leading-relaxed text-sm">
              <div>
                <h3 className="font-bold text-slate-900 text-base mb-2 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" /> เงื่อนไขการรับเปลี่ยน/คืน
                </h3>
                <p>
                  บริษัทยินดีรับเปลี่ยนหรือคืนสินค้าภายใน <strong>7 วัน</strong> นับจากวันที่ท่านได้รับสินค้า โดยมีเงื่อนไขดังนี้:
                </p>
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  <li>สินค้าชำรุด หรือเสียหายจากการจัดส่ง</li>
                  <li>บริษัทจัดส่งสินค้าผิดแบบ ผิดสี หรือผิดไซส์</li>
                  <li>สินค้าต้องอยู่ในสภาพเดิม ไม่ผ่านการซัก รีด หรือดัดแปลงใดๆ</li>
                </ul>
              </div>

              <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl">
                <p className="text-amber-800 font-medium text-xs">
                  <strong>หมายเหตุ:</strong> เนื่องจากสินค้าส่วนใหญ่เป็นสินค้าวินเทจมือสอง อาจมีร่องรอยการใช้งานตามสภาพ (Defect) ซึ่งบริษัทได้ระบุไว้ในรายละเอียดสินค้าแล้ว กรณีนี้จะไม่สามารถขอคืนสินค้าได้
                </p>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 text-base mb-2">ขั้นตอนการขอคืนเงิน</h3>
                <p>
                  กรุณาติดต่อแผนกลูกค้าสัมพันธ์ผ่านเมนู "ติดต่อเรา" พร้อมแนบรูปถ่ายสินค้าและหมายเลขคำสั่งซื้อ 
                  เมื่อบริษัทได้รับสินค้าคืนและตรวจสอบความเรียบร้อย จะดำเนินการคืนเงินภายใน 3-5 วันทำการ
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
