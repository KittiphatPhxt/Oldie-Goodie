import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { getAuthenticatedUser, hasAdminAccess } from '@/lib/authorization';

const MAX_PAGE_SIZE = 48;

function parseNonNegativeNumber(value: unknown) {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim();
    const category = searchParams.get('category');
    const minPrice = parseNonNegativeNumber(searchParams.get('minPrice'));
    const maxPrice = parseNonNegativeNumber(searchParams.get('maxPrice'));
    const sort = searchParams.get('sort') || 'newest';
    const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);
    const pageSize = Math.min(
      MAX_PAGE_SIZE,
      Math.max(1, Number.parseInt(searchParams.get('pageSize') || '24', 10) || 24),
    );

    if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
      return NextResponse.json(
        { success: false, error: 'ช่วงราคาที่ระบุไม่ถูกต้อง' },
        { status: 400 },
      );
    }

    const where: Prisma.ProductWhereInput = { stock: { gt: 0 } };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (category && category !== 'ALL') where.categoryId = category;
    if (minPrice !== null || maxPrice !== null) {
      where.price = {
        ...(minPrice !== null ? { gte: minPrice } : {}),
        ...(maxPrice !== null ? { lte: maxPrice } : {}),
      };
    }

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      sort === 'price_asc'
        ? { price: 'asc' }
        : sort === 'price_desc'
          ? { price: 'desc' }
          : sort === 'popular'
            ? { soldCount: 'desc' }
            : { createdAt: 'desc' };

    const [products, count] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { category: true },
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      count,
      page,
      pageSize,
      data: products,
    });
  } catch (error: unknown) {
    console.error('API Error [GET /api/products]:', error);
    return NextResponse.json(
      { success: false, error: 'ไม่สามารถเรียกดูสินค้าได้ในขณะนี้' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    return NextResponse.json(
      { success: false, error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' },
      { status: 401 },
    );
  }
  if (!hasAdminAccess(currentUser.role)) {
    return NextResponse.json(
      { success: false, error: 'ท่านไม่มีสิทธิ์เพิ่มสินค้า' },
      { status: 403 },
    );
  }

  try {
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const price = parseNonNegativeNumber(body.price);
    const originalPrice = body.originalPrice === null || body.originalPrice === ''
      ? null
      : parseNonNegativeNumber(body.originalPrice);
    const stock = parseNonNegativeNumber(body.stock) ?? 0;
    const categoryId = typeof body.categoryId === 'string' ? body.categoryId : '';

    if (!name || price === null || !categoryId || !Number.isInteger(stock)) {
      return NextResponse.json(
        { success: false, error: 'กรุณาระบุชื่อ ราคา หมวดหมู่ และจำนวนสินค้าให้ถูกต้อง' },
        { status: 400 },
      );
    }

    const product = await prisma.product.create({
      data: {
        name,
        description: typeof body.description === 'string' ? body.description.trim() || null : null,
        price,
        originalPrice,
        stock,
        sizeStocks: typeof body.sizeStocks === 'string' ? body.sizeStocks : null,
        colors: typeof body.colors === 'string' ? body.colors.trim() || null : null,
        material: typeof body.material === 'string' ? body.material.trim() || null : null,
        shipsFrom: typeof body.shipsFrom === 'string' ? body.shipsFrom.trim() || null : null,
        imageUrl: typeof body.imageUrl === 'string' ? body.imageUrl.trim() || null : null,
        categoryId,
        isAd: body.isAd === true,
        discountBadge: typeof body.discountBadge === 'string' ? body.discountBadge : null,
      },
    });

    return NextResponse.json(
      { success: true, message: 'เพิ่มสินค้าเรียบร้อยแล้ว', data: product },
      { status: 201 },
    );
  } catch (error: unknown) {
    console.error('API Error [POST /api/products]:', error);
    return NextResponse.json(
      { success: false, error: 'ไม่สามารถเพิ่มสินค้าได้ในขณะนี้' },
      { status: 500 },
    );
  }
}
