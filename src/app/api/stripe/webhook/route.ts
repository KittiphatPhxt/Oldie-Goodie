import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { evaluateCoupon } from '@/lib/coupon-eligibility';
import { revalidatePath } from 'next/cache';
import { createSystemNotification } from '@/app/actions/notifications';
import Stripe from 'stripe';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature');

  if (!sig) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;

    // Only process completed payments
    if (session.payment_status !== 'paid') {
      return NextResponse.json({ received: true });
    }

    const metadata = session.metadata;
    if (!metadata?.userId || !metadata?.addressId) {
      console.error('Missing metadata in Stripe session:', session.id);
      return NextResponse.json({ error: 'Missing metadata' }, { status: 400 });
    }

    const userId = metadata.userId;
    const addressId = metadata.addressId;
    const couponCode = metadata.couponCode || null;
    const shippingFee = parseFloat(metadata.shippingFee || '50');

    try {
      // Check if order already exists for this session
      const existingPayment = await prisma.payment.findFirst({
        where: { transactionId: session.id },
      });
      if (existingPayment) {
        return NextResponse.json({ received: true, message: 'Order already processed' });
      }

      // Load cart items
      const cartItems = await prisma.cartItem.findMany({
        where: { userId },
        include: { product: true },
      });

      if (cartItems.length === 0) {
        console.error('Empty cart for session:', session.id);
        return NextResponse.json({ received: true, message: 'Cart is empty' });
      }

      const subtotal = cartItems.reduce(
        (total, item) => total + item.product.price * item.quantity,
        0
      );
      const itemQuantity = cartItems.reduce((total, item) => total + item.quantity, 0);

      let discountAmount = 0;
      let validCouponCode: string | null = null;
      let validCouponId: string | null = null;
      let actualShippingFee = shippingFee;

      if (couponCode) {
        const couponResult = await evaluateCoupon(prisma, {
          code: couponCode,
          userId,
          subtotal,
          itemQuantity,
        });
        if (couponResult.success) {
          validCouponCode = couponResult.coupon.code;
          validCouponId = couponResult.coupon.id;
          discountAmount = couponResult.coupon.discountAmount;
          if (couponResult.coupon.isFreeShipping) actualShippingFee = 0;
        }
      }

      const totalAmount = Math.max(0, subtotal + actualShippingFee - discountAmount);

      // Create order in a transaction
      const order = await prisma.$transaction(async (tx) => {
        const newOrder = await tx.order.create({
          data: {
            userId,
            addressId,
            totalAmount,
            discountAmount,
            shippingFee: actualShippingFee,
            couponCode: validCouponCode,
            status: 'PENDING',
          },
        });

        // Process coupon
        if (validCouponCode && validCouponId) {
          const coupon = await tx.coupon.findUniqueOrThrow({
            where: { id: validCouponId },
            select: { maxUses: true },
          });
          const updateCondition = coupon.maxUses === 0
            ? { id: validCouponId }
            : { id: validCouponId, usedCount: { lt: coupon.maxUses } };

          const couponUpdate = await tx.coupon.updateMany({
            where: updateCondition,
            data: { usedCount: { increment: 1 } },
          });
          if (couponUpdate.count === 1) {
            await tx.couponUsage.create({
              data: { couponId: validCouponId, userId, orderId: newOrder.id },
            });
            await tx.userCoupon.updateMany({
              where: { couponId: validCouponId, userId },
              data: { isUsed: true, usedAt: new Date() },
            });
          }
        }

        // Create order items & update stock
        for (const item of cartItems) {
          await tx.orderItem.create({
            data: {
              orderId: newOrder.id,
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price,
              size: item.size,
              color: item.color,
            },
          });
          await tx.product.updateMany({
            where: {
              id: item.productId,
              stock: { gte: item.quantity },
            },
            data: {
              stock: { decrement: item.quantity },
              soldCount: { increment: item.quantity },
            },
          });
        }

        // Create payment record
        await tx.payment.create({
          data: {
            orderId: newOrder.id,
            amount: totalAmount,
            provider: 'STRIPE',
            status: 'COMPLETED',
            transactionId: session.id,
            stripePaymentIntentId: session.payment_intent as string || null,
            aiVerificationStatus: 'PASSED',
            aiVerificationMessage: 'ชำระเงินผ่าน Stripe สำเร็จ',
          },
        });

        // Clear cart
        await tx.cartItem.deleteMany({ where: { userId } });

        return newOrder;
      }, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        timeout: 15_000,
      });

      // Send notification
      try {
        await createSystemNotification({
          userId,
          title: '📦 คำสั่งซื้อใหม่ # ' + order.id.slice(-6).toUpperCase(),
          message: `รับคำสั่งซื้อเรียบร้อยแล้ว ยอดสุทธิ ฿${order.totalAmount.toLocaleString('th-TH')} ชำระเงินผ่าน Stripe สำเร็จ`,
          link: '/orders',
          type: 'order',
        });
      } catch (notificationError) {
        console.error('Unable to create order notification:', notificationError);
      }

      revalidatePath('/', 'layout');

    } catch (error) {
      console.error('Error processing Stripe webhook:', error);
      return NextResponse.json({ error: 'Failed to process payment' }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
