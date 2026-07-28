import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { redirect } from 'next/navigation';
import AddressBook from '@/components/profile/AddressBook';

export default async function AddressesPage() {
  const session = await auth();
  
  if (!session?.user?.id) {
    redirect('/sign-in');
  }

  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id },
    orderBy: [
      { isDefault: 'desc' },
      { id: 'desc' }
    ]
  });

  return <AddressBook initialAddresses={addresses} />;
}
