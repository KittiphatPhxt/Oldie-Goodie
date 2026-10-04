'use server';

import { auth } from '@/auth';
import { evaluateCoupon } from '@/lib/coupon-eligibility';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

async function checkAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;
  if (!session?.user || !['ADMIN', 'MANAGER', 'STAFF'].includes(role || '')) {
    throw new Error('ไม่มีสิทธิ์จัดการคูปอง');
  }
}

export async function getCoupons() {
  try {
    await checkAdmin();
    const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
    return { success: true, coupons };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : 'ไม่สามารถดึงข้อมูลคูปองได้' };
  }
}

export async function createCoupon(data: {
  code: string;
  description?: string;
  discountType: 'FIXED' | 'PERCENTAGE' | 'FREE_SHIPPING';
  discountValue: number;
  minSpend?: number;
  maxSpend?: number;
  maxUses?: number;
  perUserLimit?: number;
  minItemQuantity?: number;
  newMembersOnly?: boolean;
  expiresAt?: string;
  validDays?: number | null;
}) {
  try {
    await checkAdmin();
    const cleanCode = data.code.trim().toUpperCase();
    const minSpend = data.minSpend ?? 0;
    const maxUses = data.maxUses ?? 0;
    const perUserLimit = data.perUserLimit ?? 1;
    const minItemQuantity = data.minItemQuantity ?? 0;

    if (!cleanCode) return { success: false, error: 'กรุณาระบุรหัสคูปอง' };
    if (!Number.isFinite(data.discountValue) || data.discountValue < 0 || (data.discountType === 'PERCENTAGE' && data.discountValue > 100)) {
      return { success: false, error: 'มูลค่าส่วนลดไม่ถูกต้อง' };
    }
    if (![minSpend, maxUses, perUserLimit, minItemQuantity].every(Number.isFinite) || minSpend < 0 || maxUses < 0 || perUserLimit < 1 || minItemQuantity < 0) {
      return { success: false, error: 'เงื่อนไขคูปองไม่ถูกต้อง' };
    }

    const existing = await prisma.coupon.findUnique({ where: { code: cleanCode } });
    if (existing) return { success: false, error: 'รหัสคูปองนี้มีอยู่ในระบบแล้ว' };

    const coupon = await prisma.coupon.create({
      data: {
        code: cleanCode,
        description: data.description?.trim() || '',
        discountType: data.discountType,
        discountValue: data.discountValue,
        minSpend,
        maxSpend: data.maxSpend ?? null,
        maxUses: Math.floor(maxUses),
        perUserLimit: Math.floor(perUserLimit),
        minItemQuantity: Math.floor(minItemQuantity),
        newMembersOnly: data.newMembersOnly ?? false,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        validDays: data.validDays ?? null,
      },
    });

    revalidatePath('/admin/coupons');
    return { success: true, coupon };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : 'ไม่สามารถสร้างคูปองได้' };
  }
}

export async function toggleCouponStatus(id: string) {
  try {
    await checkAdmin();
    const coupon = await prisma.coupon.findUnique({ where: { id } });
    if (!coupon) return { success: false, error: 'ไม่พบคูปอง' };
    const updated = await prisma.coupon.update({ where: { id }, data: { isActive: !coupon.isActive } });
    revalidatePath('/admin/coupons');
    return { success: true, coupon: updated };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : 'ไม่สามารถเปลี่ยนสถานะคูปองได้' };
  }
}

export async function deleteCoupon(id: string) {
  try {
    await checkAdmin();
    await prisma.coupon.delete({ where: { id } });
    revalidatePath('/admin/coupons');
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : 'ไม่สามารถลบคูปองได้' };
  }
}

// ไม่รับยอดจากหน้าเว็บ: ระบบคำนวณจากตะกร้าของผู้ใช้ที่เข้าสู่ระบบเสมอ
export async function validateCoupon(code: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนใช้คูปอง' };

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: session.user.id },
      include: { product: { select: { price: true } } },
    });
    const subtotal = cartItems.reduce((total, item) => total + item.product.price * item.quantity, 0);
    const itemQuantity = cartItems.reduce((total, item) => total + item.quantity, 0);
    return evaluateCoupon(prisma, { code, userId: session.user.id, subtotal, itemQuantity });
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : 'ไม่สามารถตรวจสอบคูปองได้' };
  }
}

/**
 * ดึงรายการคูปองทั้งหมดที่เปิดให้กดรับได้ (สำหรับหน้าศูนย์รวมคูปอง / Voucher Center)
 * พร้อมตรวจสอบว่าผู้ใช้ปัจจุบันเก็บไปแล้วหรือยัง
 */
export async function getClaimableCoupons() {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    const now = new Date();

    const coupons = await prisma.coupon.findMany({
      where: {
        isActive: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: now } }
        ],
      },
      orderBy: [
        { discountValue: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    let claimedSet = new Set<string>();
    let usedSet = new Set<string>();

    if (userId) {
      const userCoupons = await prisma.userCoupon.findMany({
        where: { userId },
        select: { couponId: true, isUsed: true },
      });
      userCoupons.forEach((uc) => {
        claimedSet.add(uc.couponId);
        if (uc.isUsed) usedSet.add(uc.couponId);
      });
    }

    const formattedCoupons = coupons.map((c) => {
      const remaining = c.maxUses === 0 ? 999999 : Math.max(0, c.maxUses - c.usedCount);
      const isOutOfStock = c.maxUses === 0 ? false : remaining <= 0;
      const isClaimed = claimedSet.has(c.id);
      const isUsed = usedSet.has(c.id);

      return {
        id: c.id,
        code: c.code,
        description: c.description,
        discountType: c.discountType,
        discountValue: c.discountValue,
        minSpend: c.minSpend,
        maxSpend: c.maxSpend,
        maxUses: c.maxUses,
        usedCount: c.usedCount,
        remainingUses: remaining,
        isOutOfStock,
        isClaimed,
        isUsed,
        newMembersOnly: c.newMembersOnly,
        expiresAt: c.expiresAt ? c.expiresAt.toISOString() : null,
        validDays: c.validDays,
      };
    });

    return {
      success: true,
      coupons: formattedCoupons,
      isAuthenticated: Boolean(userId),
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'ไม่สามารถโหลดรายการคูปองได้',
      coupons: [],
      isAuthenticated: false,
    };
  }
}

/**
 * กดรับคูปองเข้ากระเป๋าคูปองของผู้ใช้ (Claim Voucher)
 */
export async function claimCoupon(couponId: string) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนกดเก็บคูปอง', requireLogin: true };
    }

    const coupon = await prisma.coupon.findUnique({
      where: { id: couponId },
    });

    if (!coupon || !coupon.isActive) {
      return { success: false, error: 'ไม่พบคูปองนี้ หรือคูปองถูกปิดใช้งานแล้ว' };
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt) <= new Date()) {
      return { success: false, error: 'คูปองนี้หมดอายุแล้ว' };
    }

    if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
      return { success: false, error: 'สิทธิ์คูปองนี้เต็มแล้ว' };
    }

    if (coupon.newMembersOnly) {
      const orderCount = await prisma.order.count({
        where: { userId },
      });
      if (orderCount > 0) {
        return { success: false, error: 'คูปองนี้สำหรับสมาชิกใหม่ที่ยังไม่เคยสั่งซื้อเท่านั้น' };
      }
    }

    // ตรวจสอบว่าเคยเก็บไปแล้วหรือยัง
    const existing = await prisma.userCoupon.findUnique({
      where: {
        userId_couponId: {
          userId,
          couponId,
        },
      },
    });

    if (existing) {
      return { success: false, error: 'คุณเก็บคูปองนี้ไปแล้ว' };
    }

    const userCoupon = await prisma.userCoupon.create({
      data: {
        userId,
        couponId,
      },
      include: {
        coupon: true,
      },
    });

    revalidatePath('/coupons');
    revalidatePath('/profile/coupons');
    revalidatePath('/checkout');

    return {
      success: true,
      message: `เก็บโค้ด "${coupon.code}" เรียบร้อยแล้ว!`,
      userCoupon: {
        id: userCoupon.id,
        couponId: userCoupon.couponId,
        code: userCoupon.coupon.code,
      },
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการเก็บคูปอง',
    };
  }
}

/**
 * ดึงรายการคูปองที่ผู้ใช้คนนี้เก็บไว้ทั้งหมด (My Vouchers)
 * พร้อมคำนวณสถานะ: ใช้ได้, ใกล้หมดอายุ, ใช้แล้ว, หมดอายุ
 */
export async function getMyCoupons() {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบ', coupons: [] };
    }

    const now = new Date();
    const userCoupons = await prisma.userCoupon.findMany({
      where: { userId },
      include: { coupon: true },
      orderBy: { claimedAt: 'desc' },
    });

    const formatted = userCoupons.map((uc) => {
      const coupon = uc.coupon;
      let finalExpiresAt = uc.expiresAt || coupon.expiresAt;
      // Fallback for older claimed coupons before dynamic expiry was added
      if (!finalExpiresAt && coupon.validDays) {
        finalExpiresAt = new Date(uc.claimedAt.getTime() + coupon.validDays * 24 * 60 * 60 * 1000);
      }
      const isExpired = finalExpiresAt ? new Date(finalExpiresAt) <= now : false;
      const isOutOfStock = coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses;
      
      let daysRemaining: number | null = null;
      let hoursRemaining: number | null = null;
      let isExpiringSoon = false;

      if (finalExpiresAt && !isExpired && !uc.isUsed) {
        const diffMs = new Date(finalExpiresAt).getTime() - now.getTime();
        daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        hoursRemaining = Math.ceil(diffMs / (1000 * 60 * 60));
        isExpiringSoon = daysRemaining <= 1; // เหลือไม่เกิน 1 วันถือว่าใกล้หมดอายุ
      }

      // สถานะใช้งานได้: ยังไม่ใช้, ยังไม่หมดอายุ, คูปองยังเปิดใช้งาน และสิทธิ์ยังไม่หมด
      const canUse = !uc.isUsed && !isExpired && coupon.isActive && !isOutOfStock;

      return {
        id: uc.id,
        claimedAt: uc.claimedAt.toISOString(),
        isUsed: uc.isUsed,
        usedAt: uc.usedAt ? uc.usedAt.toISOString() : null,
        coupon: {
          id: coupon.id,
          code: coupon.code,
          description: coupon.description,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          minSpend: coupon.minSpend,
          maxSpend: coupon.maxSpend,
          expiresAt: finalExpiresAt ? finalExpiresAt.toISOString() : null,
          isActive: coupon.isActive,
        },
        status: {
          canUse,
          isExpired,
          isOutOfStock,
          isExpiringSoon,
          daysRemaining,
          hoursRemaining,
        },
      };
    });

    return {
      success: true,
      coupons: formatted,
    };
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'ไม่สามารถโหลดข้อมูลคูปองของคุณได้',
      coupons: [],
    };
  }
}

