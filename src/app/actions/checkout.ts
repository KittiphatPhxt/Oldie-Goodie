'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function createOrder(data: {
  recipientName: string;
  phone: string;
  fullAddress: string;
  subDistrict: string;
  district: string;
  province: string;
  postalCode: string;
  paymentMethod: 'PROMPTPAY' | 'BANK_TRANSFER';
  slipUrl: string;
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

    // 2. Calculate total amount
    const totalAmount = cartItems.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0);

    // 3. Use transaction to create Address, Order, OrderItem, Payment, and clear Cart
    const order = await prisma.$transaction(async (tx) => {
      // 3.1 Create Address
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

      // 3.2 Create Order
      const newOrder = await tx.order.create({
        data: {
          userId,
          addressId: address.id,
          totalAmount,
          status: 'PENDING',
        },
      });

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

      return newOrder;
    });

    revalidatePath('/', 'layout');
    
    return { success: true, orderId: order.id };
  } catch (error: any) {
    console.error('Error creating order:', error);
    return { success: false, error: error.message || 'Failed to place order' };
  }
}
