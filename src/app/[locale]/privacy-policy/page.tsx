import { getTranslations } from 'next-intl/server';

export default async function PrivacyPolicyPage() {
  const t = await getTranslations('Footer');
  const storeEmail = process.env.NEXT_PUBLIC_STORE_EMAIL;
  const storePhone = process.env.NEXT_PUBLIC_STORE_PHONE;
  const storeAddress = process.env.NEXT_PUBLIC_STORE_ADDRESS;

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-20 max-w-4xl">
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-8">{t('privacy_policy')}</h1>
        
        <div className="prose prose-slate max-w-none text-slate-700 leading-loose">
          <p className="font-semibold text-lg mb-6">
            อัปเดตล่าสุด: กรกฎาคม 2569
          </p>

          <p>
            ร้าน Oldie Goodie ให้ความสำคัญและเคารพสิทธิความเป็นส่วนตัวของข้อมูลส่วนบุคคลของท่าน
            นโยบายความเป็นส่วนตัวฉบับนี้จัดทำขึ้นเพื่อให้ท่านรับทราบถึงนโยบายในการจัดเก็บ รวบรวม ใช้ และเปิดเผยข้อมูลส่วนบุคคลของท่าน 
            ในฐานะผู้ใช้งานเว็บไซต์และแพลตฟอร์มของ Oldie Goodie อย่างเป็นทางการ ตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)
          </p>

          <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">1. ข้อมูลส่วนบุคคลที่เราจัดเก็บ</h2>
          <p>
            เราทำการรวบรวมข้อมูลส่วนบุคคลของท่านเพื่อมอบประสบการณ์การช้อปปิ้งที่ดีที่สุด โดยข้อมูลที่เราจัดเก็บอาจประกอบด้วย:
          </p>
          <ul className="list-disc pl-6 space-y-2 mb-6">
            <li><strong>ข้อมูลระบุตัวตน:</strong> ชื่อ-นามสกุลและชื่อผู้ใช้งาน</li>
            <li><strong>ข้อมูลการติดต่อ:</strong> อีเมล หมายเลขโทรศัพท์ และที่อยู่สำหรับจัดส่ง</li>
            <li><strong>ข้อมูลการทำธุรกรรม:</strong> ประวัติคำสั่งซื้อและหลักฐานการชำระเงินผ่านพร้อมเพย์</li>
            <li><strong>ข้อมูลทางเทคนิค:</strong> หมายเลขไอพี, ข้อมูลเบราว์เซอร์, ประวัติการเข้าชมเว็บไซต์ และคุกกี้</li>
          </ul>

          <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">2. วัตถุประสงค์ในการใช้ข้อมูลส่วนบุคคล</h2>
          <p>เรานำข้อมูลส่วนบุคคลของท่านไปใช้เพื่อวัตถุประสงค์ดังต่อไปนี้:</p>
          <ul className="list-disc pl-6 space-y-2 mb-6">
            <li>เพื่อดำเนินการรับคำสั่งซื้อ จัดส่งสินค้า และให้บริการหลังการขาย</li>
            <li>เพื่อจัดการบัญชีผู้ใช้งานของท่าน และตรวจสอบความถูกต้องของข้อมูล</li>
            <li>เพื่อนำเสนอสินค้า บริการ โปรโมชั่น และสิทธิพิเศษที่ตรงกับความสนใจของท่าน (ในกรณีที่ท่านได้ให้ความยินยอม)</li>
            <li>เพื่อวิเคราะห์และปรับปรุงประสิทธิภาพการทำงานของแพลตฟอร์มของเรา</li>
            <li>เพื่อปฏิบัติตามกฎหมายและข้อบังคับที่เกี่ยวข้อง</li>
          </ul>

          <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">3. การเปิดเผยข้อมูลส่วนบุคคล</h2>
          <p>
            เราจะไม่เปิดเผยข้อมูลส่วนบุคคลของท่านแก่บุคคลภายนอก ยกเว้นในกรณีที่มีความจำเป็นเพื่อการให้บริการ เช่น 
            ผู้ให้บริการโลจิสติกส์และการจัดส่งพัสดุ ผู้ให้บริการระบบชำระเงิน หรือเมื่อได้รับการร้องขอตามขั้นตอนทางกฎหมายจากหน่วยงานของรัฐที่มีอำนาจ
          </p>

          <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">4. สิทธิของเจ้าของข้อมูลส่วนบุคคล</h2>
          <p>ตามกฎหมายคุ้มครองข้อมูลส่วนบุคคล ท่านมีสิทธิดังต่อไปนี้:</p>
          <ul className="list-disc pl-6 space-y-2 mb-6">
            <li>สิทธิในการขอเข้าถึงและขอรับสำเนาข้อมูลส่วนบุคคลของท่าน</li>
            <li>สิทธิในการขอแก้ไขข้อมูลส่วนบุคคลให้ถูกต้อง เป็นปัจจุบัน และสมบูรณ์</li>
            <li>สิทธิในการขอให้ลบหรือทำลายข้อมูลส่วนบุคคลของท่าน</li>
            <li>สิทธิในการเพิกถอนความยินยอมในการประมวลผลข้อมูลส่วนบุคคลที่ท่านเคยให้ไว้กับเรา</li>
          </ul>

          <h2 className="text-xl font-bold text-slate-900 mt-10 mb-4">5. การติดต่อเรา</h2>
          <p>
            หากท่านมีข้อสงสัยเกี่ยวกับนโยบายความเป็นส่วนตัวฉบับนี้ หรือต้องการใช้สิทธิในฐานะเจ้าของข้อมูลส่วนบุคคล ท่านสามารถติดต่อเราได้ที่:
          </p>
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 mt-4">
            <p className="mb-2"><strong>ร้าน Oldie Goodie</strong></p>
            {storeAddress && <p className="mb-2">{storeAddress}</p>}
            {storeEmail && <p className="mb-2">{storeEmail}</p>}
            {storePhone && <p>{storePhone}</p>}
            {!storeAddress && !storeEmail && !storePhone && (
              <p>กรุณาติดต่อผ่านแบบฟอร์มในหน้าติดต่อเรา</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
