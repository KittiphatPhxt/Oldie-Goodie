'use server';

import bcrypt from 'bcryptjs';
import { auth } from '@/auth';
import prisma from '@/lib/prisma';

export async function changePassword({
  currentPassword,
  newPassword,
}: {
  currentPassword?: string;
  newPassword?: string;
}) {
  try {
    const session = await auth();
    if (!session?.user?.id) return { error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' };
    if (!currentPassword || !newPassword) {
      return { error: 'กรุณาระบุรหัสผ่านปัจจุบันและรหัสผ่านใหม่' };
    }
    if (
      newPassword.length < 8
      || newPassword.length > 72
      || !/[A-Za-z]/.test(newPassword)
      || !/\d/.test(newPassword)
    ) {
      return { error: 'รหัสผ่านใหม่ต้องมี 8–72 ตัวอักษร และประกอบด้วยตัวอักษรกับตัวเลข' };
    }
    if (currentPassword === newPassword) {
      return { error: 'รหัสผ่านใหม่ต้องแตกต่างจากรหัสผ่านปัจจุบัน' };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, password: true },
    });
    if (!user?.password) return { error: 'ไม่พบข้อมูลบัญชีผู้ใช้งาน' };

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) return { error: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' };

    await prisma.user.update({
      where: { id: user.id },
      data: { password: await bcrypt.hash(newPassword, 12) },
    });

    return { success: true, message: 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว' };
  } catch (error: unknown) {
    console.error('เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน:', error);
    return { error: 'ไม่สามารถเปลี่ยนรหัสผ่านได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง' };
  }
}
