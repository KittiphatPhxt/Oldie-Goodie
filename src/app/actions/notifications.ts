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

export async function getUserNotifications() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, notifications: [], unreadCount: 0 };
    }

    const notifications = await prisma.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const unreadCount = await prisma.notification.count({
      where: { userId: session.user.id, isRead: false },
    });

    return { success: true, notifications, unreadCount };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถเรียกดูการแจ้งเตือนได้';
    return { success: false, error: message, notifications: [], unreadCount: 0 };
  }
}

export async function markAsRead(id: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' };

    await prisma.notification.updateMany({
      where: { id, userId: session.user.id },
      data: { isRead: true },
    });

    revalidatePath('/');
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถบันทึกสถานะการอ่านได้';
    return { success: false, error: message };
  }
}

export async function markAllAsRead() {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' };

    await prisma.notification.updateMany({
      where: { userId: session.user.id, isRead: false },
      data: { isRead: true },
    });

    revalidatePath('/');
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถบันทึกสถานะการอ่านทั้งหมดได้';
    return { success: false, error: message };
  }
}

// Admin action: Broadcast to all users
export async function sendBroadcastNotification(data: {
  title: string;
  message: string;
  link?: string;
  type?: string;
}) {
  try {
    await checkAdmin();
    if (!data.title || !data.message) {
      return { success: false, error: 'กรุณากรอกหัวข้อและข้อความให้ครบถ้วน' };
    }

    // Get all user IDs
    const users = await prisma.user.findMany({
      select: { id: true },
    });

    if (users.length === 0) {
      return { success: false, error: 'ไม่พบผู้ใช้ในระบบ' };
    }

    const notificationsData = users.map((u) => ({
      userId: u.id,
      title: data.title,
      message: data.message,
      link: data.link || '',
      type: data.type || 'announcement',
      isRead: false,
    }));

    await prisma.notification.createMany({
      data: notificationsData,
    });

    return { success: true, count: users.length };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถส่งประกาศได้';
    return { success: false, error: message };
  }
}

// Admin action: Send to specific user by ID or Email
export async function sendDirectNotification(data: {
  targetUserId: string;
  title: string;
  message: string;
  link?: string;
  type?: string;
}) {
  try {
    await checkAdmin();
    if (!data.targetUserId || !data.title || !data.message) {
      return { success: false, error: 'กรุณากรอกข้อมูลให้ครบถ้วน' };
    }

    // Check if target is email or id
    let userId = data.targetUserId.trim();
    if (userId.includes('@')) {
      const user = await prisma.user.findUnique({ where: { email: userId } });
      if (!user) {
        return { success: false, error: 'ไม่พบลูกค้าที่มีอีเมลนี้ในระบบ' };
      }
      userId = user.id;
    } else {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return { success: false, error: 'ไม่พบลูกค้าที่มี ID นี้ในระบบ' };
      }
    }

    const notification = await prisma.notification.create({
      data: {
        userId,
        title: data.title,
        message: data.message,
        link: data.link || '',
        type: data.type || 'system',
        isRead: false,
      },
    });

    return { success: true, notification };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถส่งการแจ้งเตือนได้';
    return { success: false, error: message };
  }
}

// Helper function for system trigger (e.g. order status changed)
export async function createSystemNotification(data: {
  userId: string;
  title: string;
  message: string;
  link?: string;
  type?: string;
}) {
  try {
    await prisma.notification.create({
      data: {
        userId: data.userId,
        title: data.title,
        message: data.message,
        link: data.link || '',
        type: data.type || 'order',
        isRead: false,
      },
    });
    return { success: true };
  } catch (error) {
    console.error('ไม่สามารถสร้างการแจ้งเตือนของระบบได้:', error);
    return { success: false };
  }
}
