'use server';

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateProfile(data: { name: string, username: string, phone: string, image: string }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "กรุณาเข้าสู่ระบบก่อนดำเนินการ" };
    }

    const name = data.name.trim();
    const username = data.username.trim();
    if (name.length < 2 || name.length > 100) {
      return { success: false, error: "กรุณาระบุชื่อและนามสกุลให้ถูกต้อง" };
    }
    if (!/^[A-Za-z0-9_]{3,30}$/.test(username)) {
      return { success: false, error: "ชื่อผู้ใช้งานต้องมี 3–30 ตัว และใช้ตัวอักษรภาษาอังกฤษ ตัวเลข หรือขีดล่างเท่านั้น" };
    }
    
    // Update the database
    await prisma.user.update({
      where: { id: session.user.id },
      data: { 
        name,
        username,
        phone: data.phone.trim() || null,
        image: data.image || null 
      }
    });
    
    // Revalidate paths to force server components to re-render
    revalidatePath('/', 'layout');
    
    return { success: true };
  } catch (error: unknown) {
    console.error("Error updating profile:", error);
    const code = typeof error === 'object' && error && 'code' in error
      ? String(error.code)
      : '';
    return {
      success: false,
      error: code === 'P2002'
        ? "ชื่อผู้ใช้งานนี้มีผู้ใช้งานแล้ว กรุณาเลือกชื่ออื่น"
        : "ไม่สามารถบันทึกข้อมูลส่วนตัวได้ในขณะนี้",
    };
  }
}
