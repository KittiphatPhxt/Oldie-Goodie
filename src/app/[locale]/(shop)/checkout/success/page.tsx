import { Link } from '@/i18n/routing';
import { CheckCircle2, ShoppingBag } from 'lucide-react';

export default function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const orderId = searchParams.orderId as string;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-sm border border-slate-100 p-8 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </div>
        
        <h1 className="text-3xl font-extrabold text-slate-800 mb-2">ยืนยันคำสั่งซื้อเรียบร้อยแล้ว</h1>
        <p className="text-slate-500 mb-6">
          ขอบพระคุณที่เลือกซื้อสินค้ากับ Oldie Goodie ระบบได้รับคำสั่งซื้อและหลักฐานการชำระเงินของท่านเรียบร้อยแล้ว
        </p>

        {orderId && (
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-8 inline-block mx-auto text-left min-w-[200px]">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">เลขที่คำสั่งซื้อ</span>
            <span className="font-mono font-bold text-slate-800 text-lg">ORD-{orderId.slice(-6).toUpperCase()}</span>
          </div>
        )}

        <div className="space-y-3">
          <Link 
            href="/profile/purchases" 
            className="w-full block bg-brand-blue-600 text-white font-bold py-3.5 rounded-xl hover:bg-brand-blue-700 transition"
          >
            ติดตามสถานะคำสั่งซื้อ
          </Link>
          <Link 
            href="/" 
            className="w-full block bg-white border-2 border-slate-100 text-slate-700 font-bold py-3.5 rounded-xl hover:bg-slate-50 hover:border-slate-200 transition flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            เลือกซื้อสินค้าต่อ
          </Link>
        </div>
      </div>
    </div>
  );
}
