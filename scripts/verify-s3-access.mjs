import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const region = process.env.AWS_REGION || 'ap-southeast-1';

async function anonymousStatus(reference) {
  if (!reference || reference.startsWith('/')) return null;
  const parsed = new URL(reference);
  const url = parsed.protocol === 's3:'
    ? `https://${parsed.hostname}.s3.${region}.amazonaws.com${parsed.pathname}`
    : reference;
  const response = await fetch(url, { redirect: 'manual', cache: 'no-store' });
  return response.status;
}

try {
  const [privateRecord, publicRecord] = await Promise.all([
    prisma.paymentVerification.findFirst({
      where: { slipUrl: { startsWith: 's3://' } },
      select: { slipUrl: true },
    }),
    prisma.product.findFirst({
      where: { imageUrl: { not: null } },
      select: { imageUrl: true },
    }),
  ]);

  const privateStatus = await anonymousStatus(privateRecord?.slipUrl);
  const publicStatus = await anonymousStatus(publicRecord?.imageUrl);
  console.log(JSON.stringify({
    privateSlipAccessBlocked: privateStatus === 401 || privateStatus === 403,
    privateSlipStatus: privateStatus,
    publicStoreImageAvailable: publicStatus === null || (publicStatus >= 200 && publicStatus < 400),
    publicStoreImageStatus: publicStatus,
  }));
} finally {
  await prisma.$disconnect();
}
