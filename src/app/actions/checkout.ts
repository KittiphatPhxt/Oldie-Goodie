'use server';

import { Prisma } from '@prisma/client';
import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { evaluateCoupon } from '@/lib/coupon-eligibility';
import { analyzePromptPaySlip } from '@/lib/gemini-slip-verification';
import { createSystemNotification } from './notifications';

const VERIFICATION_LIFETIME_MS = 15 * 60 * 1000;

type CheckoutInput = {
  addressId?: string;
  recipientName?: string;
  phone?: string;
  fullAddress?: string;
  subDistrict?: string;
  district?: string;
  province?: string;
  postalCode?: string;
  couponCode?: string;
};

function normalizeCouponCode(code?: string) {
  return code?.trim().toUpperCase() || null;
}

function validateTrustedSlipUrl(rawUrl: string, userId: string) {
  const bucketName = process.env.AWS_S3_BUCKET_NAME;
  const region = process.env.AWS_REGION || 'ap-southeast-1';
  const expectedHost = bucketName ? `${bucketName}.s3.${region}.amazonaws.com` : '';

  let slipUrl: URL;
  try {
    slipUrl = new URL(rawUrl);
  } catch {
    throw new Error('ลิงก์หลักฐานการชำระเงินไม่ถูกต้อง');
  }

  const isPrivateReference = Boolean(
    bucketName
    && slipUrl.protocol === 's3:'
    && slipUrl.hostname === bucketName
    && slipUrl.pathname.startsWith(`/private/payment-slips/slip-${userId}-`),
  );
  const isLegacyPublicReference = Boolean(
    expectedHost
    && slipUrl.protocol === 'https:'
    && slipUrl.hostname === expectedHost
    && slipUrl.pathname.startsWith(`/uploads/slip-${userId}-`),
  );

  if (!isPrivateReference && !isLegacyPublicReference) {
    throw new Error('ไม่สามารถยืนยันแหล่งที่มาของหลักฐานการชำระเงินได้');
  }
}

async function loadCheckoutSnapshot(userId: string, couponCode?: string) {
  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
  });

  if (cartItems.length === 0) {
    throw new Error('ไม่มีสินค้าในตะกร้า');
  }

  const subtotal = cartItems.reduce(
    (total, item) => total + (item.product.price * item.quantity),
    0,
  );
  const itemQuantity = cartItems.reduce((total, item) => total + item.quantity, 0);
  let discountAmount = 0;
  let shippingFee = 50;

  if (couponCode) {
    const couponResult = await evaluateCoupon(prisma, {
      code: couponCode,
      userId,
      subtotal,
      itemQuantity,
    });
    if (!couponResult.success) throw new Error(couponResult.error);
    discountAmount = couponResult.coupon.discountAmount;
    if (couponResult.coupon.isFreeShipping) shippingFee = 0;
  }

  return {
    cartItems,
    subtotal,
    itemQuantity,
    totalAmount: Math.max(0, subtotal + shippingFee - discountAmount),
  };
}

function customerVerificationError(status: string, message: string) {
  const guidance = status === 'UNAVAILABLE'
    ? 'กรุณาลองตรวจสอบอีกครั้งในภายหลัง หรือติดต่อผู้ดูแลร้านค้า'
    : 'กรุณาตรวจสอบข้อมูลและอัปโหลดหลักฐานการชำระเงินใหม่';
  return `${message} ${guidance}`;
}

export async function verifyPaymentSlip(data: {
  slipUrl: string;
  couponCode?: string;
}) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนตรวจสอบหลักฐานการชำระเงิน' };
    }

    const userId = session.user.id;
    validateTrustedSlipUrl(data.slipUrl, userId);
    const couponCode = normalizeCouponCode(data.couponCode);
    const snapshot = await loadCheckoutSnapshot(userId, couponCode || undefined);

    let result = await analyzePromptPaySlip({
      slipUrl: data.slipUrl,
      expectedAmount: snapshot.totalAmount,
    });

    if (result.transactionId) {
      const duplicatePayment = await prisma.payment.findUnique({
        where: { transactionId: result.transactionId },
        select: { id: true },
      });
      if (duplicatePayment) {
        result = {
          ...result,
          status: 'FAILED',
          message: 'เลขอ้างอิงธุรกรรมนี้ถูกใช้กับคำสั่งซื้ออื่นแล้ว กรุณาใช้สลิปของรายการชำระเงินครั้งใหม่',
        };
      }
    }

    const expiresAt = new Date(Date.now() + VERIFICATION_LIFETIME_MS);
    const verification = await prisma.paymentVerification.create({
      data: {
        userId,
        slipUrl: data.slipUrl,
        expectedAmount: snapshot.totalAmount,
        couponCode,
        transactionId: result.transactionId,
        status: result.status,
        message: result.message,
        resultData: result.data ? JSON.stringify(result.data) : null,
        expiresAt,
      },
      select: { id: true },
    });

    if (result.status !== 'PASSED') {
      return {
        success: false,
        error: customerVerificationError(result.status, result.message),
        verificationStatus: result.status,
      };
    }

    return {
      success: true,
      verificationId: verification.id,
      message: 'หลักฐานการชำระเงินผ่านการตรวจสอบเบื้องต้นแล้ว กรุณายืนยันคำสั่งซื้อภายใน 15 นาที',
      expiresAt: expiresAt.toISOString(),
    };
  } catch (error: unknown) {
    console.error('Error verifying payment slip:', error);
    const message = error instanceof Error
      ? error.message
      : 'ไม่สามารถตรวจสอบหลักฐานการชำระเงินได้ กรุณาลองใหม่อีกครั้ง';
    return { success: false, error: message };
  }
}

export async function createOrder(data: CheckoutInput & {
  verificationId: string;
}) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการสั่งซื้อ' };
    }
    const userId = session.user.id;

    if (!data.verificationId) {
      return { success: false, error: 'กรุณาตรวจสอบหลักฐานการชำระเงินก่อนยืนยันคำสั่งซื้อ' };
    }

    if (data.addressId) {
      const address = await prisma.address.findFirst({
        where: { id: data.addressId, userId },
        select: { id: true },
      });
      if (!address) {
        return { success: false, error: 'ไม่พบที่อยู่จัดส่งที่เลือก กรุณาเลือกที่อยู่ใหม่อีกครั้ง' };
      }
    } else if (
      !data.recipientName
      || !data.phone
      || !data.fullAddress
      || !data.subDistrict
      || !data.district
      || !data.province
      || !data.postalCode
    ) {
      return { success: false, error: 'กรุณาระบุข้อมูลที่อยู่จัดส่งให้ครบถ้วน' };
    }

    const verification = await prisma.paymentVerification.findFirst({
      where: {
        id: data.verificationId,
        userId,
        status: 'PASSED',
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
    if (!verification) {
      return {
        success: false,
        error: 'ผลการตรวจสอบหลักฐานหมดอายุหรือถูกใช้แล้ว กรุณาตรวจสอบสลิปอีกครั้ง',
      };
    }

    const couponCode = normalizeCouponCode(data.couponCode);
    if (couponCode !== verification.couponCode) {
      return {
        success: false,
        error: 'ข้อมูลส่วนลดมีการเปลี่ยนแปลง กรุณาตรวจสอบหลักฐานการชำระเงินอีกครั้ง',
      };
    }

    const snapshot = await loadCheckoutSnapshot(userId, couponCode || undefined);
    if (Math.abs(snapshot.totalAmount - verification.expectedAmount) > 0.01) {
      return {
        success: false,
        error: 'ยอดคำสั่งซื้อมีการเปลี่ยนแปลง กรุณาตรวจสอบยอดและตรวจสอบหลักฐานการชำระเงินอีกครั้ง',
      };
    }

    const order = await prisma.$transaction(async (tx) => {
      const consumeVerification = await tx.paymentVerification.updateMany({
        where: {
          id: verification.id,
          userId,
          status: 'PASSED',
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
        data: { usedAt: new Date() },
      });
      if (consumeVerification.count !== 1) {
        throw new Error('ผลการตรวจสอบหลักฐานหมดอายุหรือถูกใช้แล้ว กรุณาตรวจสอบสลิปอีกครั้ง');
      }

      let discountAmount = 0;
      let shippingFee = 50;
      let validCouponCode: string | null = null;
      let validCouponId: string | null = null;

      if (couponCode) {
        const couponResult = await evaluateCoupon(tx, {
          code: couponCode,
          userId,
          subtotal: snapshot.subtotal,
          itemQuantity: snapshot.itemQuantity,
        });
        if (!couponResult.success) throw new Error(couponResult.error);
        validCouponCode = couponResult.coupon.code;
        validCouponId = couponResult.coupon.id;
        discountAmount = couponResult.coupon.discountAmount;
        if (couponResult.coupon.isFreeShipping) shippingFee = 0;
      }

      const totalAmount = Math.max(0, snapshot.subtotal + shippingFee - discountAmount);
      if (Math.abs(totalAmount - verification.expectedAmount) > 0.01) {
        throw new Error('ยอดคำสั่งซื้อมีการเปลี่ยนแปลง กรุณาตรวจสอบหลักฐานการชำระเงินอีกครั้ง');
      }

      let finalAddressId = data.addressId;
      if (!finalAddressId) {
        const address = await tx.address.create({
          data: {
            userId,
            recipientName: data.recipientName!,
            phone: data.phone!,
            fullAddress: data.fullAddress!,
            subDistrict: data.subDistrict!,
            district: data.district!,
            province: data.province!,
            postalCode: data.postalCode!,
            isDefault: true,
          },
        });
        finalAddressId = address.id;
      }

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
        const coupon = await tx.coupon.findUniqueOrThrow({
          where: { id: validCouponId! },
          select: { maxUses: true },
        });
        const updateCondition = coupon.maxUses === 0 
          ? { id: validCouponId! } 
          : { id: validCouponId!, usedCount: { lt: coupon.maxUses } };

        const couponUpdate = await tx.coupon.updateMany({
          where: updateCondition,
          data: { usedCount: { increment: 1 } },
        });
        if (couponUpdate.count !== 1) {
          throw new Error('โค้ดส่วนลดถูกใช้ครบสิทธิ์แล้ว กรุณาลองใหม่อีกครั้ง');
        }
        await tx.couponUsage.create({
          data: { couponId: validCouponId!, userId, orderId: newOrder.id },
        });
        await tx.userCoupon.updateMany({
          where: { couponId: validCouponId!, userId },
          data: { isUsed: true, usedAt: new Date() },
        });
      }

      for (const item of snapshot.cartItems) {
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
        const stockUpdate = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
            soldCount: { increment: item.quantity },
          },
        });
        if (stockUpdate.count !== 1) {
          throw new Error(`สินค้า “${item.product.name}” มีจำนวนคงเหลือไม่เพียงพอ กรุณาตรวจสอบตะกร้าสินค้าอีกครั้ง`);
        }
      }

      await tx.payment.create({
        data: {
          orderId: newOrder.id,
          amount: totalAmount,
          provider: 'PROMPTPAY',
          status: 'PENDING',
          slipUrl: verification.slipUrl,
          transactionId: verification.transactionId,
          aiVerificationStatus: verification.status,
          aiVerificationMessage: verification.message,
          aiVerificationData: verification.resultData,
          aiVerifiedAt: verification.createdAt,
        },
      });

      await tx.cartItem.deleteMany({ where: { userId } });
      return newOrder;
    }, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      timeout: 15_000,
    });

    try {
      await createSystemNotification({
        userId,
        title: '📦 คำสั่งซื้อใหม่ # ' + order.id.slice(-6).toUpperCase(),
        message: `รับคำสั่งซื้อเรียบร้อยแล้ว ยอดสุทธิ ฿${order.totalAmount.toLocaleString('th-TH')} หลักฐานการชำระเงินผ่านการตรวจสอบเบื้องต้นและกำลังรอผู้ดูแลยืนยัน`,
        link: '/orders',
        type: 'order',
      });
    } catch (notificationError) {
      console.error('Unable to create order notification:', notificationError);
    }

    revalidatePath('/', 'layout');
    return {
      success: true,
      orderId: order.id,
      aiVerificationMessage: verification.message,
    };
  } catch (error: unknown) {
    console.error('Error creating order:', error);
    const prismaCode = typeof error === 'object' && error && 'code' in error
      ? String(error.code)
      : '';
    const message = prismaCode === 'P2002'
      ? 'เลขอ้างอิงธุรกรรมนี้ถูกใช้แล้ว กรุณาใช้หลักฐานการชำระเงินรายการใหม่'
      : error instanceof Error
        ? error.message
        : 'ไม่สามารถสร้างคำสั่งซื้อได้';
    return { success: false, error: message };
  }
}
