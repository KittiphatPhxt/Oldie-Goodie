import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import { consumeRateLimit, getRequestIdentifier } from '@/lib/rate-limit';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/;

export async function POST(request: Request) {
  const rateLimit = consumeRateLimit(getRequestIdentifier(request, 'register'), {
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { message: 'มีการสมัครสมาชิกหลายครั้งเกินกำหนด กรุณารอสักครู่แล้วลองใหม่' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } },
    );
  }

  try {
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (name.length < 2 || name.length > 100 || !EMAIL_PATTERN.test(email)) {
      return NextResponse.json(
        { message: 'กรุณาระบุชื่อและอีเมลให้ถูกต้อง' },
        { status: 400 },
      );
    }
    if (!PASSWORD_PATTERN.test(password)) {
      return NextResponse.json(
        { message: 'รหัสผ่านต้องมี 8–72 ตัวอักษร และประกอบด้วยตัวอักษรกับตัวเลข' },
        { status: 400 },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existingUser) {
      return NextResponse.json(
        { message: 'อีเมลนี้ได้รับการลงทะเบียนแล้ว กรุณาเข้าสู่ระบบหรือใช้อีเมลอื่น' },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const uniqueSuffix = crypto.randomBytes(5).toString('hex').toUpperCase();
    const username = `Oldie_user${uniqueSuffix}`;
    const welcomeCouponCode = `WELCOME50-${uniqueSuffix}`;
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const user = await prisma.$transaction(async (transaction) => {
      const createdUser = await transaction.user.create({
        data: {
          name,
          email,
          username,
          password: hashedPassword,
          role: 'CUSTOMER',
        },
        select: { id: true },
      });

      await transaction.coupon.create({
        data: {
          code: welcomeCouponCode,
          description: 'คูปองต้อนรับสมาชิกใหม่ รับส่วนลด 50 บาทสำหรับคำสั่งซื้อแรก',
          discountType: 'FIXED',
          discountValue: 50,
          maxUses: 1,
          perUserLimit: 1,
          newMembersOnly: true,
          assignedUserId: createdUser.id,
          expiresAt,
        },
      });

      await transaction.notification.create({
        data: {
          userId: createdUser.id,
          type: 'promotion',
          title: 'คูปองต้อนรับสมาชิกใหม่',
          message: `ท่านได้รับส่วนลด 50 บาท รหัส ${welcomeCouponCode} สำหรับคำสั่งซื้อแรก ใช้ได้ภายใน 30 วัน`,
          link: '/cart',
        },
      });

      return createdUser;
    });

    return NextResponse.json(
      {
        message: 'สมัครสมาชิกเรียบร้อยแล้ว และมอบคูปองต้อนรับให้บัญชีของท่านแล้ว',
        userId: user.id,
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    console.error('เกิดข้อผิดพลาดในการสมัครสมาชิก:', error);
    return NextResponse.json(
      { message: 'ระบบไม่สามารถดำเนินการได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง' },
      { status: 500 },
    );
  }
}
