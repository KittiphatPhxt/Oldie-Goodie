"use server"

import bcrypt from "bcryptjs"
import prisma from "@/lib/prisma"

export async function registerUser(formData: FormData) {
  const firstName = formData.get("firstName") as string
  const lastName = formData.get("lastName") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  
  if (!email || !password || !firstName) {
    return { error: "Missing required fields." }
  }

  const existingUser = await prisma.user.findUnique({
    where: { email }
  })

  if (existingUser) {
    return { error: "Email is already registered." }
  }

  const hashedPassword = await bcrypt.hash(password, 10)
  const name = [firstName, lastName].filter(Boolean).join(" ")

  await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name
    }
  })

  return { success: true }
}

export async function updateProfile(userId: string, formData: FormData) {
  const firstName = formData.get("firstName") as string
  const lastName = formData.get("lastName") as string
  const phone = formData.get("phone") as string

  const name = [firstName, lastName].filter(Boolean).join(" ")

  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name ? { name } : {}),
        ...(phone ? { phone } : {})
      }
    })
    return { success: true }
  } catch (error) {
    return { error: "Failed to update profile." }
  }
}

export async function forgotPassword(email: string) {
  if (!email) return { error: "กรุณาระบุอีเมลของคุณ" };

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return { error: "ไม่พบบัญชีผู้ใช้ที่ใช้อีเมลนี้ในระบบ" };
    }

    // สำหรับ Demo mode: จำลองการส่งอีเมลรีเซ็ตโดยคืนค่าลิงก์ไปยังหน้ารีเซ็ตทันที
    return { 
      success: true, 
      message: "ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลของคุณเรียบร้อยแล้ว",
      resetLink: `/reset-password?email=${encodeURIComponent(email)}`
    };
  } catch (error) {
    console.error("Forgot password error:", error);
    return { error: "เกิดข้อผิดพลาดในการตรวจสอบบัญชี" };
  }
}

export async function resetPassword({ email, newPassword }: { email: string; newPassword?: string }) {
  if (!email || !newPassword) {
    return { error: "ข้อมูลไม่ครบถ้วน กรุณาระบุรหัสผ่านใหม่" };
  }

  if (newPassword.length < 6) {
    return { error: "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร" };
  }

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword },
    });

    return { success: true, message: "เปลี่ยนรหัสผ่านใหม่เรียบร้อยแล้ว!" };
  } catch (error) {
    console.error("Reset password error:", error);
    return { error: "ไม่สามารถอัปเดตรหัสผ่านได้ กรุณาลองใหม่อีกครั้ง" };
  }
}

export async function changePassword({ currentPassword, newPassword }: { currentPassword?: string; newPassword?: string }) {
  try {
    const { auth } = await import("@/auth");
    const session = await auth();

    if (!session?.user?.email) {
      return { error: "กรุณาเข้าสู่ระบบก่อนทำรายการ" };
    }

    if (!currentPassword || !newPassword) {
      return { error: "กรุณาระบุรหัสผ่านเดิมและรหัสผ่านใหม่" };
    }

    if (newPassword.length < 6) {
      return { error: "รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร" };
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user || !user.password) {
      return { error: "ไม่พบข้อมูลผู้ใช้ในระบบ" };
    }

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      return { error: "รหัสผ่านปัจจุบันไม่ถูกต้อง" };
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    return { success: true, message: "เปลี่ยนรหัสผ่านเรียบร้อยแล้ว!" };
  } catch (error) {
    console.error("Change password error:", error);
    return { error: "เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน" };
  }
}
