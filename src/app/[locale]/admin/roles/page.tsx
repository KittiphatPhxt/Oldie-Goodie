import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import RolesClient from '@/components/admin/RolesClient';

export default async function AdminRolesPage() {
  const session = await auth();
  const currentUserId = session?.user?.id;

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return <RolesClient initialUsers={users as any} currentUserId={currentUserId} />;
}
