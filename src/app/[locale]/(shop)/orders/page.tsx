import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { getUserOrders } from '@/app/actions/orders';
import OrdersClient from './OrdersClient';

export default async function OrdersPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/sign-in');
  }

  const res = await getUserOrders();
  const orders = res.success && res.orders ? res.orders : [];

  return <OrdersClient initialOrders={orders as any} />;
}
