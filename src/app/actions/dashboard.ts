'use server';

import prisma from '@/lib/prisma';
import { auth } from '@/auth';

async function checkAdmin() {
  const session = await auth();
  const role = session?.user?.role;
  if (!session?.user || !['ADMIN', 'MANAGER', 'STAFF'].includes(role || '')) {
    throw new Error('ท่านไม่มีสิทธิ์ดูข้อมูลภาพรวม');
  }
}

// ดึงข้อมูลสถิติภาพรวมสำหรับ Dashboard หลังร้าน
export async function getDashboardStats() {
  try {
    await checkAdmin();

    // 1. ดึงสถิติคำสั่งซื้อและรายได้
    const orders = await prisma.order.findMany({
      select: {
        totalAmount: true,
        status: true,
      },
    });

    const totalRevenue = orders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === 'PENDING').length;
    const processingOrders = orders.filter((o) => o.status === 'PROCESSING').length;
    const shippedOrders = orders.filter((o) => o.status === 'SHIPPED').length;
    const deliveredOrders = orders.filter((o) => o.status === 'DELIVERED').length;

    // 2. ดึงจำนวนลูกค้าและจำนวนสินค้า
    const totalCustomers = await prisma.user.count({
      where: { role: 'CUSTOMER' },
    });

    const totalProducts = await prisma.product.count();

    // 3. ดึงสินค้าขายดี 5 อันดับแรก
    const topProducts = await prisma.product.findMany({
      orderBy: { soldCount: 'desc' },
      take: 5,
      include: { category: true },
    });

    // 4. ดึงคำสั่งซื้อล่าสุด 5 รายการ
    const recentOrders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        user: { select: { name: true, email: true } },
        address: true,
        payment: true,
      },
    });

    return {
      success: true,
      stats: {
        totalRevenue,
        totalOrders,
        pendingOrders,
        processingOrders,
        shippedOrders,
        deliveredOrders,
        totalCustomers,
        totalProducts,
        topProducts,
        recentOrders,
      },
    };
  } catch (error: unknown) {
    console.error('Error fetching dashboard stats:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'ไม่สามารถเรียกดูข้อมูลภาพรวมได้',
      stats: null,
    };
  }
}
