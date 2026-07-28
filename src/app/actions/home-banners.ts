'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

type HomeBannerInput = {
  title?: string;
  subtitle?: string;
  imageUrl: string;
  linkUrl?: string;
  displayOrder: number;
  isActive: boolean;
};

async function checkAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;
  if (!session?.user || !['ADMIN', 'MANAGER', 'STAFF'].includes(role || '')) {
    throw new Error('ไม่มีสิทธิ์จัดการแบนเนอร์หน้าแรก');
  }
}

function normalizeInput(data: HomeBannerInput, fallbackTitle?: string) {
  const imageUrl = data.imageUrl.trim();
  if (!imageUrl) throw new Error('กรุณาเลือกรูปภาพแบนเนอร์');

  return {
    // ชื่อใช้สำหรับจัดการในหลังบ้านเท่านั้น ไม่ต้องให้แอดมินกรอกเมื่อแบนเนอร์มีข้อความในภาพอยู่แล้ว
    title: data.title?.trim() || fallbackTitle || `แบนเนอร์หน้าแรก ${new Date().toLocaleString('th-TH')}`,
    subtitle: data.subtitle?.trim() || null,
    imageUrl,
    linkUrl: data.linkUrl?.trim() || null,
    displayOrder: Number.isFinite(data.displayOrder) ? Math.max(0, Math.trunc(data.displayOrder)) : 0,
    isActive: data.isActive,
  };
}

function revalidateBanners() {
  revalidatePath('/');
  revalidatePath('/th');
  revalidatePath('/admin/home-banners');
}

export async function createHomeBanner(data: HomeBannerInput) {
  try {
    await checkAdmin();
    const banner = await prisma.homeBanner.create({ data: normalizeInput(data) });
    revalidateBanners();
    return { success: true as const, banner };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'ไม่สามารถสร้างแบนเนอร์หน้าแรกได้' };
  }
}

export async function updateHomeBanner(id: string, data: HomeBannerInput) {
  try {
    await checkAdmin();
    const currentBanner = await prisma.homeBanner.findUnique({ where: { id }, select: { title: true } });
    if (!currentBanner) return { success: false as const, error: 'ไม่พบแบนเนอร์ที่ต้องการแก้ไข' };
    const banner = await prisma.homeBanner.update({ where: { id }, data: normalizeInput(data, currentBanner.title) });
    revalidateBanners();
    return { success: true as const, banner };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'ไม่สามารถบันทึกแบนเนอร์หน้าแรกได้' };
  }
}

export async function deleteHomeBanner(id: string) {
  try {
    await checkAdmin();
    await prisma.homeBanner.delete({ where: { id } });
    revalidateBanners();
    return { success: true as const };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'ไม่สามารถลบแบนเนอร์หน้าแรกได้' };
  }
}

export async function toggleHomeBanner(id: string, isActive: boolean) {
  try {
    await checkAdmin();
    const banner = await prisma.homeBanner.update({ where: { id }, data: { isActive } });
    revalidateBanners();
    return { success: true as const, banner };
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : 'ไม่สามารถเปลี่ยนสถานะแบนเนอร์หน้าแรกได้' };
  }
}
