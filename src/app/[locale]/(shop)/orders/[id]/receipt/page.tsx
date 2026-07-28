import { notFound, redirect } from 'next/navigation';
import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import PrintButton from '@/components/PrintButton';

export default async function ReceiptPage({ params }: { params: Promise<{ id: string; locale: string }> }) {
  const { id, locale } = await params;
  const session = await auth();
  const storeEmail = process.env.NEXT_PUBLIC_STORE_EMAIL;
  const storePhone = process.env.NEXT_PUBLIC_STORE_PHONE;
  
  if (!session?.user?.id) {
    redirect(`/${locale}/sign-in`);
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      orderItems: {
        include: {
          product: {
            select: { name: true },
          }
        }
      },
      address: true,
      user: {
        select: { name: true, email: true, phone: true },
      },
    }
  });

  if (!order) {
    notFound();
  }

  // Ensure this order belongs to the current user (or user is ADMIN)
  if (order.userId !== session.user.id && session.user.role !== 'ADMIN') {
    notFound();
  }

  // Calculate subtotal
  const subtotal = order.orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="min-h-screen bg-slate-100 print:bg-white print:p-0 p-4 md:p-8 flex justify-center">
      <div className="w-full max-w-3xl bg-white p-8 md:p-12 shadow-sm rounded-2xl print:shadow-none print:rounded-none">
        
        {/* Print Button (Hidden when printing) */}
        <div className="flex justify-end mb-8 print:hidden">
          <PrintButton orderId={order.id} />
        </div>

        <div id="receipt-document">
        {/* Receipt Header */}
        <div className="flex justify-between items-start border-b border-slate-200 pb-8 mb-8">
          <div>
            <h1 className="text-4xl font-black text-brand-blue-600 tracking-tight">OLDIE GOODIE</h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">เสื้อผ้าวินเทจและเครื่องประดับ</p>
            {(storeEmail || storePhone) && (
              <div className="mt-4 text-sm text-slate-600">
                {storeEmail && <p>อีเมล: {storeEmail}</p>}
                {storePhone && <p>โทรศัพท์: {storePhone}</p>}
              </div>
            )}
          </div>
          <div className="text-right">
            <h2 className="text-3xl font-extrabold text-slate-200 uppercase tracking-widest">ใบเสร็จรับเงิน</h2>
            <div className="mt-4 space-y-1">
              <p className="text-sm font-bold text-slate-800">เลขที่คำสั่งซื้อ: <span className="font-mono text-slate-500">{order.id.slice(0, 8).toUpperCase()}</span></p>
              <p className="text-sm font-bold text-slate-800">วันที่: <span className="font-medium text-slate-500">{new Date(order.createdAt).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}</span></p>
            </div>
          </div>
        </div>

        {/* Customer Details */}
        <div className="flex flex-col sm:flex-row justify-between gap-8 mb-10">
          <div className="flex-1">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">ข้อมูลผู้สั่งซื้อ</h3>
            <p className="font-bold text-slate-800">{order.user.name || 'ลูกค้า'}</p>
            <p className="text-sm text-slate-600 mt-1">{order.user.email}</p>
            {order.user.phone && <p className="text-sm text-slate-600">{order.user.phone}</p>}
          </div>
          
          <div className="flex-1">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">ที่อยู่จัดส่ง</h3>
            {order.address ? (
              <div className="text-sm text-slate-600 leading-relaxed">
                <p className="font-bold text-slate-800">{order.address.recipientName}</p>
                <p>{order.address.fullAddress}</p>
                <p>{order.address.subDistrict}, {order.address.district}</p>
                <p>{order.address.province} {order.address.postalCode}</p>
                <p className="mt-1">โทรศัพท์: {order.address.phone}</p>
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic">ไม่พบข้อมูลที่อยู่จัดส่ง</p>
            )}
          </div>
        </div>

        {/* Order Items Table */}
        <div className="mb-8">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-200">
                <th className="py-3 font-bold text-slate-700 text-sm w-3/5">รายการสินค้า</th>
                <th className="py-3 font-bold text-slate-700 text-sm text-center">จำนวน</th>
                <th className="py-3 font-bold text-slate-700 text-sm text-right">ราคา</th>
                <th className="py-3 font-bold text-slate-700 text-sm text-right">ยอดรวม</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.orderItems.map((item) => (
                <tr key={item.id}>
                  <td className="py-4">
                    <p className="font-bold text-slate-800">{item.product.name}</p>
                    {(item.size || item.color) && (
                      <p className="text-xs text-slate-500 mt-1">
                        {item.size && `ขนาด: ${item.size}`}
                        {item.size && item.color && ' | '}
                        {item.color && `สี: ${item.color}`}
                      </p>
                    )}
                  </td>
                  <td className="py-4 text-center text-slate-600">{item.quantity}</td>
                  <td className="py-4 text-right text-slate-600">฿{item.price.toLocaleString()}</td>
                  <td className="py-4 text-right font-bold text-slate-800">฿{(item.price * item.quantity).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end border-t-2 border-slate-200 pt-6">
          <div className="w-full sm:w-1/2 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">ยอดรวมสินค้า</span>
              <span className="font-medium text-slate-800">฿{subtotal.toLocaleString()}</span>
            </div>
            
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">ค่าจัดส่ง</span>
              <span className="font-medium text-slate-800">฿{order.shippingFee.toLocaleString()}</span>
            </div>

            {order.discountAmount > 0 && (
              <div className="flex justify-between text-sm text-emerald-600">
                <span>ส่วนลด {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span className="font-medium">-฿{order.discountAmount.toLocaleString()}</span>
              </div>
            )}
            
            <div className="flex justify-between items-center border-t border-slate-200 pt-3 mt-3">
              <span className="text-base font-bold text-slate-800">ยอดรวมสุทธิ</span>
              <span className="text-2xl font-black text-brand-blue-600">฿{order.totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 pt-8 border-t border-slate-100 text-center text-xs text-slate-400">
          <p>เอกสารฉบับนี้จัดทำโดยระบบและไม่ต้องลงลายมือชื่อ</p>
          <p className="mt-1">ขอขอบคุณที่ใช้บริการ Oldie Goodie</p>
        </div>

        </div>

      </div>
    </div>
  );
}
