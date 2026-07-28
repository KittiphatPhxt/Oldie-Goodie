'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

async function checkAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;
  if (!session?.user || !['ADMIN', 'MANAGER', 'STAFF'].includes(role || '')) {
    throw new Error('ท่านไม่มีสิทธิ์ดำเนินการ');
  }
}

export async function getBanners() {
  try {
    await checkAdmin();
    const banners = await prisma.popupBanner.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, banners };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถเรียกดูแบนเนอร์ได้';
    return { success: false, error: message };
  }
}

export async function getActiveBanner() {
  try {
    const banner = await prisma.popupBanner.findFirst({
      where: { isActive: true },
      orderBy: { updatedAt: 'desc' },
    });
    return { success: true, banner };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถเรียกดูแบนเนอร์ที่เปิดใช้งานได้';
    return { success: false, error: message };
  }
}

export async function createBanner(data: {
  title: string;
  description?: string;
  imageUrl?: string;
  linkUrl?: string;
  buttonText?: string;
  isActive?: boolean;
}) {
  try {
    await checkAdmin();

    const cleanTitle = data.title.trim();
    if (!cleanTitle) {
      return { success: false, error: 'กรุณาระบุหัวข้อประกาศ (Title required)' };
    }

    if (data.isActive) {
      await prisma.popupBanner.updateMany({
        where: { isActive: true },
        data: { isActive: false },
      });
    }

    const banner = await prisma.popupBanner.create({
      data: {
        title: cleanTitle,
        description: data.description?.trim() || null,
        imageUrl: data.imageUrl?.trim() || null,
        linkUrl: data.linkUrl?.trim() || null,
        buttonText: data.buttonText?.trim() || 'ช้อปเลย >',
        isActive: data.isActive ?? true,
      },
    });

    revalidatePath('/');
    revalidatePath('/admin/banners');
    return { success: true, banner };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถสร้างแบนเนอร์ได้';
    return { success: false, error: message };
  }
}

export async function updateBanner(
  id: string,
  data: {
    title?: string;
    description?: string;
    imageUrl?: string;
    linkUrl?: string;
    buttonText?: string;
    isActive?: boolean;
  }
) {
  try {
    await checkAdmin();

    if (data.isActive === true) {
      await prisma.popupBanner.updateMany({
        where: { id: { not: id }, isActive: true },
        data: { isActive: false },
      });
    }

    const banner = await prisma.popupBanner.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title.trim() }),
        ...(data.description !== undefined && { description: data.description.trim() || null }),
        ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl.trim() || null }),
        ...(data.linkUrl !== undefined && { linkUrl: data.linkUrl.trim() || null }),
        ...(data.buttonText !== undefined && { buttonText: data.buttonText.trim() || 'ช้อปเลย >' }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
    });

    revalidatePath('/');
    revalidatePath('/admin/banners');
    return { success: true, banner };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถแก้ไขแบนเนอร์ได้';
    return { success: false, error: message };
  }
}

export async function deleteBanner(id: string) {
  try {
    await checkAdmin();
    await prisma.popupBanner.delete({
      where: { id },
    });
    revalidatePath('/');
    revalidatePath('/admin/banners');
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถลบแบนเนอร์ได้';
    return { success: false, error: message };
  }
}

export async function toggleBannerActive(id: string, isActive: boolean) {
  try {
    await checkAdmin();
    if (isActive) {
      await prisma.popupBanner.updateMany({
        where: { id: { not: id }, isActive: true },
        data: { isActive: false },
      });
    }
    await prisma.popupBanner.update({
      where: { id },
      data: { isActive },
    });
    revalidatePath('/');
    revalidatePath('/admin/banners');
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถเปลี่ยนสถานะแบนเนอร์ได้';
    return { success: false, error: message };
  }
}
