import prisma from '@/lib/prisma';
import HomeBannersClient from '@/components/admin/HomeBannersClient';

export default async function AdminHomeBannersPage() {
  const banners = await prisma.homeBanner.findMany({
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
  });

  return <HomeBannersClient initialBanners={banners} />;
}
