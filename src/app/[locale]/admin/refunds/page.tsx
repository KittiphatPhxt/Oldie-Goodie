import prisma from '@/lib/prisma';
import RefundsClient from '@/components/admin/RefundsClient';

export default async function AdminRefundsPage() {
  const requests = await prisma.refundRequest.findMany({
    include: {
      user: {
        select: {
          name: true,
          email: true,
          phone: true,
        },
      },
      order: {
        select: {
          id: true,
          status: true,
          totalAmount: true,
          createdAt: true,
          address: true,
          orderItems: {
            select: {
              id: true,
              quantity: true,
              price: true,
              size: true,
              color: true,
              product: {
                select: {
                  name: true,
                  imageUrl: true,
                },
              },
            },
          },
        },
      },
    },
    orderBy: [
      { status: 'asc' },
      { createdAt: 'desc' },
    ],
  });

  return <RefundsClient initialRequests={requests} />;
}
