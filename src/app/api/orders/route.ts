import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { getAuthenticatedUser, hasAdminAccess } from '@/lib/authorization';

const PAGE_SIZE = 25;
const ALLOWED_STATUSES = new Set([
  'PENDING',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
]);

export async function GET(request: NextRequest) {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    return NextResponse.json(
      { success: false, error: 'กรุณาเข้าสู่ระบบก่อนดูรายการคำสั่งซื้อ' },
      { status: 401 },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const requestedUserId = searchParams.get('userId');
    const requestedStatus = searchParams.get('status');
    const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);
    const isAdmin = hasAdminAccess(currentUser.role);

    if (requestedUserId && requestedUserId !== currentUser.id && !isAdmin) {
      return NextResponse.json(
        { success: false, error: 'ท่านไม่มีสิทธิ์ดูรายการคำสั่งซื้อนี้' },
        { status: 403 },
      );
    }

    const where: Prisma.OrderWhereInput = {
      userId: isAdmin ? requestedUserId || undefined : currentUser.id,
    };
    if (requestedStatus && requestedStatus !== 'ALL') {
      if (!ALLOWED_STATUSES.has(requestedStatus)) {
        return NextResponse.json(
          { success: false, error: 'สถานะคำสั่งซื้อไม่ถูกต้อง' },
          { status: 400 },
        );
      }
      where.status = requestedStatus;
    }

    const [orders, count] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        include: {
          orderItems: {
            include: {
              product: {
                select: { id: true, name: true, imageUrl: true },
              },
            },
          },
          payment: {
            select: {
              id: true,
              amount: true,
              provider: true,
              status: true,
              transactionId: true,
              aiVerificationStatus: true,
              aiVerificationMessage: true,
              createdAt: true,
            },
          },
          address: true,
          ...(isAdmin
            ? { user: { select: { id: true, name: true, email: true } } }
            : {}),
        },
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      count,
      page,
      pageSize: PAGE_SIZE,
      data: orders,
    });
  } catch (error: unknown) {
    console.error('API Error [GET /api/orders]:', error);
    return NextResponse.json(
      { success: false, error: 'ไม่สามารถเรียกดูรายการคำสั่งซื้อได้ในขณะนี้' },
      { status: 500 },
    );
  }
}
export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error: 'กรุณาสร้างคำสั่งซื้อผ่านหน้าชำระเงินเพื่อให้ระบบตรวจสอบการชำระเงินก่อน',
    },
    { status: 405, headers: { Allow: 'GET' } },
  );
}
