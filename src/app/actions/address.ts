'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getUserAddresses() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนดูที่อยู่', addresses: [] };
    }

    const addresses = await prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: [
        { isDefault: 'desc' },
        { id: 'desc' }
      ]
    });

    return { success: true, addresses };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'ไม่สามารถเรียกดูที่อยู่ได้';
    return { success: false, error: msg, addresses: [] };
  }
}

export async function addAddress(data: {
  recipientName: string;
  phone: string;
  fullAddress: string;
  subDistrict: string;
  district: string;
  province: string;
  postalCode: string;
  isDefault?: boolean;
}) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนเพิ่มที่อยู่' };
    }
    const userId = session.user.id;

    // Check if user already has addresses
    const existingCount = await prisma.address.count({ where: { userId } });
    
    // If it's the first address, or isDefault is true
    const shouldBeDefault = existingCount === 0 || data.isDefault;

    const result = await prisma.$transaction(async (tx) => {
      if (shouldBeDefault && existingCount > 0) {
        await tx.address.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false }
        });
      }

      return await tx.address.create({
        data: {
          userId,
          recipientName: data.recipientName,
          phone: data.phone,
          fullAddress: data.fullAddress,
          subDistrict: data.subDistrict,
          district: data.district,
          province: data.province,
          postalCode: data.postalCode,
          isDefault: shouldBeDefault
        }
      });
    });

    revalidatePath('/profile');
    revalidatePath('/checkout');
    
    return { success: true, address: result };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'ไม่สามารถเพิ่มที่อยู่ได้';
    return { success: false, error: msg };
  }
}

export async function updateAddress(id: string, data: {
  recipientName: string;
  phone: string;
  fullAddress: string;
  subDistrict: string;
  district: string;
  province: string;
  postalCode: string;
  isDefault?: boolean;
}) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนแก้ไขที่อยู่' };
    }
    const userId = session.user.id;

    // Verify ownership
    const existing = await prisma.address.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) {
      return { success: false, error: 'Address not found or unauthorized' };
    }

    await prisma.$transaction(async (tx) => {
      if (data.isDefault && !existing.isDefault) {
        await tx.address.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false }
        });
      }

      await tx.address.update({
        where: { id },
        data: {
          recipientName: data.recipientName,
          phone: data.phone,
          fullAddress: data.fullAddress,
          subDistrict: data.subDistrict,
          district: data.district,
          province: data.province,
          postalCode: data.postalCode,
          isDefault: data.isDefault !== undefined ? data.isDefault : existing.isDefault
        }
      });
    });

    revalidatePath('/profile');
    revalidatePath('/checkout');
    
    return { success: true };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'ไม่สามารถแก้ไขที่อยู่ได้';
    return { success: false, error: msg };
  }
}

export async function deleteAddress(id: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนลบที่อยู่' };
    }
    const userId = session.user.id;

    const existing = await prisma.address.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) {
      return { success: false, error: 'Address not found or unauthorized' };
    }

    await prisma.address.delete({ where: { id } });

    // If we deleted the default address, make the newest remaining one default
    if (existing.isDefault) {
      const newestAddress = await prisma.address.findFirst({
        where: { userId },
        orderBy: { id: 'desc' }
      });
      if (newestAddress) {
        await prisma.address.update({
          where: { id: newestAddress.id },
          data: { isDefault: true }
        });
      }
    }

    revalidatePath('/profile');
    revalidatePath('/checkout');
    
    return { success: true };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'ไม่สามารถลบที่อยู่ได้';
    return { success: false, error: msg };
  }
}

export async function setDefaultAddress(id: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนกำหนดที่อยู่หลัก' };
    }
    const userId = session.user.id;

    const existing = await prisma.address.findUnique({ where: { id } });
    if (!existing || existing.userId !== userId) {
      return { success: false, error: 'Address not found or unauthorized' };
    }

    await prisma.$transaction(async (tx) => {
      await tx.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false }
      });
      await tx.address.update({
        where: { id },
        data: { isDefault: true }
      });
    });

    revalidatePath('/profile');
    revalidatePath('/checkout');
    
    return { success: true };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'ไม่สามารถกำหนดที่อยู่หลักได้';
    return { success: false, error: msg };
  }
}
