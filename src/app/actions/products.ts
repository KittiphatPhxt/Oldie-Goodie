'use server';

import prisma from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

export interface GetProductsParams {
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular' | 'discount';
  limit?: number;
}

// ดึงรายการสินค้าทั้งหมดพร้อมระบบค้นหา กรองหมวดหมู่ และช่วงราคา
export async function getProducts(params: GetProductsParams = {}) {
  try {
    const { search, categoryId, minPrice, maxPrice, sort = 'newest', limit } = params;

    const where: Prisma.ProductWhereInput = {
      stock: { gt: 0 }
    };

    // 1. ค้นหาชื่อหรือรายละเอียด
    if (search && search.trim() !== '') {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // 2. กรองตามหมวดหมู่
    if (categoryId && categoryId !== 'ALL') {
      where.categoryId = categoryId;
    }

    // 3. กรองตามช่วงราคา
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = Number(minPrice);
      if (maxPrice !== undefined) where.price.lte = Number(maxPrice);
    }

    // 4. การเรียงลำดับ (Sorting)
    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
    if (sort === 'price_asc') orderBy = { price: 'asc' };
    if (sort === 'price_desc') orderBy = { price: 'desc' };
    if (sort === 'popular') orderBy = { soldCount: 'desc' };
    if (sort === 'discount') orderBy = { originalPrice: 'desc' };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      take: limit,
      include: {
        category: true,
      },
    });

    return { success: true, count: products.length, products };
  } catch (error: unknown) {
    console.error('Error in getProducts:', error);
    return { success: false, error: 'ไม่สามารถเรียกดูสินค้าได้ในขณะนี้', products: [] };
  }
}

// ดึงรายละเอียดสินค้ารายชิ้นตาม ID
export async function getProductById(id: string) {
  try {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!product) {
      return { success: false, error: 'ไม่พบสินค้าที่ต้องการ', product: null };
    }

    return { success: true, product };
  } catch (error: unknown) {
    console.error('Error in getProductById:', error);
    return { success: false, error: 'ไม่สามารถเรียกดูรายละเอียดสินค้าได้ในขณะนี้', product: null };
  }
}
