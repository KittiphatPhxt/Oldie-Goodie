'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';

// ดึงประวัติคำสั่งซื้อของลูกค้าคนปัจจุบัน
export async function getUserOrders() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized', orders: [] };
    }

    const orders = await prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
        payment: true,
        address: true,
      },
    });

    return { success: true, orders };
  } catch (error: any) {
    console.error('Error fetching user orders:', error);
    return { success: false, error: error.message || 'Failed to fetch orders', orders: [] };
  }
}

// ดึงรายละเอียดคำสั่งซื้อรายตัว (สำหรับหน้าติดตามสถานะพัสดุ)
export async function getOrderById(orderId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized', order: null };
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
        payment: true,
        address: true,
        user: {
          select: { name: true, email: true, phone: true },
        },
      },
    });

    if (!order) {
      return { success: false, error: 'Order not found', order: null };
    }

    // ตรวจสอบว่าเป็นเจ้าของออเดอร์ หรือเป็น Admin
    if (order.userId !== session.user.id && (session.user as any).role !== 'ADMIN') {
      return { success: false, error: 'Forbidden access', order: null };
    }

    return { success: true, order };
  } catch (error: any) {
    console.error('Error fetching order detail:', error);
    return { success: false, error: error.message || 'Failed to fetch order', order: null };
  }
}
