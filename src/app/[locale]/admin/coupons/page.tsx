import prisma from '@/lib/prisma';
import CouponsClient from '@/components/admin/CouponsClient';

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: 'desc' },
  });

  const serializableCoupons = coupons.map((coupon) => ({
    ...coupon,
    expiresAt: coupon.expiresAt?.toISOString() || null,
    createdAt: coupon.createdAt.toISOString(),
  }));

  return <CouponsClient initialCoupons={serializableCoupons} />;
}
