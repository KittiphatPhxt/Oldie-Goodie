import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import CartClient from './CartClient';
import { redirect } from 'next/navigation';

export default async function CartPage() {
  const session = await auth();
  
  if (!session?.user?.id) {
    redirect('/sign-in?callbackUrl=/cart');
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          price: true,
          originalPrice: true,
          imageUrl: true,
          stock: true,
        }
      }
    },
    orderBy: { id: 'desc' } // show newest added first
  });

  return <CartClient initialItems={cartItems} />;
}
