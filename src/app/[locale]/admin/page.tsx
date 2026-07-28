import { Users, Package, ShoppingBag, TrendingUp, CheckCircle, Clock, Truck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import SalesChart from '@/components/admin/SalesChart';
import prisma from '@/lib/prisma';
import {
  addDaysToDateKey,
  formatThaiDateKey,
  getBangkokDateKey,
  getBangkokWeekRange,
} from '@/lib/accounting';

const statusLabels: Record<string, string> = {
  PENDING: 'รอชำระเงิน',
  PROCESSING: 'กำลังเตรียมจัดส่ง',
  SHIPPED: 'จัดส่งแล้ว',
  DELIVERED: 'จัดส่งสำเร็จ',
  CANCELLED: 'ยกเลิกแล้ว',
};

export default async function AdminDashboard() {
  const currentWeek = getBangkokWeekRange();

  // Fetch real data from DB
  const [
    productCount,
    userCount,
    orderCount,
    topProductsFromDB,
    recentOrdersFromDB,
    paidRevenue,
    recentOrdersForChart,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.user.count(),
    prisma.order.count(),
    prisma.product.findMany({
      orderBy: { soldCount: 'desc' },
      take: 5
    }),
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { user: true }
    }),
    prisma.order.aggregate({
      where: {
        status: { not: 'CANCELLED' },
        payment: { is: { status: 'COMPLETED' } },
      },
      _sum: { totalAmount: true },
    }),
    prisma.order.findMany({
      where: {
        status: { not: 'CANCELLED' },
        payment: {
          is: {
            status: 'COMPLETED',
            updatedAt: { gte: currentWeek.start, lt: currentWeek.end },
          },
        },
      },
      select: {
        totalAmount: true,
        payment: { select: { updatedAt: true } },
      },
    }),
  ]);

  const totalRevenue = paidRevenue._sum.totalAmount || 0;
  const thaiWeekdays = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์'];
  const weeklyData = thaiWeekdays.map((name, index) => {
    const dateKey = addDaysToDateKey(currentWeek.mondayKey, index);
    return {
      name,
      dateKey,
      sales: 0,
    };
  });

  recentOrdersForChart.forEach(order => {
    if (!order.payment) return;
    const orderDateKey = getBangkokDateKey(order.payment.updatedAt);
    const dayData = weeklyData.find((day) => day.dateKey === orderDateKey);
    if (dayData) {
      dayData.sales += order.totalAmount;
    }
  });
  
  const stats = [
    { title: 'รายได้ที่รับชำระแล้ว', value: `฿${totalRevenue.toLocaleString()}`, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-100' },
    { title: 'คำสั่งซื้อทั้งหมด', value: orderCount.toString(), icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: 'สินค้า', value: productCount.toString(), icon: Package, color: 'text-orange-600', bg: 'bg-orange-100' },
    { title: 'ลูกค้า', value: userCount.toString(), icon: Users, color: 'text-purple-600', bg: 'bg-purple-100' },
  ];

  const recentOrders = recentOrdersFromDB.map(order => ({
    id: order.id.slice(-6).toUpperCase(),
    customer: order.user?.name || 'ไม่ระบุชื่อ',
    date: order.createdAt.toLocaleDateString('th-TH', { day: '2-digit', month: 'short', year: 'numeric' }),
    total: order.totalAmount,
    status: order.status
  }));

  const topProducts = topProductsFromDB.map(product => ({
    id: product.id,
    name: product.name,
    sold: product.soldCount,
    price: product.price,
    image: product.imageUrl
  }));

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-100/80 via-white to-cyan-50 p-4 sm:p-6">
        <p className="text-xs font-bold text-sky-700">สรุปการดำเนินงาน</p>
        <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">ภาพรวมระบบ</h2>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">ติดตามยอดขาย คำสั่งซื้อ สินค้า และจำนวนลูกค้าล่าสุด</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-sky-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:p-5">
              <div className={`w-fit rounded-xl p-2.5 sm:p-3 ${stat.bg}`}>
                <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${stat.color}`} />
              </div>
              <div>
                <p className="truncate text-xs font-medium text-slate-500 sm:text-sm">{stat.title}</p>
                <h3 className="text-xl font-extrabold text-slate-900 sm:text-2xl">{stat.value}</h3>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Section */}
      <div className="mt-0 grid grid-cols-1 gap-4 xl:grid-cols-3">
        
        {/* Sales Chart spans 2 columns */}
        <div className="xl:col-span-2">
          <SalesChart
            data={weeklyData}
            periodLabel={`${formatThaiDateKey(currentWeek.mondayKey)} – ${formatThaiDateKey(addDaysToDateKey(currentWeek.mondayKey, 6))}`}
          />
        </div>

        {/* Top Products moves up here next to the chart */}
        <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-sky-100 p-4 sm:p-5">
            <h3 className="text-lg font-bold text-slate-800">สินค้าขายดี</h3>
            <Link href="/admin/products" className="text-sm text-brand-blue-500 font-medium hover:underline">ดูรายการสินค้า</Link>
          </div>
          <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
            {topProducts.length > 0 ? topProducts.map((product) => {
              const totalSales = product.sold * product.price;
              return (
                <div key={product.id} className="flex items-center gap-4">
                  <div className="w-16 h-16 relative rounded-md overflow-hidden bg-slate-100 flex-shrink-0">
                    <Image src={product.image || ''} alt={product.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-800 text-sm line-clamp-1">{product.name}</h4>
                    <p className="text-sm text-slate-500">฿{product.price.toLocaleString()} ต่อชิ้น</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full mb-1">
                      ขายแล้ว {product.sold} ชิ้น
                    </span>
                    <div className="font-bold text-brand-blue-600">
                      ฿{totalSales.toLocaleString()}
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="text-center py-6 text-slate-500 text-sm">
                ไม่พบข้อมูลสินค้า
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders below */}
      <div className="mt-6">
        
        {/* Recent Orders */}
        <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-sky-100 p-4 sm:p-5">
            <h3 className="text-lg font-bold text-slate-800">คำสั่งซื้อล่าสุด</h3>
            <Link href="/admin/orders" className="text-sm text-brand-blue-500 font-medium hover:underline">ดูทั้งหมด</Link>
          </div>
          <div className="p-0 overflow-x-auto">
            <table className="admin-responsive-table w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-medium">เลขที่คำสั่งซื้อ</th>
                  <th className="px-6 py-3 font-medium">ลูกค้า</th>
                  <th className="px-6 py-3 font-medium">สถานะ</th>
                  <th className="px-6 py-3 font-medium text-right">ยอดรวม</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.length > 0 ? recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td data-label="เลขที่คำสั่งซื้อ" className="break-all px-6 py-4 font-mono text-xs text-slate-500">คำสั่งซื้อ-{order.id}</td>
                    <td data-label="ลูกค้า" className="px-6 py-4 text-slate-700">{order.customer}</td>
                    <td data-label="สถานะ" className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-max
                        ${order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : ''}
                        ${order.status === 'PROCESSING' ? 'bg-blue-100 text-blue-700' : ''}
                        ${order.status === 'SHIPPED' ? 'bg-purple-100 text-purple-700' : ''}
                        ${order.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : ''}
                        ${order.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : ''}
                      `}>
                        {order.status === 'PENDING' && <Clock className="w-3 h-3" />}
                        {order.status === 'PROCESSING' && <Package className="w-3 h-3" />}
                        {order.status === 'SHIPPED' && <Truck className="w-3 h-3" />}
                        {order.status === 'DELIVERED' && <CheckCircle className="w-3 h-3" />}
                        {statusLabels[order.status] || 'ไม่ทราบสถานะ'}
                      </span>
                    </td>
                    <td data-label="ยอดรวม" className="px-6 py-4 font-bold text-slate-800 text-right">฿{order.total.toLocaleString()}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} data-empty className="px-6 py-8 text-center text-slate-500">
                      ยังไม่มีคำสั่งซื้อ
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
