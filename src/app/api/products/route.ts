import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/products - ดึงข้อมูลสินค้าทั้งหมด (รองรับ Search, Filter, Sort)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    const sort = searchParams.get('sort') || 'newest';

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (category && category !== 'ALL') {
      where.category = { slug: category };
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
    const { name, slug, description, price, salePrice, stock, categoryId, images } = body;

    if (!name || !price || !categoryId) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: name, price, categoryId',
      }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: description || '',
        price: parseFloat(price),
        salePrice: salePrice ? parseFloat(salePrice) : null,
        stock: parseInt(stock) || 0,
        categoryId,
        images: images || [],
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
