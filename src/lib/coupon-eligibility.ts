import type { Prisma, PrismaClient } from '@prisma/client';

type DatabaseClient = PrismaClient | Prisma.TransactionClient;

export async function evaluateCoupon(
  client: DatabaseClient,
  input: { code: string; userId: string; subtotal: number; itemQuantity: number }
) {
  const coupon = await client.coupon.findUnique({ where: { code: input.code.trim().toUpperCase() } });
  if (!coupon || !coupon.isActive) return { success: false as const, error: 'โค้ดส่วนลดไม่ถูกต้องหรือถูกปิดใช้งาน' };
  if (coupon.expiresAt && coupon.expiresAt < new Date()) return { success: false as const, error: 'โค้ดส่วนลดหมดอายุแล้ว' };
  if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) return { success: false as const, error: 'โค้ดส่วนลดถูกใช้ครบสิทธิ์แล้ว' };
  if (coupon.assignedUserId && coupon.assignedUserId !== input.userId) return { success: false as const, error: 'โค้ดนี้สงวนสิทธิ์สำหรับบัญชีผู้ใช้ที่ได้รับเท่านั้น' };
  if (input.subtotal < coupon.minSpend) return { success: false as const, error: `โค้ดนี้ใช้ได้เมื่อมียอดสั่งซื้อขั้นต่ำ ฿${coupon.minSpend.toLocaleString('th-TH')}` };
  if (input.itemQuantity < coupon.minItemQuantity) return { success: false as const, error: `โค้ดนี้ใช้ได้เมื่อซื้อสินค้าอย่างน้อย ${coupon.minItemQuantity} ชิ้น` };

  const userCoupon = await client.userCoupon.findUnique({
    where: { userId_couponId: { userId: input.userId, couponId: coupon.id } }
  });

  if (userCoupon?.expiresAt && userCoupon.expiresAt < new Date()) {
    return { success: false as const, error: 'คูปองโค้ดที่คุณเก็บไว้หมดอายุแล้ว' };
  }

  const [orderCount, userUsageCount] = await Promise.all([
    client.order.count({ where: { userId: input.userId } }),
    client.couponUsage.count({ where: { couponId: coupon.id, userId: input.userId } }),
  ]);

  if (coupon.newMembersOnly && orderCount > 0) return { success: false as const, error: 'โค้ดนี้สำหรับสมาชิกใหม่ที่ยังไม่เคยสั่งซื้อเท่านั้น' };
  if (userUsageCount >= coupon.perUserLimit) return { success: false as const, error: 'ท่านใช้โค้ดนี้ครบจำนวนสิทธิ์ส่วนบุคคลแล้ว' };

  const isFreeShipping = coupon.discountType === 'FREE_SHIPPING';
  let discountAmount = 0;
  if (coupon.discountType === 'FIXED') discountAmount = Math.min(coupon.discountValue, input.subtotal);
  if (coupon.discountType === 'PERCENTAGE') {
    discountAmount = (input.subtotal * coupon.discountValue) / 100;
    if (coupon.maxSpend) discountAmount = Math.min(discountAmount, coupon.maxSpend);
    discountAmount = Math.min(discountAmount, input.subtotal);
  }

  return {
    success: true as const,
    coupon: { id: coupon.id, code: coupon.code, description: coupon.description, discountType: coupon.discountType, discountValue: coupon.discountValue, discountAmount, isFreeShipping },
  };
}
