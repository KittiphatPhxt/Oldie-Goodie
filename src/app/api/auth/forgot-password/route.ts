import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import crypto from 'crypto';
import { sendPasswordResetEmail } from '@/lib/mail';
import { hashPasswordResetToken } from '@/lib/password-reset-token';
import { consumeRateLimit, getRequestIdentifier, releaseRateLimit } from '@/lib/rate-limit';

export async function POST(req: Request) {
  let emailRateLimitKey: string | null = null;
  let ipRateLimitKey: string | null = null;
  let createdResetTokenId: string | null = null;

  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!email) {
      return NextResponse.json(
        { error: 'กรุณาระบุอีเมลของท่าน' },
        { status: 400 },
      );
    }

    const emailHash = crypto.createHash('sha256').update(email).digest('hex');
    const requestIdentifier = getRequestIdentifier(req, 'forgot-password');
    ipRateLimitKey = `${requestIdentifier}:all`;
    emailRateLimitKey = `${requestIdentifier}:${emailHash}`;

    const ipRateLimit = consumeRateLimit(ipRateLimitKey, {
      limit: 12,
      windowMs: 15 * 60 * 1000,
    });
    if (!ipRateLimit.allowed) {
      return NextResponse.json(
        {
          error: 'มีการขอส่งอีเมลจากอุปกรณ์นี้หลายครั้งเกินกำหนด กรุณารอแล้วลองใหม่ภายหลัง',
          remainingAttempts: 0,
          retryAfterSeconds: ipRateLimit.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(ipRateLimit.retryAfterSeconds) },
        },
      );
    }

    const emailRateLimit = consumeRateLimit(emailRateLimitKey, {
      limit: 3,
      windowMs: 15 * 60 * 1000,
    });
    if (!emailRateLimit.allowed) {
      releaseRateLimit(ipRateLimitKey);
      return NextResponse.json(
        {
          error: 'ท่านขอส่งอีเมลครบ 3 ครั้งแล้ว กรุณารอ 15 นาทีแล้วจึงลองใหม่อีกครั้ง',
          remainingAttempts: 0,
          retryAfterSeconds: emailRateLimit.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(emailRateLimit.retryAfterSeconds) },
        },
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
          remainingAttempts: emailRateLimit.remaining,
        },
        { status: 200 },
      );
    }

    const requestWindowMs = 15 * 60 * 1000;
    const requestWindowStart = new Date(Date.now() - requestWindowMs);
    await prisma.passwordResetToken.deleteMany({
      where: {
        email,
        createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    });

    const recentRequests = await prisma.passwordResetToken.findMany({
      where: {
        email,
        createdAt: { gte: requestWindowStart },
      },
      orderBy: { createdAt: 'asc' },
      take: 3,
      select: { createdAt: true },
    });

    if (recentRequests.length >= 3) {
      releaseRateLimit(emailRateLimitKey);
      releaseRateLimit(ipRateLimitKey);
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((recentRequests[0].createdAt.getTime() + requestWindowMs - Date.now()) / 1000),
      );
      return NextResponse.json(
        {
          error: 'ท่านขอส่งอีเมลครบ 3 ครั้งแล้ว กรุณารอ 15 นาทีแล้วจึงลองใหม่อีกครั้ง',
          remainingAttempts: 0,
          retryAfterSeconds,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(retryAfterSeconds) },
        },
      );
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000);

    const resetToken = await prisma.passwordResetToken.create({
      data: {
        email,
        token: hashPasswordResetToken(token),
        expires,
      },
    });
    createdResetTokenId = resetToken.id;

    await sendPasswordResetEmail({ email, token });

    const remainingAttempts = Math.min(emailRateLimit.remaining, 2 - recentRequests.length);
    const retryAfterSeconds = remainingAttempts === 0
      ? Math.max(
          1,
          Math.ceil(((recentRequests[0]?.createdAt.getTime() || Date.now()) + requestWindowMs - Date.now()) / 1000),
        )
      : 30;

    return NextResponse.json(
      {
        message:
          'ระบบส่งลิงก์สำหรับตั้งรหัสผ่านใหม่เรียบร้อยแล้ว กรุณาตรวจสอบอีเมลของท่าน',
        remainingAttempts,
        retryAfterSeconds,
      },
      { status: 200 },
    );
  } catch (error) {
    if (createdResetTokenId) {
      await prisma.passwordResetToken.deleteMany({
        where: { id: createdResetTokenId },
      }).catch((cleanupError) => {
        console.error('ไม่สามารถล้างโทเค็นจากคำขอที่ส่งอีเมลไม่สำเร็จ:', cleanupError);
      });
    }
    if (emailRateLimitKey) releaseRateLimit(emailRateLimitKey);
    if (ipRateLimitKey) releaseRateLimit(ipRateLimitKey);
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
