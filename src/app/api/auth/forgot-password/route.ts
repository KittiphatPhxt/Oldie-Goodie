import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import crypto from 'crypto';
import { sendPasswordResetEmail } from '@/lib/mail';
import { hashPasswordResetToken } from '@/lib/password-reset-token';
import { consumeRateLimit, getRequestIdentifier } from '@/lib/rate-limit';

export async function POST(req: Request) {
  const rateLimit = consumeRateLimit(getRequestIdentifier(req, 'forgot-password'), {
    limit: 3,
    windowMs: 15 * 60 * 1000,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'มีการขอลิงก์หลายครั้งเกินกำหนด กรุณารอสักครู่แล้วลองใหม่' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } },
    );
  }

  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!email) {
      return NextResponse.json(
        { error: 'กรุณาระบุอีเมลของท่าน' },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // ใช้ข้อความตอบกลับเดียวกันเพื่อป้องกันการตรวจสอบว่าอีเมลใดมีบัญชีอยู่ในระบบ
    if (!user) {
      return NextResponse.json(
        {
          message:
            'หากอีเมลนี้มีบัญชีอยู่ในระบบ ระบบจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปให้',
        },
        { status: 200 },
      );
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.passwordResetToken.deleteMany({
      where: { email },
    });

    await prisma.passwordResetToken.create({
      data: {
        email,
        token: hashPasswordResetToken(token),
        expires,
      },
    });

    await sendPasswordResetEmail({ email, token });

    return NextResponse.json(
      {
        message:
          'ระบบส่งลิงก์สำหรับตั้งรหัสผ่านใหม่เรียบร้อยแล้ว กรุณาตรวจสอบอีเมลของท่าน',
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('เกิดข้อผิดพลาดในการส่งลิงก์ตั้งรหัสผ่านใหม่:', error);
    return NextResponse.json(
      {
        error:
          'ระบบไม่สามารถส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
      },
      { status: 500 },
    );
  }
}
