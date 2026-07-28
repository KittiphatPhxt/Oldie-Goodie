import { NextResponse } from 'next/server';
import { sendContactMessage } from '@/lib/mail';
import { consumeRateLimit, getRequestIdentifier } from '@/lib/rate-limit';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const rateLimit = consumeRateLimit(getRequestIdentifier(request, 'contact'), {
    limit: 5,
    windowMs: 60 * 60 * 1000,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'มีการส่งข้อความหลายครั้งเกินกำหนด กรุณารอสักครู่แล้วลองใหม่' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } },
    );
  }

  try {
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (
      name.length < 2
      || name.length > 100
      || !EMAIL_PATTERN.test(email)
      || subject.length < 2
      || subject.length > 120
      || message.length < 10
      || message.length > 3000
    ) {
      return NextResponse.json(
        { error: 'กรุณากรอกข้อมูลติดต่อให้ครบถ้วนและถูกต้อง' },
        { status: 400 },
      );
    }

    await sendContactMessage({ name, email, subject, message });
    return NextResponse.json({ message: 'ส่งข้อความเรียบร้อยแล้ว' });
  } catch (error: unknown) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: 'ไม่สามารถส่งข้อความได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง' },
      { status: 500 },
    );
  }
}

