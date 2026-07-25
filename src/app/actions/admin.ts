'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

async function checkAdmin() {
  const session = await auth();
  const role = (session?.user as any)?.role;
  if (!session?.user || !['ADMIN', 'MANAGER', 'STAFF'].includes(role)) {
    throw new Error('Unauthorized');
  }
}

// PRODUCT ACTIONS
export async function createProduct(data: {
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  stock: number;
  sizeStocks?: string;
  colors?: string;
  material?: string;
  shipsFrom?: string;
  imageUrl?: string;
  categoryId: string;
  isAd?: boolean;
  discountBadge?: string;
}) {
  await checkAdmin();
  const product = await prisma.product.create({
    data: {
      name: data.name,
      description: data.description || null,
      price: Number(data.price),
      originalPrice: data.originalPrice ? Number(data.originalPrice) : null,
      stock: Number(data.stock),
      sizeStocks: data.sizeStocks || null,
      colors: data.colors || 'Black, White, Blue',
      material: data.material || '100% Cotton Premium',
      shipsFrom: data.shipsFrom || 'Bangkok, Thailand',
      imageUrl: data.imageUrl || null,
      categoryId: data.categoryId,
      isAd: data.isAd || false,
      discountBadge: data.discountBadge || null,
    },
  });
  revalidatePath('/admin/products');
  revalidatePath('/');
  return product;
}

export async function updateProduct(
  id: string,
  data: {
    name?: string;
    description?: string;
    price?: number;
    originalPrice?: number;
    stock?: number;
    sizeStocks?: string;
    colors?: string;
    material?: string;
    shipsFrom?: string;
    imageUrl?: string;
    categoryId?: string;
    isAd?: boolean;
    discountBadge?: string;
  }
) {
  await checkAdmin();
  const product = await prisma.product.update({
    where: { id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.price !== undefined && { price: Number(data.price) }),
      ...(data.originalPrice !== undefined && { originalPrice: data.originalPrice ? Number(data.originalPrice) : null }),
      ...(data.stock !== undefined && { stock: Number(data.stock) }),
      ...(data.sizeStocks !== undefined && { sizeStocks: data.sizeStocks }),
      ...(data.colors !== undefined && { colors: data.colors }),
      ...(data.material !== undefined && { material: data.material }),
      ...(data.shipsFrom !== undefined && { shipsFrom: data.shipsFrom }),
      ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
      ...(data.categoryId && { categoryId: data.categoryId }),
      ...(data.isAd !== undefined && { isAd: data.isAd }),
      ...(data.discountBadge !== undefined && { discountBadge: data.discountBadge }),
    },
  });
  revalidatePath('/admin/products');
  revalidatePath('/');
  return product;
}

export async function deleteProduct(id: string) {
  await checkAdmin();
  await prisma.product.delete({ where: { id } });
  revalidatePath('/admin/products');
  revalidatePath('/');
  return { success: true };
}

// CATEGORY ACTIONS
export async function createCategory(data: { name: string; slug?: string }) {
  await checkAdmin();
  const slug = data.slug || data.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  const category = await prisma.category.create({
    data: {
      name: data.name,
      slug,
    },
  });
  revalidatePath('/admin/categories');
  revalidatePath('/');
  return category;
}

export async function updateCategory(id: string, data: { name?: string; slug?: string }) {
  await checkAdmin();
  const category = await prisma.category.update({
    where: { id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.slug && { slug: data.slug }),
    },
  });
  revalidatePath('/admin/categories');
  revalidatePath('/');
  return category;
}

export async function deleteCategory(id: string) {
  await checkAdmin();
  // Check if any products use this category
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    throw new Error(`Cannot delete category with ${count} assigned products.`);
  }
  await prisma.category.delete({ where: { id } });
  revalidatePath('/admin/categories');
  revalidatePath('/');
  return { success: true };
}

// ORDER ACTIONS
export async function updateOrderStatus(orderId: string, status: string) {
  await checkAdmin();
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
  revalidatePath('/admin/orders');
  revalidatePath('/admin');
  revalidatePath('/admin/customers');
  revalidatePath('/profile/purchases');
  return order;
}

// USER & ROLE ACTIONS
export async function updateUserRole(userId: string, role: string) {
  await checkAdmin();
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { role },
  });
  revalidatePath('/admin/roles');
  revalidatePath('/admin/customers');
  revalidatePath('/admin');
  revalidatePath('/');
  return updatedUser;
}

