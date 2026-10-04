import {
  BadgeDollarSign,
  Banknote,
  CalendarDays,
  PackageCheck,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import prisma from '@/lib/prisma';
import {
  getBangkokDateKey,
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

export default async function AdminRevenuePage() {
  // Fetch all-time revenue data
  const [
    allTimeRevenue,
    allTimeOrderCount,
    allTimeItemCount,
    thisMonthRevenue,
    todayRevenue,
    monthlySales,
  ] = await Promise.all([
    // Total revenue from all completed payments (non-cancelled orders)
    prisma.order.aggregate({
      where: {
        status: { not: 'CANCELLED' },
        payment: { is: { status: 'COMPLETED' } },
      },
      _sum: { totalAmount: true, discountAmount: true, shippingFee: true },
    }),
    // Total order count (completed payments)
    prisma.order.count({
      where: {
        status: { not: 'CANCELLED' },
        payment: { is: { status: 'COMPLETED' } },
      },
    }),
    // Total items sold
    prisma.orderItem.count({
      where: {
        order: {
          status: { not: 'CANCELLED' },
          payment: { is: { status: 'COMPLETED' } },
        },
      },
    }),
    // This month revenue
    (() => {
      const now = new Date();
      const todayKey = getBangkokDateKey(now);
      const monthKey = todayKey.slice(0, 7);
      const startKey = `${monthKey}-01`;
      const [year, monthNumber] = monthKey.split('-').map(Number);
      const nextMonthDate = new Date(Date.UTC(year, monthNumber, 1));
      const nextMonth = nextMonthDate.toISOString().slice(0, 7);
      const endKey = `${nextMonth}-01`;
      const start = new Date(`${startKey}T00:00:00+07:00`);
      const end = new Date(`${endKey}T00:00:00+07:00`);

      return prisma.order.aggregate({
        where: {
          status: { not: 'CANCELLED' },
          payment: {
            is: {
              status: 'COMPLETED',
              updatedAt: { gte: start, lt: end },
            },
          },
        },
        _sum: { totalAmount: true },
      });
    })(),
    // Today revenue
    (() => {
      const now = new Date();
      const todayKey = getBangkokDateKey(now);
      const start = new Date(`${todayKey}T00:00:00+07:00`);
      const tomorrowKey = new Date(start);
      tomorrowKey.setDate(tomorrowKey.getDate() + 1);

      return prisma.order.aggregate({
        where: {
          status: { not: 'CANCELLED' },
          payment: {
            is: {
              status: 'COMPLETED',
              updatedAt: { gte: start, lt: tomorrowKey },
            },
          },
        },
        _sum: { totalAmount: true },
      });
    })(),
    // Monthly breakdown – all orders grouped
    prisma.order.findMany({
      where: {
        status: { not: 'CANCELLED' },
        payment: { is: { status: 'COMPLETED' } },
      },
      select: {
        totalAmount: true,
        discountAmount: true,
        shippingFee: true,
        payment: { select: { updatedAt: true } },
        orderItems: { select: { quantity: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const totalRevenue = allTimeRevenue._sum.totalAmount || 0;
  const totalDiscount = allTimeRevenue._sum.discountAmount || 0;
  const totalShipping = allTimeRevenue._sum.shippingFee || 0;
  const totalMerchandise = Math.max(0, totalRevenue - totalShipping + totalDiscount);
  const monthlyRevenueValue = thisMonthRevenue._sum.totalAmount || 0;
  const todayRevenueValue = todayRevenue._sum.totalAmount || 0;
  const averageOrder = allTimeOrderCount > 0 ? totalRevenue / allTimeOrderCount : 0;

  // Build monthly breakdown
  type MonthData = {
    month: string;
    label: string;
    orderCount: number;
    itemCount: number;
    revenue: number;
  };

  const monthMap = new Map<string, MonthData>();

  for (const order of monthlySales) {
    const paidAt = order.payment?.updatedAt || new Date();
    const dateKey = getBangkokDateKey(paidAt);
    const monthKey = dateKey.slice(0, 7);

    if (!monthMap.has(monthKey)) {
      const label = new Intl.DateTimeFormat('th-TH', {
        timeZone: STORE_TIME_ZONE,
        month: 'long',
        year: 'numeric',
      }).format(new Date(`${monthKey}-15T12:00:00+07:00`));

      monthMap.set(monthKey, {
        month: monthKey,
        label,
        orderCount: 0,
        itemCount: 0,
        revenue: 0,
      });
    }

    const data = monthMap.get(monthKey)!;
    data.orderCount += 1;
    data.itemCount += order.orderItems.reduce((sum, item) => sum + item.quantity, 0);
    data.revenue += order.totalAmount;
  }

  const monthlyRows = Array.from(monthMap.values()).sort((a, b) =>
    b.month.localeCompare(a.month),
  );

  const todayLabel = new Intl.DateTimeFormat('th-TH', {
    timeZone: STORE_TIME_ZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const currentMonthLabel = new Intl.DateTimeFormat('th-TH', {
    timeZone: STORE_TIME_ZONE,
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-sky-100 bg-gradient-to-r from-emerald-50/80 via-white to-sky-50 p-4 shadow-sm sm:p-6">
        <p className="text-xs font-bold text-emerald-700">สรุปรายได้ร้านค้า</p>
        <h1 className="mt-1 flex items-center gap-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
          <Wallet className="h-6 w-6 text-emerald-600" />
          ยอดเงินรวมทั้งหมด
        </h1>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm">
          แสดงยอดรายได้รวมทั้งหมดจากคำสั่งซื้อที่ชำระเงินสำเร็จ ไม่นับรวมคำสั่งซื้อที่ถูกยกเลิก
        </p>
      </section>

      {/* Grand Total Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/20 p-3 backdrop-blur-sm">
              <BadgeDollarSign className="h-7 w-7" />
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-100">ยอดรายได้สุทธิรวมทั้งหมด</p>
              <p className="text-xs text-emerald-200">ตั้งแต่เปิดร้านจนถึงปัจจุบัน</p>
            </div>
          </div>
          <p className="mt-4 break-all text-4xl font-extrabold tracking-tight sm:text-5xl">
            {formatMoney(totalRevenue)}
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-emerald-100">
            <span>{number.format(allTimeOrderCount)} คำสั่งซื้อ</span>
            <span>•</span>
            <span>{number.format(allTimeItemCount)} ชิ้นที่จำหน่าย</span>
            <span>•</span>
            <span>เฉลี่ย {formatMoney(averageOrder)}/คำสั่งซื้อ</span>
          </div>
        </div>
      </section>

      {/* Today + This Month + Breakdown Cards */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <TrendingUp className="h-5 w-5" />
          </div>
          <p className="mt-3 text-xs font-bold text-slate-500">รายได้วันนี้</p>
          <p className="mt-1 break-all text-xl font-extrabold text-slate-900 sm:text-2xl">
            {formatMoney(todayRevenueValue)}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">{todayLabel}</p>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
            <CalendarDays className="h-5 w-5" />
          </div>
          <p className="mt-3 text-xs font-bold text-slate-500">รายได้เดือนนี้</p>
          <p className="mt-1 break-all text-xl font-extrabold text-slate-900 sm:text-2xl">
            {formatMoney(monthlyRevenueValue)}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">เดือน{currentMonthLabel}</p>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <Banknote className="h-5 w-5" />
          </div>
          <p className="mt-3 text-xs font-bold text-slate-500">ยอดขายสินค้า (ก่อนหัก)</p>
          <p className="mt-1 break-all text-xl font-extrabold text-slate-900 sm:text-2xl">
            {formatMoney(totalMerchandise)}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">ยอดรวมก่อนหักส่วนลด</p>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <p className="mt-3 text-xs font-bold text-slate-500">ส่วนลด / ค่าจัดส่ง</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
            <span className="text-rose-600">−{formatMoney(totalDiscount)}</span>
          </p>
          <p className="mt-1 text-[10px] text-slate-400">ค่าจัดส่งรวม {formatMoney(totalShipping)}</p>
        </div>
      </section>

      {/* Monthly Revenue Table */}
      <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-sky-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <PackageCheck className="h-5 w-5 text-emerald-600" />
              สรุปรายได้แยกตามเดือน
            </h2>
            <p className="text-xs text-slate-500">แสดงยอดรวมแต่ละเดือนจากคำสั่งซื้อที่ชำระเงินสำเร็จ</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-responsive-table w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-5 py-3 font-bold">เดือน</th>
                <th className="px-5 py-3 text-right font-bold">คำสั่งซื้อ</th>
                <th className="px-5 py-3 text-right font-bold">สินค้าที่จำหน่าย</th>
                <th className="px-5 py-3 text-right font-bold">ยอดรายได้สุทธิ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {monthlyRows.length > 0 ? (
                monthlyRows.map((row) => (
                  <tr key={row.month} className="hover:bg-sky-50/40">
                    <td data-label="เดือน" className="px-5 py-3.5 font-bold text-slate-700">
                      {row.label}
                    </td>
                    <td data-label="คำสั่งซื้อ" className="px-5 py-3.5 text-right">
                      {number.format(row.orderCount)} รายการ
                    </td>
                    <td data-label="สินค้าที่จำหน่าย" className="px-5 py-3.5 text-right">
                      {number.format(row.itemCount)} ชิ้น
                    </td>
                    <td data-label="ยอดรายได้สุทธิ" className="px-5 py-3.5 text-right font-extrabold text-emerald-700">
                      {formatMoney(row.revenue)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} data-empty className="px-6 py-8 text-center text-slate-500">
                    ยังไม่มีข้อมูลรายได้
                  </td>
                </tr>
              )}
            </tbody>
            {monthlyRows.length > 0 && (
              <tfoot className="border-t-2 border-emerald-100 bg-emerald-50 font-extrabold text-slate-900 max-md:hidden">
                <tr>
                  <td className="px-5 py-4">รวมทั้งหมด</td>
                  <td className="px-5 py-4 text-right">{number.format(allTimeOrderCount)} รายการ</td>
                  <td className="px-5 py-4 text-right">{number.format(allTimeItemCount)} ชิ้น</td>
                  <td className="px-5 py-4 text-right text-emerald-700">{formatMoney(totalRevenue)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>

      <aside className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-xs leading-relaxed text-emerald-900 sm:p-5">
        <p className="font-extrabold">หมายเหตุ</p>
        <p className="mt-1">
          ยอดรายได้นับรวมเฉพาะคำสั่งซื้อที่สถานะการชำระเงินเป็น &ldquo;ชำระเงินสำเร็จ&rdquo; และไม่ถูกยกเลิก
          ค่าจัดส่งรวมอยู่ในยอดรับสุทธิแล้ว
        </p>
      </aside>
    </div>
  );
}
