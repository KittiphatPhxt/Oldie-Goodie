import prisma from '@/lib/prisma';
import CustomersClient from '@/components/admin/CustomersClient';

export default async function AdminCustomersPage() {
  const customers = await prisma.user.findMany({
    include: {
      addresses: true,
      orders: {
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
        },
        orderBy: { createdAt: 'desc' },
      },
      _count: {
        select: {
          orders: true,
          reviews: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return <CustomersClient initialCustomers={customers as any} />;
}
