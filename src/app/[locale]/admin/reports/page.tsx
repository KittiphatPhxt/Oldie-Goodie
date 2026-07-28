import Link from 'next/link';
import {
  BadgeDollarSign,
  BookOpenCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  PackageCheck,
  ReceiptText,
  ShoppingBag,
  QrCode,
} from 'lucide-react';
import prisma from '@/lib/prisma';
import {
  addDaysToDateKey,
  enumerateDateKeys,
  formatThaiDateKey,
  getBangkokDateKey,
  getBangkokMonthRange,
  normalizeReportMonth,
  shiftMonth,
  STORE_TIME_ZONE,
} from '@/lib/accounting';

const money = new Intl.NumberFormat('th-TH', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const number = new Intl.NumberFormat('th-TH');

function formatMoney(value: number) {
  return `฿${money.format(value)}`;
}

function getPaymentProviderLabel(provider?: string | null) {
  if (provider === 'PROMPTPAY') return 'พร้อมเพย์ (คิวอาร์โค้ด)';
  return 'ไม่ระบุช่องทาง';
}

type DailySales = {
  dateKey: string;
  orderCount: number;
  itemCount: number;
  merchandiseAmount: number;
  discountAmount: number;
  shippingFee: number;
  netAmount: number;
};

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string | string[] }>;
}) {
  const query = await searchParams;
  const selectedMonth = normalizeReportMonth(query.month);
  const monthRange = getBangkokMonthRange(selectedMonth);

  const [paidOrders, pendingPaymentCount, cancelledOrderCount] = await Promise.all([
    prisma.order.findMany({
      where: {
        status: { not: 'CANCELLED' },
        payment: {
          is: {
            status: 'COMPLETED',
            updatedAt: { gte: monthRange.start, lt: monthRange.end },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        createdAt: true,
        totalAmount: true,
        discountAmount: true,
        shippingFee: true,
        couponCode: true,
        user: { select: { name: true, email: true } },
        payment: { select: { provider: true, transactionId: true, updatedAt: true } },
        orderItems: { select: { quantity: true } },
      },
    }),
    prisma.payment.count({
      where: {
        createdAt: { gte: monthRange.start, lt: monthRange.end },
        status: 'PENDING',
      },
    }),
    prisma.order.count({
      where: {
        createdAt: { gte: monthRange.start, lt: monthRange.end },
        status: 'CANCELLED',
      },
    }),
  ]);

  paidOrders.sort((first, second) => {
    const firstPaidAt = first.payment?.updatedAt || first.createdAt;
    const secondPaidAt = second.payment?.updatedAt || second.createdAt;
    return secondPaidAt.getTime() - firstPaidAt.getTime();
  });

  const todayKey = getBangkokDateKey(new Date());
  const dailyEndKey = selectedMonth === todayKey.slice(0, 7)
    ? addDaysToDateKey(todayKey, 1)
    : monthRange.endKey;

  const dailySales = new Map<string, DailySales>(
    enumerateDateKeys(monthRange.startKey, dailyEndKey).map((dateKey) => [
      dateKey,
      {
        dateKey,
        orderCount: 0,
        itemCount: 0,
        merchandiseAmount: 0,
        discountAmount: 0,
        shippingFee: 0,
        netAmount: 0,
      },
    ]),
  );

  for (const order of paidOrders) {
    const paidAt = order.payment?.updatedAt || order.createdAt;
    const dateKey = getBangkokDateKey(paidAt);
    const summary = dailySales.get(dateKey);
    if (!summary) continue;

    const merchandiseAmount = Math.max(0, order.totalAmount - order.shippingFee + order.discountAmount);
    summary.orderCount += 1;
    summary.itemCount += order.orderItems.reduce((sum, item) => sum + item.quantity, 0);
    summary.merchandiseAmount += merchandiseAmount;
    summary.discountAmount += order.discountAmount;
    summary.shippingFee += order.shippingFee;
    summary.netAmount += order.totalAmount;
  }

  const dailyRows = Array.from(dailySales.values()).reverse();
  const totals = dailyRows.reduce(
    (result, day) => ({
      orderCount: result.orderCount + day.orderCount,
      itemCount: result.itemCount + day.itemCount,
      merchandiseAmount: result.merchandiseAmount + day.merchandiseAmount,
      discountAmount: result.discountAmount + day.discountAmount,
      shippingFee: result.shippingFee + day.shippingFee,
      netAmount: result.netAmount + day.netAmount,
    }),
    {
      orderCount: 0,
      itemCount: 0,
      merchandiseAmount: 0,
      discountAmount: 0,
      shippingFee: 0,
      netAmount: 0,
    },
  );

  const averageOrder = totals.orderCount > 0 ? totals.netAmount / totals.orderCount : 0;
  const monthLabel = new Intl.DateTimeFormat('th-TH', {
    timeZone: STORE_TIME_ZONE,
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${selectedMonth}-15T12:00:00+07:00`));

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-100/90 via-white to-cyan-50 p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-xs font-bold text-sky-700">ข้อมูลสำหรับตรวจสอบบัญชี</p>
            <h1 className="mt-1 flex items-center gap-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
              <BookOpenCheck className="h-6 w-6 text-sky-600" />
              บัญชีและยอดขาย
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm">
              สรุปยอดขายรายวันจากคำสั่งซื้อที่ยืนยันการชำระเงินสำเร็จแล้ว โดยอ้างอิงวันและเวลาประเทศไทย
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Link
              href={`/admin/reports?month=${shiftMonth(selectedMonth, -1)}`}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-sky-200 bg-white px-3 py-2.5 text-sm font-bold text-sky-700 hover:bg-sky-50"
            >
              <ChevronLeft className="h-4 w-4" />
              เดือนก่อน
            </Link>
            <form className="flex min-w-0 gap-2">
              <input
                type="month"
                name="month"
                defaultValue={selectedMonth}
                aria-label="เลือกเดือนที่ต้องการตรวจสอบ"
                className="min-w-0 flex-1 rounded-xl border border-sky-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-700"
              />
              <button className="shrink-0 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-sky-600">
                แสดงข้อมูล
              </button>
            </form>
            <Link
              href={`/admin/reports?month=${shiftMonth(selectedMonth, 1)}`}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-sky-200 bg-white px-3 py-2.5 text-sm font-bold text-sky-700 hover:bg-sky-50"
            >
              เดือนถัดไป
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700"><BadgeDollarSign className="h-5 w-5" /></div>
          <p className="mt-3 text-xs font-bold text-slate-500">ยอดรับชำระสุทธิ</p>
          <p className="mt-1 break-all text-xl font-extrabold text-slate-900 sm:text-2xl">{formatMoney(totals.netAmount)}</p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700"><ShoppingBag className="h-5 w-5" /></div>
          <p className="mt-3 text-xs font-bold text-slate-500">คำสั่งซื้อที่ชำระแล้ว</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">{number.format(totals.orderCount)} รายการ</p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><PackageCheck className="h-5 w-5" /></div>
          <p className="mt-3 text-xs font-bold text-slate-500">สินค้าที่จำหน่าย</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">{number.format(totals.itemCount)} ชิ้น</p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700"><ReceiptText className="h-5 w-5" /></div>
          <p className="mt-3 text-xs font-bold text-slate-500">ยอดเฉลี่ยต่อคำสั่งซื้อ</p>
          <p className="mt-1 break-all text-xl font-extrabold text-slate-900 sm:text-2xl">{formatMoney(averageOrder)}</p>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-500">ยอดขายสินค้าก่อนหักส่วนลด</p>
          <p className="mt-1 text-lg font-extrabold text-slate-900">{formatMoney(totals.merchandiseAmount)}</p>
        </div>
        <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-4">
          <p className="text-xs font-bold text-rose-600">ส่วนลดที่มอบให้ลูกค้า</p>
          <p className="mt-1 text-lg font-extrabold text-rose-700">−{formatMoney(totals.discountAmount)}</p>
        </div>
        <div className="rounded-2xl border border-cyan-100 bg-cyan-50/60 p-4">
          <p className="text-xs font-bold text-cyan-700">ค่าจัดส่งที่เรียกเก็บ</p>
          <p className="mt-1 text-lg font-extrabold text-cyan-800">{formatMoney(totals.shippingFee)}</p>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4">
          <p className="text-xs font-bold text-amber-700">รายการรอตรวจสอบ / ยกเลิก</p>
          <p className="mt-1 text-sm font-extrabold text-amber-800">{number.format(pendingPaymentCount)} / {number.format(cancelledOrderCount)} รายการ</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-sky-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <CalendarDays className="h-5 w-5 text-sky-600" />
              สรุปยอดขายรายวัน
            </h2>
            <p className="text-xs text-slate-500">ประจำเดือน{monthLabel}</p>
          </div>
          <p className="text-xs font-medium text-slate-400">ยอดวันที่ไม่มีการขายจะแสดงเป็นศูนย์เพื่อให้ตรวจสอบได้ต่อเนื่อง</p>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-responsive-table w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-5 py-3 font-bold">วันที่</th>
                <th className="px-5 py-3 text-right font-bold">คำสั่งซื้อ</th>
                <th className="px-5 py-3 text-right font-bold">สินค้า</th>
                <th className="px-5 py-3 text-right font-bold">ยอดสินค้า</th>
                <th className="px-5 py-3 text-right font-bold">ส่วนลด</th>
                <th className="px-5 py-3 text-right font-bold">ค่าจัดส่ง</th>
                <th className="px-5 py-3 text-right font-bold">ยอดรับสุทธิ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dailyRows.map((day) => (
                <tr key={day.dateKey} className={day.orderCount > 0 ? 'bg-white hover:bg-sky-50/40' : 'bg-slate-50/30 text-slate-400'}>
                  <td data-label="วันที่" className="px-5 py-3.5 font-bold text-slate-700">
                    {formatThaiDateKey(day.dateKey, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td data-label="คำสั่งซื้อ" className="px-5 py-3.5 text-right">{number.format(day.orderCount)} รายการ</td>
                  <td data-label="สินค้า" className="px-5 py-3.5 text-right">{number.format(day.itemCount)} ชิ้น</td>
                  <td data-label="ยอดสินค้า" className="px-5 py-3.5 text-right">{formatMoney(day.merchandiseAmount)}</td>
                  <td data-label="ส่วนลด" className="px-5 py-3.5 text-right text-rose-600">{day.discountAmount > 0 ? `−${formatMoney(day.discountAmount)}` : formatMoney(0)}</td>
                  <td data-label="ค่าจัดส่ง" className="px-5 py-3.5 text-right">{formatMoney(day.shippingFee)}</td>
                  <td data-label="ยอดรับสุทธิ" className="px-5 py-3.5 text-right font-extrabold text-sky-700">{formatMoney(day.netAmount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-sky-100 bg-sky-50 font-extrabold text-slate-900 max-md:hidden">
              <tr>
                <td className="px-5 py-4">รวมเดือน{monthLabel}</td>
                <td className="px-5 py-4 text-right">{number.format(totals.orderCount)}</td>
                <td className="px-5 py-4 text-right">{number.format(totals.itemCount)}</td>
                <td className="px-5 py-4 text-right">{formatMoney(totals.merchandiseAmount)}</td>
                <td className="px-5 py-4 text-right text-rose-600">−{formatMoney(totals.discountAmount)}</td>
                <td className="px-5 py-4 text-right">{formatMoney(totals.shippingFee)}</td>
                <td className="px-5 py-4 text-right text-sky-700">{formatMoney(totals.netAmount)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
        <div className="border-b border-sky-100 p-4 sm:p-5">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <ReceiptText className="h-5 w-5 text-sky-600" />
            สมุดรายการรับชำระ
          </h2>
          <p className="text-xs text-slate-500">แสดงรายการที่รับชำระสำเร็จล่าสุดไม่เกิน 50 รายการของเดือนที่เลือก</p>
        </div>
        {paidOrders.length === 0 ? (
          <div className="p-10 text-center">
            <CircleAlert className="mx-auto h-9 w-9 text-sky-200" />
            <p className="mt-2 font-bold text-slate-700">ยังไม่มียอดรับชำระในเดือนนี้</p>
            <p className="mt-1 text-sm text-slate-400">คำสั่งซื้อจะปรากฏหลังจากผู้ดูแลยืนยันการชำระเงินสำเร็จ</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-responsive-table w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-bold">วันรับชำระ</th>
                  <th className="px-5 py-3 font-bold">เลขที่คำสั่งซื้อ</th>
                  <th className="px-5 py-3 font-bold">ลูกค้า</th>
                  <th className="px-5 py-3 font-bold">ช่องทางชำระเงิน</th>
                  <th className="px-5 py-3 text-right font-bold">ยอดสินค้า</th>
                  <th className="px-5 py-3 text-right font-bold">ส่วนลด</th>
                  <th className="px-5 py-3 text-right font-bold">ค่าจัดส่ง</th>
                  <th className="px-5 py-3 text-right font-bold">ยอดรับสุทธิ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paidOrders.slice(0, 50).map((order) => {
                  const merchandiseAmount = Math.max(0, order.totalAmount - order.shippingFee + order.discountAmount);
                  return (
                    <tr key={order.id} className="hover:bg-sky-50/40">
                      <td data-label="วันรับชำระ" className="px-5 py-3.5 text-slate-600">
                        {new Intl.DateTimeFormat('th-TH', {
                          timeZone: STORE_TIME_ZONE,
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        }).format(order.payment?.updatedAt || order.createdAt)}
                      </td>
                      <td data-label="เลขที่คำสั่งซื้อ" className="px-5 py-3.5 font-mono text-xs font-bold text-slate-700">
                        คำสั่งซื้อ-{order.id.slice(-6).toUpperCase()}
                      </td>
                      <td data-label="ลูกค้า" className="px-5 py-3.5">
                        <p className="font-bold text-slate-800">{order.user.name || 'ลูกค้าที่ไม่ระบุชื่อ'}</p>
                        <p className="break-all text-xs text-slate-400">{order.user.email}</p>
                      </td>
                      <td data-label="ช่องทางชำระเงิน" className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700">
                          <QrCode className="h-3.5 w-3.5" />
                          {getPaymentProviderLabel(order.payment?.provider)}
                        </span>
                        {order.payment?.transactionId && (
                          <p className="mt-1 max-w-48 break-all text-[10px] text-slate-400">
                            เลขอ้างอิง: {order.payment.transactionId}
                          </p>
                        )}
                      </td>
                      <td data-label="ยอดสินค้า" className="px-5 py-3.5 text-right">{formatMoney(merchandiseAmount)}</td>
                      <td data-label="ส่วนลด" className="px-5 py-3.5 text-right text-rose-600">{order.discountAmount > 0 ? `−${formatMoney(order.discountAmount)}` : formatMoney(0)}</td>
                      <td data-label="ค่าจัดส่ง" className="px-5 py-3.5 text-right">{formatMoney(order.shippingFee)}</td>
                      <td data-label="ยอดรับสุทธิ" className="px-5 py-3.5 text-right font-extrabold text-sky-700">{formatMoney(order.totalAmount)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <aside className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4 text-xs leading-relaxed text-amber-900 sm:p-5">
        <p className="font-extrabold">หลักเกณฑ์การบันทึกยอด</p>
        <p className="mt-1">
          ระบบนับรายได้เมื่อสถานะการชำระเงินเป็น “ชำระเงินสำเร็จ” และคำสั่งซื้อไม่ถูกยกเลิกเท่านั้น
          รายการที่รอตรวจสอบหรือชำระเงินไม่สำเร็จจะไม่รวมอยู่ในยอดรับชำระสุทธิ
        </p>
      </aside>
    </div>
  );
}
