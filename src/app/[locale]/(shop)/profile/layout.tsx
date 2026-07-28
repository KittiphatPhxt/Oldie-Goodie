import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import ProfileLayoutClient from './ProfileLayoutClient';

export default async function ProfileLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/sign-in');
  }

  // Fetch latest user data from DB to ensure it's always up to date
  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, username: true, image: true }
  });

  if (!dbUser) {
    redirect('/sign-in');
  }

  return <ProfileLayoutClient user={dbUser}>{children}</ProfileLayoutClient>;
}
