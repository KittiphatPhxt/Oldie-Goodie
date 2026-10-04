import { Metadata } from 'next';
import { getClaimableCoupons } from '@/app/actions/coupons';
import CouponsCenterClient from '@/components/shop/CouponsCenterClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ศูนย์รวมโค้ดส่วนลด | Oldie-Goodie',
  description: 'เก็บโค้ดส่วนลดและโค้ดส่งฟรีก่อนช้อปเสื้อผ้ามือสองวินเทจแบรนด์เนมแท้ 100% ที่ Oldie-Goodie',
};

export default async function CouponsPage() {
  const res = await getClaimableCoupons();

  return (
    <CouponsCenterClient
      initialCoupons={res.coupons}
      isAuthenticated={res.isAuthenticated}
    />
  );
}
