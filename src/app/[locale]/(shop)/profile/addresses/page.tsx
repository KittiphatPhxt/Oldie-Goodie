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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-900">My Addresses</h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1">Manage your shipping and billing addresses for fast checkout.</p>
        </div>
      </div>
      
      <AddressBook initialAddresses={addresses} />
    </div>
  );
}
