import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/products - ดึงข้อมูลสินค้าทั้งหมด (รองรับ Search, Filter, Sort, Min/Max Price)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const sort = searchParams.get('sort') || 'newest';

    const where: any = {
      stock: { gt: 0 }
    };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (category && category !== 'ALL') {
      where.categoryId = category;
    }
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sort === 'price_asc') orderBy = { price: 'asc' };
    if (sort === 'price_desc') orderBy = { price: 'desc' };
    if (sort === 'popular') orderBy = { soldCount: 'desc' };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      include: {
        category: true,
      },
    });

    return NextResponse.json({
      success: true,
      count: products.length,
      data: products,
    }, { status: 200 });
  } catch (error: any) {
    console.error('API Error [GET /api/products]:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch products',
      details: error.message,
    }, { status: 500 });
  }
}

// POST /api/products - สร้างสินค้าใหม่ (สำหรับ Admin หรือ External API)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      description,
      price,
      originalPrice,
      stock,
      sizeStocks,
      colors,
      material,
      shipsFrom,
      imageUrl,
      categoryId,
      isAd,
      discountBadge,
    } = body;

    if (!name || !price || !categoryId) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: name, price, categoryId',
      }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name,
        description: description || null,
        price: parseFloat(price),
        originalPrice: originalPrice ? parseFloat(originalPrice) : null,
        stock: parseInt(stock) || 0,
        sizeStocks: sizeStocks || null,
        colors: colors || 'Black, White, Blue',
        material: material || '100% Cotton Premium',
        shipsFrom: shipsFrom || 'Bangkok, Thailand',
        imageUrl: imageUrl || null,
        categoryId,
        isAd: isAd || false,
        discountBadge: discountBadge || null,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Product created successfully',
      data: product,
    }, { status: 201 });
  } catch (error: any) {
    console.error('API Error [POST /api/products]:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to create product',
      details: error.message,
    }, { status: 500 });
  }
}
