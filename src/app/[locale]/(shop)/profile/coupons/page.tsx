import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getMyCoupons } from '@/app/actions/coupons';
import MyCouponsClient from '@/components/profile/MyCouponsClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'คูปองของฉัน | Oldie-Goodie',
  description: 'ตรวจสอบคูปองส่วนลดและสิทธิ์การใช้งานของคุณ',
};

export default async function MyCouponsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/sign-in?callbackUrl=/profile/coupons');
  }

  const res = await getMyCoupons();

  return <MyCouponsClient coupons={res.coupons} />;
}
