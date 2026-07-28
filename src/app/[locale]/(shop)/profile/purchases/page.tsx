import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { redirect } from 'next/navigation';
import PurchasesClient from './PurchasesClient';

export default async function PurchasesPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/sign-in?callbackUrl=/profile/purchases');
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: {
      orderItems: {
        include: {
          product: {
            select: {
              name: true,
              imageUrl: true,
            },
          },
        },
      },
      payment: true,
      refundRequest: {
        select: {
          id: true,
          status: true,
          amount: true,
          accountName: true,
          bankName: true,
          accountNumber: true,
          reason: true,
          adminNote: true,
          createdAt: true,
          reviewedAt: true,
          refundedAt: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return <PurchasesClient initialOrders={orders} />;
}
