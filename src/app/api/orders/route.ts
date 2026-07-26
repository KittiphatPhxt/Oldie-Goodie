import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/orders - ดึงประวัติรายการออเดอร์ทั้งหมด (รองรับกรองตาม userId หรือสถานะ)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (userId) where.userId = userId;
    if (status && status !== 'ALL') where.status = status;

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
        payment: true,
        address: true,
        user: {
          select: { name: true, email: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      count: orders.length,
      data: orders,
    }, { status: 200 });
  } catch (error: unknown) {
    console.error('API Error [GET /api/orders]:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch orders',
      details: message,
    }, { status: 500 });
  }
}

// POST /api/orders - สร้างคำสั่งซื้อผ่าน REST API (สำหรับ Mobile App หรือ 3rd Party)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, items, shippingAddress, paymentMethod, totalAmount, shippingCost } = body;

    if (!userId || !items || !items.length || !shippingAddress || !totalAmount) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: userId, items, shippingAddress, totalAmount',
      }, { status: 400 });
    }

    // สร้าง Order ในฐานข้อมูลผ่าน Prisma Transaction
    const order = await prisma.$transaction(async (tx) => {
      // 1. สร้างที่อยู่
      const address = await tx.address.create({
        data: {
          userId,
          recipientName: 'API User',
          phone: '0000000000',
          fullAddress: typeof shippingAddress === 'string' ? shippingAddress : JSON.stringify(shippingAddress),
          subDistrict: '-',
          district: '-',
          province: '-',
          postalCode: '00000',
        },
      });

      // 2. สร้างออเดอร์หลัก
      const newOrder = await tx.order.create({
        data: {
          userId,
          addressId: address.id,
          status: 'PENDING',
          totalAmount: parseFloat(totalAmount),
          shippingFee: shippingCost ? parseFloat(shippingCost) : 0,
          orderItems: {
            create: items.map((item: { productId: string; quantity?: string | number; price: string | number; size?: string; color?: string }) => ({
              productId: item.productId,
              quantity: parseInt(String(item.quantity || 1)) || 1,
              price: parseFloat(String(item.price)),
              size: item.size || null,
              color: item.color || null,
            })),
          },
          payment: {
            create: {
              provider: paymentMethod || 'PROMPTPAY',
              status: 'PENDING',
              amount: parseFloat(totalAmount),
            },
          },
        },
        include: {
          orderItems: true,
          payment: true,
          address: true,
        },
      });

      // 3. ตัดสต๊อกสินค้า
      for (const item of items) {
        if (item.productId && item.quantity) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { decrement: parseInt(item.quantity) },
              soldCount: { increment: parseInt(item.quantity) },
            },
          });
        }
      }

      return newOrder;
    });

    return NextResponse.json({
      success: true,
      message: 'Order created successfully via API',
      data: order,
    }, { status: 201 });
  } catch (error: unknown) {
    console.error('API Error [POST /api/orders]:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({
      success: false,
      error: 'Failed to create order',
      details: message,
    }, { status: 500 });
  }
}
