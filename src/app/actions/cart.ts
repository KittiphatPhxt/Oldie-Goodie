'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function addToCart(productId: string, quantity: number = 1, size?: string, color?: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนเพิ่มสินค้าลงตะกร้า', requireLogin: true };
    }

    const userId = session.user.id;

    // Check if the exact item (same product, size, color) is already in the cart
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        userId,
        productId,
        size: size || null,
        color: color || null,
      },
    });

    if (existingItem) {
      // If it exists, just update the quantity
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    } else {
      // If not, create a new cart item
      await prisma.cartItem.create({
        data: {
          userId,
          productId,
          quantity,
          size,
          color,
        },
      });
    }

    // Revalidate paths to update the cart counter in Navbar and Cart page
    revalidatePath('/', 'layout');
    
    return { success: true };
  } catch (error: unknown) {
    console.error('Error adding to cart:', error);
    return { success: false, error: 'ไม่สามารถเพิ่มสินค้าลงตะกร้าได้ในขณะนี้' };
  }
}

export async function updateCartItemQuantity(cartItemId: string, quantity: number) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนแก้ไขตะกร้าสินค้า' };
    }

    // Ensure quantity is valid
    if (quantity < 1) {
      return removeCartItem(cartItemId);
    }

    // Verify ownership and update
    await prisma.cartItem.updateMany({
      where: {
        id: cartItemId,
        userId: session.user.id, // Security: only update if it belongs to the user
      },
      data: { quantity },
    });

    revalidatePath('/', 'layout');
    return { success: true };
  } catch (error: unknown) {
    console.error('Error updating cart quantity:', error);
    return { success: false, error: 'ไม่สามารถปรับจำนวนสินค้าได้ในขณะนี้' };
  }
}

export async function removeCartItem(cartItemId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนแก้ไขตะกร้าสินค้า' };
    }

    // Verify ownership and delete
    await prisma.cartItem.deleteMany({
      where: {
        id: cartItemId,
        userId: session.user.id, // Security: only delete if it belongs to the user
      },
    });

    revalidatePath('/', 'layout');
    return { success: true };
  } catch (error: unknown) {
    console.error('Error removing cart item:', error);
    return { success: false, error: 'ไม่สามารถนำสินค้าออกจากตะกร้าได้ในขณะนี้' };
  }
}
