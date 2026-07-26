'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

async function checkAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;
  if (!session?.user || !['ADMIN', 'MANAGER', 'STAFF'].includes(role || '')) {
    throw new Error('Unauthorized');
  }
}

export async function getCoupons() {
  try {
    await checkAdmin();
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, coupons };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch coupons';
    return { success: false, error: message };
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
  expiresAt?: string;
}) {
  try {
    await checkAdmin();
    
    const cleanCode = data.code.trim().toUpperCase();
    if (!cleanCode) {
      return { success: false, error: 'กรุณาระบุรหัสคูปอง (Coupon code required)' };
    }

    const existing = await prisma.coupon.findUnique({
      where: { code: cleanCode },
    });
    if (existing) {
      return { success: false, error: 'รหัสคูปองนี้มีในระบบแล้ว (Coupon code already exists)' };
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: cleanCode,
        description: data.description || '',
        discountType: data.discountType,
        discountValue: data.discountValue || 0,
        minSpend: data.minSpend || 0,
        maxSpend: data.maxSpend || null,
        maxUses: data.maxUses || 100,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      },
    });

    revalidatePath('/admin/coupons');
    return { success: true, coupon };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create coupon';
    return { success: false, error: message };
  }
}

export async function toggleCouponStatus(id: string) {
  try {
    await checkAdmin();
    const coupon = await prisma.coupon.findUnique({ where: { id } });
    if (!coupon) return { success: false, error: 'Coupon not found' };

    const updated = await prisma.coupon.update({
      where: { id },
      data: { isActive: !coupon.isActive },
    });

    revalidatePath('/admin/coupons');
    return { success: true, coupon: updated };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to toggle coupon status';
    return { success: false, error: message };
  }
}

export async function deleteCoupon(id: string) {
  try {
    await checkAdmin();
    await prisma.coupon.delete({ where: { id } });
    revalidatePath('/admin/coupons');
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete coupon';
    return { success: false, error: message };
  }
}

export async function validateCoupon(code: string, cartTotal: number) {
  try {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      return { success: false, error: 'กรุณากรอกโค้ดส่วนลด' };
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: cleanCode },
    });

    if (!coupon || !coupon.isActive) {
      return { success: false, error: 'โค้ดส่วนลดนี้ไม่ถูกต้องหรือถูกปิดใช้งาน' };
    }

    if (coupon.expiresAt && new Date() > new Date(coupon.expiresAt)) {
      return { success: false, error: 'โค้ดส่วนลดนี้หมดอายุแล้ว' };
    }

    if (coupon.usedCount >= coupon.maxUses) {
      return { success: false, error: 'โค้ดส่วนลดนี้ถูกใช้ครบสิทธิ์แล้ว' };
    }

    if (cartTotal < coupon.minSpend) {
      return { 
        success: false, 
        error: `โค้ดนี้ต้องมียอดสั่งซื้อขั้นต่ำ ฿${coupon.minSpend.toLocaleString('th-TH')}` 
      };
    }

    let discountAmount = 0;
    let isFreeShipping = false;

    if (coupon.discountType === 'FREE_SHIPPING') {
      isFreeShipping = true;
      discountAmount = 0;
    } else if (coupon.discountType === 'FIXED') {
      discountAmount = Math.min(coupon.discountValue, cartTotal);
    } else if (coupon.discountType === 'PERCENTAGE') {
      discountAmount = (cartTotal * coupon.discountValue) / 100;
      if (coupon.maxSpend && discountAmount > coupon.maxSpend) {
        discountAmount = coupon.maxSpend;
      }
      discountAmount = Math.min(discountAmount, cartTotal);
    }

    return {
      success: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount,
        isFreeShipping,
      },
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to validate coupon';
    return { success: false, error: message };
  }
}
