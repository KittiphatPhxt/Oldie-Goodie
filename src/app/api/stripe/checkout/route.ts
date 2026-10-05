import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { stripe } from '@/lib/stripe';
import { evaluateCoupon } from '@/lib/coupon-eligibility';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการชำระเงิน' },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const body = await req.json();
    const { addressId, couponCode } = body;

    if (!addressId) {
      return NextResponse.json(
        { error: 'กรุณาเลือกที่อยู่จัดส่ง' },
        { status: 400 }
      );
    }

    // Verify address belongs to user
    const address = await prisma.address.findFirst({
      where: { id: addressId, userId },
    });
    if (!address) {
      return NextResponse.json(
        { error: 'ไม่พบที่อยู่จัดส่งที่เลือก' },
        { status: 400 }
      );
    }

    // Load cart
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return NextResponse.json(
        { error: 'ไม่มีสินค้าในตะกร้า' },
        { status: 400 }
      );
    }

    const subtotal = cartItems.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0
    );
    const itemQuantity = cartItems.reduce((total, item) => total + item.quantity, 0);

    let discountAmount = 0;
    let shippingFee = 50;
    let validCouponCode: string | null = null;

    if (couponCode) {
      const normalizedCode = couponCode.trim().toUpperCase();
      const couponResult = await evaluateCoupon(prisma, {
        code: normalizedCode,
        userId,
        subtotal,
        itemQuantity,
      });
      if (!couponResult.success) {
        return NextResponse.json(
          { error: couponResult.error },
          { status: 400 }
        );
      }
      validCouponCode = couponResult.coupon.code;
      discountAmount = couponResult.coupon.discountAmount;
      if (couponResult.coupon.isFreeShipping) shippingFee = 0;
    }

    const totalAmount = Math.max(0, subtotal + shippingFee - discountAmount);

    if (totalAmount < 10) {
      return NextResponse.json(
        { error: 'ระบบชำระเงินผ่าน Stripe รองรับยอดขั้นต่ำ 10 บาท กรุณาเพิ่มจำนวนสินค้า' },
        { status: 400 }
      );
    }

    // Build Stripe line items
    const lineItems = cartItems.map((item) => ({
      price_data: {
        currency: 'thb',
        product_data: {
          name: item.product.name,
          ...(item.product.imageUrl ? { images: [item.product.imageUrl] } : {}),
          metadata: {
            productId: item.productId,
            size: item.size || '',
            color: item.color || '',
          },
        },
        unit_amount: Math.round(item.product.price * 100), // Stripe uses satang (smallest currency unit)
      },
      quantity: item.quantity,
    }));

    // Add shipping fee as a line item
    if (shippingFee > 0) {
      lineItems.push({
        price_data: {
          currency: 'thb',
          product_data: {
            name: 'ค่าจัดส่ง',
            metadata: {
              productId: '',
              size: '',
              color: '',
            },
          },
          unit_amount: Math.round(shippingFee * 100),
        },
        quantity: 1,
      });
    }

    // Build discounts for Stripe
    const discounts: { coupon: string }[] = [];
    if (discountAmount > 0) {
      // Create a one-time Stripe coupon for the discount
      const stripeCoupon = await stripe.coupons.create({
        amount_off: Math.round(discountAmount * 100),
        currency: 'thb',
        duration: 'once',
        name: validCouponCode ? `โค้ด ${validCouponCode}` : 'ส่วนลด',
      });
      discounts.push({ coupon: stripeCoupon.id });
    }

    // Determine base URL
    const origin = req.headers.get('origin') || process.env.APP_URL || 'http://localhost:3000';

    // Create Stripe Checkout Session
    const stripeSession = await stripe.checkout.sessions.create({

      line_items: lineItems,
      mode: 'payment',
      ...(discounts.length > 0 ? { discounts } : {}),
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout`,
      metadata: {
        userId,
        addressId,
        couponCode: validCouponCode || '',
        totalAmount: totalAmount.toString(),
        discountAmount: discountAmount.toString(),
        shippingFee: shippingFee.toString(),
        subtotal: subtotal.toString(),
      },
      customer_email: session.user.email || undefined,
      locale: 'th',
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60, // 30 minutes
    });

    return NextResponse.json({ sessionId: stripeSession.id, url: stripeSession.url });
  } catch (error) {
    console.error('Error creating Stripe checkout session:', error);
    // แจ้งเตือนภาษาทางการตามที่ผู้ใช้ร้องขอ และซ่อนรายละเอียด error เชิงเทคนิคจากผู้ใช้
    return NextResponse.json({ error: 'ขออภัยครับ ระบบชำระเงินขัดข้องชั่วคราว ไม่สามารถดำเนินการต่อได้ กรุณาลองใหม่อีกครั้งในภายหลัง หรือติดต่อผู้ดูแลระบบ' }, { status: 500 });
  }
}
