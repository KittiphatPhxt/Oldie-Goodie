'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { validateCoupon } from './coupons';
import { createSystemNotification } from './notifications';

export async function createOrder(data: {
  addressId?: string;
  recipientName?: string;
  phone?: string;
  fullAddress?: string;
  subDistrict?: string;
  district?: string;
  province?: string;
  postalCode?: string;
  paymentMethod: 'PROMPTPAY' | 'BANK_TRANSFER';
  slipUrl: string;
  couponCode?: string;
}) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' };
    }
    const userId = session.user.id;

    // 1. Get user's cart items
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return { success: false, error: 'Cart is empty' };
    }

    // 2. Calculate subtotal
    const subtotal = cartItems.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0);

    let discountAmount = 0;
    let shippingFee = 50;
    let validCouponCode: string | null = null;

    if (data.couponCode) {
      const couponRes = await validateCoupon(data.couponCode, subtotal);
      if (couponRes.success && couponRes.coupon) {
        validCouponCode = couponRes.coupon.code;
        discountAmount = couponRes.coupon.discountAmount;
        if (couponRes.coupon.isFreeShipping) {
          shippingFee = 0;
        }
      }
    }

    const totalAmount = Math.max(0, subtotal + shippingFee - discountAmount);

    // 3. Use transaction to create Address, Order, OrderItem, Payment, and clear Cart
    const order = await prisma.$transaction(async (tx) => {
      let finalAddressId = data.addressId;

      if (!finalAddressId) {
        if (!data.recipientName || !data.phone || !data.fullAddress || !data.subDistrict || !data.district || !data.province || !data.postalCode) {
           throw new Error('Address information is required');
        }
        // 3.1 Create Address if not provided
        const address = await tx.address.create({
          data: {
            userId,
            recipientName: data.recipientName,
            phone: data.phone,
            fullAddress: data.fullAddress,
            subDistrict: data.subDistrict,
            district: data.district,
            province: data.province,
            postalCode: data.postalCode,
            isDefault: true,
          },
        });
        finalAddressId = address.id;
      }

      // 3.2 Create Order
      const newOrder = await tx.order.create({
        data: {
          userId,
          addressId: finalAddressId,
          totalAmount,
          discountAmount,
          shippingFee,
          couponCode: validCouponCode,
          status: 'PENDING',
        },
      });

      if (validCouponCode) {
        await tx.coupon.update({
          where: { code: validCouponCode },
          data: { usedCount: { increment: 1 } },
        });
      }

      // 3.3 Create Order Items
      for (const item of cartItems) {
        await tx.orderItem.create({
          data: {
            orderId: newOrder.id,
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price, // Store historical price at time of purchase
            size: item.size,
            color: item.color,
          },
        });
        
        // Also update product stock
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
            soldCount: { increment: item.quantity }
          }
        });
      }

      // 3.4 Create Payment Record
      await tx.payment.create({
        data: {
          orderId: newOrder.id,
          amount: totalAmount,
          provider: data.paymentMethod,
          status: 'PENDING', // Will be verified by admin later
          slipUrl: data.slipUrl,
        },
      });

      // 3.5 Clear Cart
      await tx.cartItem.deleteMany({
        where: { userId },
      });

      // 3.6 Create Notification for User
      await createSystemNotification({
        userId,
        title: '📦 คำสั่งซื้อใหม่ # ' + newOrder.id.slice(-6).toUpperCase(),
        message: `รับคำสั่งซื้อเรียบร้อยแล้ว ยอดสุทธิ ฿${totalAmount.toLocaleString('th-TH')} กำลังตรวจสอบสลิปโอนเงินครับ`,
        link: '/orders',
        type: 'order',
      });

      return newOrder;
    });

    revalidatePath('/', 'layout');
    
    return { success: true, orderId: order.id };
  } catch (error: unknown) {
    console.error('Error creating order:', error);
    const message = error instanceof Error ? error.message : 'Failed to place order';
    return { success: false, error: message };
  }
}
