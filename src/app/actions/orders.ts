'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';

export async function getOrderTrackingInfo(orderId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false as const, error: 'กรุณาเข้าสู่ระบบก่อนตรวจสอบสถานะพัสดุ' };
    }

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId: session.user.id },
      select: { trackingNo: true, shippingProvider: true },
    });

    if (!order) {
      return { success: false as const, error: 'ไม่พบข้อมูลคำสั่งซื้อที่ต้องการ' };
    }

    return { success: true as const, ...order };
  } catch (error) {
    console.error('Error fetching order tracking information:', error);
    return { success: false as const, error: 'ไม่สามารถตรวจสอบข้อมูลการจัดส่งได้ในขณะนี้' };
  }
}

// ดึงประวัติคำสั่งซื้อของลูกค้าคนปัจจุบัน
export async function getUserOrders() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนดูรายการคำสั่งซื้อ', orders: [] };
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
  } catch (error: unknown) {
    console.error('Error fetching user orders:', error);
    return { success: false, error: 'ไม่สามารถเรียกดูรายการคำสั่งซื้อได้ในขณะนี้', orders: [] };
  }
}

// ดึงรายละเอียดคำสั่งซื้อรายตัว (สำหรับหน้าติดตามสถานะพัสดุ)
export async function getOrderById(orderId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนดูรายละเอียดคำสั่งซื้อ', order: null };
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
    if (order.userId !== session.user.id && session.user.role !== 'ADMIN') {
      return { success: false, error: 'Forbidden access', order: null };
    }

    return { success: true, order };
  } catch (error: unknown) {
    console.error('Error fetching order detail:', error);
    return { success: false, error: 'ไม่สามารถเรียกดูรายละเอียดคำสั่งซื้อได้ในขณะนี้', order: null };
  }
}
