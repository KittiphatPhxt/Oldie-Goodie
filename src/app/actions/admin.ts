'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { createSystemNotification } from './notifications';
import { stripe } from '@/lib/stripe';

async function checkAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;
  if (!session?.user || !['ADMIN', 'MANAGER', 'STAFF'].includes(role || '')) {
    throw new Error('ท่านไม่มีสิทธิ์ดำเนินการ');
  }
}

// PRODUCT ACTIONS
export async function createProduct(data: {
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  stock: number;
  sizeStocks?: string;
  colors?: string;
  material?: string;
  shipsFrom?: string;
  imageUrl?: string;
  images?: string;
  categoryId: string;
  isAd?: boolean;
  discountBadge?: string;
  conditionBadge?: string;
  soldCount?: number;
  isNew?: boolean;
  isSale?: boolean;
}) {
  await checkAdmin();
  const product = await prisma.product.create({
    data: {
      name: data.name,
      description: data.description || null,
      price: Number(data.price),
      originalPrice: data.originalPrice ? Number(data.originalPrice) : null,
      stock: Number(data.stock),
      sizeStocks: data.sizeStocks || null,
      colors: data.colors || 'ดำ, ขาว, น้ำเงิน',
      material: data.material || '100% Cotton Premium',
      shipsFrom: data.shipsFrom || 'กรุงเทพมหานคร',
      imageUrl: data.imageUrl || null,
      images: data.images || null,
      categoryId: data.categoryId,
      isAd: data.isAd || false,
      discountBadge: data.discountBadge || null,
      conditionBadge: data.conditionBadge || '✨ Vintage / 1 of 1 (สินค้ามือสองชิ้นเดียว)',
      soldCount: data.soldCount !== undefined ? Number(data.soldCount) : 0,
      isNew: data.isNew || false,
      isSale: data.isSale || false,
    },
  });
  revalidatePath('/admin/products');
  revalidatePath('/');
  return product;
}

export async function updateProduct(
  id: string,
  data: {
    name?: string;
    description?: string;
    price?: number;
    originalPrice?: number;
    stock?: number;
    sizeStocks?: string;
    colors?: string;
    material?: string;
    shipsFrom?: string;
    imageUrl?: string;
    images?: string;
    categoryId?: string;
    isAd?: boolean;
    discountBadge?: string;
    conditionBadge?: string;
    soldCount?: number;
    isNew?: boolean;
    isSale?: boolean;
  }
) {
  await checkAdmin();
  const product = await prisma.product.update({
    where: { id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.price !== undefined && { price: Number(data.price) }),
      ...(data.originalPrice !== undefined && { originalPrice: data.originalPrice ? Number(data.originalPrice) : null }),
      ...(data.stock !== undefined && { stock: Number(data.stock) }),
      ...(data.sizeStocks !== undefined && { sizeStocks: data.sizeStocks }),
      ...(data.colors !== undefined && { colors: data.colors }),
      ...(data.material !== undefined && { material: data.material }),
      ...(data.shipsFrom !== undefined && { shipsFrom: data.shipsFrom }),
      ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
      ...(data.images !== undefined && { images: data.images }),
      ...(data.categoryId && { categoryId: data.categoryId }),
      ...(data.isAd !== undefined && { isAd: data.isAd }),
      ...(data.discountBadge !== undefined && { discountBadge: data.discountBadge }),
      ...(data.conditionBadge !== undefined && { conditionBadge: data.conditionBadge }),
      ...(data.soldCount !== undefined && { soldCount: Number(data.soldCount) }),
      ...(data.isNew !== undefined && { isNew: data.isNew }),
      ...(data.isSale !== undefined && { isSale: data.isSale }),
    },
  });
  revalidatePath('/admin/products');
  revalidatePath('/');
  return product;
}

export async function deleteProduct(id: string) {
  await checkAdmin();
  try {
    // 1. ลบรายการ orderItems และ cartItems ที่อ้างอิงถึงสินค้าชิ้นนี้ออกก่อน
    await prisma.orderItem.deleteMany({ where: { productId: id } });
    await prisma.cartItem.deleteMany({ where: { productId: id } });

    // 2. ลบสินค้าออกจากระบบ
    await prisma.product.delete({ where: { id } });
    revalidatePath('/admin/products');
    revalidatePath('/');
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : 'ไม่สามารถลบสินค้าได้' };
  }
}

// CATEGORY ACTIONS
export async function createCategory(data: { name: string; slug?: string }) {
  await checkAdmin();
  const slug = data.slug || data.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  const category = await prisma.category.create({
    data: {
      name: data.name,
      slug,
    },
  });
  revalidatePath('/admin/categories');
  revalidatePath('/');
  return category;
}

export async function updateCategory(id: string, data: { name?: string; slug?: string }) {
  await checkAdmin();
  const category = await prisma.category.update({
    where: { id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.slug && { slug: data.slug }),
    },
  });
  revalidatePath('/admin/categories');
  revalidatePath('/');
  return category;
}

export async function deleteCategory(id: string) {
  await checkAdmin();
  // Check if any products use this category
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    throw new Error(`Cannot delete category with ${count} assigned products.`);
  }
  await prisma.category.delete({ where: { id } });
  revalidatePath('/admin/categories');
  revalidatePath('/');
  return { success: true };
}

// ORDER ACTIONS
export async function updateOrderStatus(orderId: string, status: string) {
  await checkAdmin();
  
  // ถ้ายกเลิกออเดอร์ (CANCELLED) ให้บวกสต๊อกสินค้าคืนเข้าคลัง (Restock Logic)
  if (status === 'CANCELLED') {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { orderItems: true },
    });
    if (order && order.status !== 'CANCELLED') {
      for (const item of order.orderItems) {
        await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
            soldCount: { decrement: item.quantity },
          },
        });
      }
    }
  }

  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });

  await createSystemNotification({
    userId: order.userId,
    title: `📋 อัปเดตคำสั่งซื้อ #${order.id.slice(-6).toUpperCase()}`,
    message: `สถานะคำสั่งซื้อของคุณเปลี่ยนเป็น: ${status}`,
    link: `/profile/purchases`,
    type: 'order',
  });

  revalidatePath('/admin/orders');
  revalidatePath('/admin');
  revalidatePath('/admin/customers');
  revalidatePath('/profile/purchases');
  return order;
}

// อัปเดตเลขพัสดุและจัดส่ง (Tracking System)
export async function updateOrderTracking(
  orderId: string,
  trackingNo: string,
  shippingProvider: string
) {
  await checkAdmin();
  const order = await prisma.order.update({
    where: { id: orderId },
    data: {
      trackingNo,
      shippingProvider,
      status: 'SHIPPED', // เมื่อกรอกเลขพัสดุ เปลี่ยนสถานะเป็นจัดส่งแล้วอัตโนมัติ
    },
  });

  await createSystemNotification({
    userId: order.userId,
    title: `🚚 พัสดุของคุณถูกจัดส่งแล้ว! (#${order.id.slice(-6).toUpperCase()})`,
    message: `ขนส่งโดย ${shippingProvider} เลขพัสดุ: ${trackingNo}`,
    link: `/profile/purchases`,
    type: 'order',
  });

  revalidatePath('/admin/orders');
  revalidatePath('/admin');
  revalidatePath('/profile/purchases');
  return order;
}

// ตรวจสอบและอนุมัติสลิปโอนเงิน (Payment Verification & Restock)
export async function verifyOrderPayment(
  orderId: string,
  paymentStatus: 'COMPLETED' | 'FAILED'
) {
  await checkAdmin();
  const payment = await prisma.payment.findUnique({ where: { orderId } });
  if (!payment) throw new Error('Payment record not found');

  const updatedPayment = await prisma.payment.update({
    where: { orderId },
    data: { status: paymentStatus },
  });

  if (paymentStatus === 'COMPLETED') {
    // อนุมัติสลิป -> อัปเดตสถานะออเดอร์เป็นกำลังเตรียมจัดส่ง (PROCESSING)
    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status: 'PROCESSING' },
    });
    await createSystemNotification({
      userId: order.userId,
      title: `✅ อนุมัติการชำระเงินแล้ว (#${order.id.slice(-6).toUpperCase()})`,
      message: `สลิปของคุณผ่านการตรวจสอบแล้ว ร้านค้ากำลังเตรียมจัดส่งสินค้าให้ครับ`,
      link: `/profile/purchases`,
      type: 'order',
    });
  } else if (paymentStatus === 'FAILED') {
    // ปฏิเสธสลิป -> ยกเลิกออเดอร์และคืนสต๊อกสินค้า (Restock Logic)
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { orderItems: true },
    });
    if (order && order.status !== 'CANCELLED') {
      for (const item of order.orderItems) {
        await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
            soldCount: { decrement: item.quantity },
          },
        });
      }
      const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: { status: 'CANCELLED' },
      });
      await createSystemNotification({
        userId: updatedOrder.userId,
        title: `❌ การตรวจสอบสลิปไม่ผ่าน (#${updatedOrder.id.slice(-6).toUpperCase()})`,
        message: `สลิปโอนเงินของคุณไม่ถูกต้อง หรือยอดเงินไม่ตรง คำสั่งซื้อถูกยกเลิกแล้วครับ`,
        link: `/profile/purchases`,
        type: 'order',
      });
    }
  }

  revalidatePath('/admin/orders');
  revalidatePath('/admin');
  revalidatePath('/profile/purchases');
  return updatedPayment;
}

// ลบคำสั่งซื้อ (สำหรับ Admin เคลียร์ออเดอร์เทสหรือออเดอร์ที่ไม่ต้องการ)
export async function deleteOrder(orderId: string) {
  await checkAdmin();
  try {
    // 1. ลบข้อมูลที่เชื่อมโยง (Payment, OrderItem) ก่อน
    await prisma.payment.deleteMany({ where: { orderId } });
    await prisma.orderItem.deleteMany({ where: { orderId } });
    
    // 2. ลบคำสั่งซื้อ
    await prisma.order.delete({ where: { id: orderId } });

    revalidatePath('/admin/orders');
    revalidatePath('/admin');
    revalidatePath('/profile/purchases');
    return { success: true };
  } catch (error: unknown) {
    console.error('Error deleting order:', error);
    return { success: false, error: error instanceof Error ? error.message : 'ไม่สามารถลบคำสั่งซื้อได้' };
  }
}

// USER & ROLE ACTIONS
export async function updateUserRole(userId: string, role: string) {
  await checkAdmin();
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { role },
  });
  revalidatePath('/admin/roles');
  revalidatePath('/admin/customers');
  revalidatePath('/admin');
  revalidatePath('/');
  return updatedUser;
}

// เช็คสถานะการชำระเงินกับ Stripe โดยตรง
export async function verifyStripePaymentAction(transactionId: string) {
  await checkAdmin();
  try {
    const session = await stripe.checkout.sessions.retrieve(transactionId);
    let paymentIntentStatus = 'N/A';
    let paymentMethodTypes: string[] = [];
    
    if (session.payment_intent && typeof session.payment_intent === 'string') {
      const intent = await stripe.paymentIntents.retrieve(session.payment_intent);
      paymentIntentStatus = intent.status;
      paymentMethodTypes = intent.payment_method_types;
    }

    return {
      success: true,
      status: session.payment_status,
      amountTotal: (session.amount_total || 0) / 100,
      currency: session.currency,
      paymentIntentStatus,
      paymentMethodTypes,
      customerEmail: session.customer_details?.email || 'N/A'
    };
  } catch (error: any) {
    console.error('Stripe check error:', error);
    return { success: false, error: error.message || 'ไม่สามารถตรวจสอบข้อมูลกับ Stripe ได้' };
  }
}
