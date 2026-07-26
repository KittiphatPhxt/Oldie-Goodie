/* eslint-disable @typescript-eslint/no-explicit-any */
import prisma from '@/lib/prisma';
import BannersClient from '@/components/admin/BannersClient';

export default async function AdminBannersPage() {
  const banners = await prisma.popupBanner.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return <BannersClient initialBanners={banners as any} />;
}
