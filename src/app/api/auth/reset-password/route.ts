import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import {
  getPasswordResetTokenCandidates,
  isPasswordResetTokenFormatValid,
} from '@/lib/password-reset-token';
import { consumeRateLimit, getRequestIdentifier } from '@/lib/rate-limit';

export async function POST(req: Request) {
  const rateLimit = consumeRateLimit(getRequestIdentifier(req, 'reset-password'), {
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'มีการเปลี่ยนรหัสผ่านหลายครั้งเกินกำหนด กรุณารอสักครู่แล้วลองใหม่' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } },
    );
  }

  try {
    const { token, password } = await req.json();

    if (!token || !password) {
      return NextResponse.json(
        {
          error:
            'ข้อมูลไม่ครบถ้วน กรุณาตรวจสอบลิงก์และระบุรหัสผ่านใหม่',
        },
        { status: 400 },
      );
    }

    if (
      typeof token !== 'string' ||
      !isPasswordResetTokenFormatValid(token)
    ) {
      return NextResponse.json(
        { error: 'ลิงก์สำหรับตั้งรหัสผ่านใหม่ไม่ถูกต้อง' },
        { status: 400 },
      );
    }

    if (
      typeof password !== 'string'
      || password.length < 8
      || password.length > 72
      || !/[A-Za-z]/.test(password)
      || !/\d/.test(password)
    ) {
      return NextResponse.json(
        { error: 'รหัสผ่านต้องมี 8–72 ตัวอักษร และประกอบด้วยตัวอักษรกับตัวเลข' },
        { status: 400 },
      );
    }

    const resetToken = await prisma.passwordResetToken.findFirst({
      where: {
        token: {
          in: getPasswordResetTokenCandidates(token),
        },
      },
    });

    if (!resetToken) {
      return NextResponse.json(
        {
          error:
            'ลิงก์สำหรับตั้งรหัสผ่านใหม่นี้ไม่ถูกต้องหรือถูกใช้งานแล้ว',
        },
        { status: 400 },
      );
    }

    if (new Date() > new Date(resetToken.expires)) {
      await prisma.passwordResetToken.delete({
        where: { id: resetToken.id },
      });

      return NextResponse.json(
        {
          error:
            'ลิงก์สำหรับตั้งรหัสผ่านใหม่นี้หมดอายุแล้ว กรุณาขอลิงก์ใหม่อีกครั้ง',
        },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: resetToken.email },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'ไม่พบบัญชีผู้ใช้งานที่เชื่อมโยงกับอีเมลนี้' },
        { status: 404 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const passwordChanged = await prisma.$transaction(async (transaction) => {
      const consumedToken = await transaction.passwordResetToken.deleteMany({
        where: {
          id: resetToken.id,
          expires: {
            gt: new Date(),
          },
        },
      });

      if (consumedToken.count !== 1) {
        return false;
      }

      await transaction.passwordResetToken.deleteMany({
        where: { email: resetToken.email },
      });

      await transaction.user.update({
        where: { id: user.id },
        data: { password: hashedPassword },
      });

      return true;
    });

    if (!passwordChanged) {
      return NextResponse.json(
        {
          error:
            'ลิงก์สำหรับตั้งรหัสผ่านใหม่นี้หมดอายุหรือถูกใช้งานแล้ว กรุณาขอลิงก์ใหม่อีกครั้ง',
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        message:
          'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว ท่านสามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้ทันที',
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน:', error);
    return NextResponse.json(
      {
        error:
          'ระบบไม่สามารถเปลี่ยนรหัสผ่านได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
      },
      { status: 500 },
    );
  }
}
