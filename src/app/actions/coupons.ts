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
}) {
  try {
    await checkAdmin();
    const cleanCode = data.code.trim().toUpperCase();
    const minSpend = data.minSpend ?? 0;
    const maxUses = data.maxUses ?? 100;
    const perUserLimit = data.perUserLimit ?? 1;
    const minItemQuantity = data.minItemQuantity ?? 0;

    if (!cleanCode) return { success: false, error: 'กรุณาระบุรหัสคูปอง' };
    if (!Number.isFinite(data.discountValue) || data.discountValue < 0 || (data.discountType === 'PERCENTAGE' && data.discountValue > 100)) {
      return { success: false, error: 'มูลค่าส่วนลดไม่ถูกต้อง' };
    }
    if (![minSpend, maxUses, perUserLimit, minItemQuantity].every(Number.isFinite) || minSpend < 0 || maxUses < 1 || perUserLimit < 1 || minItemQuantity < 0) {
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
