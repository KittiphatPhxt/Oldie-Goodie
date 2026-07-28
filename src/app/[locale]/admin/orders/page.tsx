import prisma from '@/lib/prisma';
import OrdersClient from '@/components/admin/OrdersClient';

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
      address: true,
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
      payment: {
        select: {
          id: true,
          provider: true,
          status: true,
          slipUrl: true,
          transactionId: true,
          aiVerificationStatus: true,
          aiVerificationMessage: true,
          aiVerificationData: true,
          aiVerifiedAt: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const safeOrders = orders.map((order) => ({
    ...order,
    payment: order.payment
      ? {
          ...order.payment,
          slipUrl: order.payment.slipUrl ? 'available' : null,
        }
      : null,
  }));

  return <OrdersClient initialOrders={safeOrders} />;
}
