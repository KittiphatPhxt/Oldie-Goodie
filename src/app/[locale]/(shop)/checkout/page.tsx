import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { redirect } from 'next/navigation';
import CheckoutClient from './CheckoutClient';

const PROMPTPAY_NUMBER = '0640297030';

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/sign-in?callbackUrl=/checkout');
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: {
      product: {
        select: {
          name: true,
          price: true,
          imageUrl: true,
        },
      },
    },
    orderBy: { id: 'asc' },
  });

  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id },
    orderBy: [
      { isDefault: 'desc' },
      { id: 'desc' }
    ]
  });

  const totalAmount = cartItems.reduce((total, item) => total + (item.product.price * item.quantity), 0);

  let qrPayload = '';
  // Temporary: we will generate QR on client or replace it to prevent server hang

  return (
    <div className="py-12 bg-slate-50 min-h-screen">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-extrabold text-slate-800 mb-8 text-center tracking-tight">Checkout</h1>
        <CheckoutClient cartItems={cartItems as any} totalAmount={totalAmount} initialAddresses={addresses} />
      </div>
    </div>
  );
}
