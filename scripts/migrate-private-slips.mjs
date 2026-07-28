import 'dotenv/config';
import { basename } from 'node:path';
import {
  CopyObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { PrismaClient } from '@prisma/client';

const execute = process.argv.includes('--execute');
const bucket = process.env.AWS_S3_BUCKET_NAME;
const region = process.env.AWS_REGION || 'ap-southeast-1';

if (!bucket) throw new Error('ไม่พบการตั้งค่า AWS_S3_BUCKET_NAME');

const prisma = new PrismaClient();
const s3 = new S3Client({
  region,
  credentials: process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
    ? {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      }
    : undefined,
});
const publicPrefix = `https://${bucket}.s3.${region}.amazonaws.com/uploads/slip-`;

try {
  const [payments, verifications] = await Promise.all([
    prisma.payment.findMany({
      where: { slipUrl: { startsWith: publicPrefix } },
      select: { slipUrl: true },
      distinct: ['slipUrl'],
    }),
    prisma.paymentVerification.findMany({
      where: { slipUrl: { startsWith: publicPrefix } },
      select: { slipUrl: true },
      distinct: ['slipUrl'],
    }),
  ]);

  const references = [...new Set(
    [...payments, ...verifications]
      .map((record) => record.slipUrl)
      .filter((value) => typeof value === 'string'),
  )];

  if (!execute) {
    console.log(JSON.stringify({ dryRun: true, objectsToMigrate: references.length }));
    process.exitCode = references.length > 0 ? 2 : 0;
  } else {
    let migrated = 0;
    for (const oldUrl of references) {
      const parsed = new URL(oldUrl);
      const sourceKey = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''));
      if (!sourceKey.startsWith('uploads/slip-')) {
        throw new Error('พบตำแหน่งไฟล์ที่ไม่อยู่ในขอบเขตที่อนุญาต');
      }

      const destinationKey = `private/payment-slips/${basename(sourceKey)}`;
      await s3.send(new CopyObjectCommand({
        Bucket: bucket,
        CopySource: encodeURIComponent(`${bucket}/${sourceKey}`).replaceAll('%2F', '/'),
        Key: destinationKey,
        MetadataDirective: 'REPLACE',
        ContentType: sourceKey.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg',
        CacheControl: 'no-store, private',
      }));
      await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: destinationKey }));

      const privateReference = `s3://${bucket}/${destinationKey}`;
      await prisma.$transaction([
        prisma.payment.updateMany({
          where: { slipUrl: oldUrl },
          data: { slipUrl: privateReference },
        }),
        prisma.paymentVerification.updateMany({
          where: { slipUrl: oldUrl },
          data: { slipUrl: privateReference },
        }),
      ]);

      await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: sourceKey }));
      migrated += 1;
    }
    console.log(JSON.stringify({ dryRun: false, migratedObjects: migrated }));
  }
} finally {
  await prisma.$disconnect();
  s3.destroy();
}
