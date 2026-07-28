import { GetObjectCommand } from '@aws-sdk/client-s3';
import prisma from '@/lib/prisma';
import { s3Client } from '@/lib/s3';
import { getAuthenticatedUser, hasAdminAccess } from '@/lib/authorization';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  context: { params: Promise<{ paymentId: string }> },
) {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    return Response.json({ error: 'กรุณาเข้าสู่ระบบก่อนดูหลักฐานการชำระเงิน' }, { status: 401 });
  }

  const { paymentId } = await context.params;
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    select: {
      slipUrl: true,
      order: { select: { userId: true } },
    },
  });
  if (!payment?.slipUrl) {
    return Response.json({ error: 'ไม่พบหลักฐานการชำระเงิน' }, { status: 404 });
  }
  if (payment.order.userId !== currentUser.id && !hasAdminAccess(currentUser.role)) {
    return Response.json({ error: 'ท่านไม่มีสิทธิ์ดูหลักฐานการชำระเงินนี้' }, { status: 403 });
  }

  const reference = new URL(payment.slipUrl);
  if (reference.protocol === 's3:') {
    const bucket = process.env.AWS_S3_BUCKET_NAME;
    const key = decodeURIComponent(reference.pathname.replace(/^\/+/, ''));
    if (
      !bucket
      || reference.hostname !== bucket
      || !key.startsWith('private/payment-slips/')
    ) {
      return Response.json({ error: 'ข้อมูลอ้างอิงหลักฐานการชำระเงินไม่ถูกต้อง' }, { status: 400 });
    }

    const object = await s3Client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    if (!object.Body) {
      return Response.json({ error: 'ไม่พบไฟล์หลักฐานการชำระเงิน' }, { status: 404 });
    }

    const bytes = Uint8Array.from(await object.Body.transformToByteArray());
    return new Response(bytes.buffer, {
      headers: {
        'Content-Type': object.ContentType || 'application/octet-stream',
        'Cache-Control': 'no-store, private',
        'Content-Disposition': 'inline',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  // รองรับข้อมูลเดิมที่บันทึกเป็น URL สาธารณะ โดยส่งผ่านเซิร์ฟเวอร์และไม่เปิดเผย URL ให้ผู้ใช้
  const legacyResponse = await fetch(payment.slipUrl, { cache: 'no-store' });
  if (!legacyResponse.ok) {
    return Response.json({ error: 'ไม่สามารถอ่านหลักฐานการชำระเงินได้' }, { status: 502 });
  }

  return new Response(await legacyResponse.arrayBuffer(), {
    headers: {
      'Content-Type': legacyResponse.headers.get('content-type') || 'application/octet-stream',
      'Cache-Control': 'no-store, private',
      'Content-Disposition': 'inline',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
