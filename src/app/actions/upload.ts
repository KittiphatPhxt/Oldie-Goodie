'use server';

import { PutObjectCommand } from '@aws-sdk/client-s3';
import { auth } from '@/auth';
import { s3Client } from '@/lib/s3';
import { hasAdminAccess } from '@/lib/authorization';

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME || '';
const MAX_IMAGE_SIZE = 4 * 1024 * 1024;

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

function matchesMimeSignature(buffer: Buffer, mimeType: string) {
  if (mimeType === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return buffer.length >= 8
      && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (mimeType === 'image/webp') {
    return buffer.length >= 12
      && buffer.subarray(0, 4).toString('ascii') === 'RIFF'
      && buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  if (mimeType === 'image/gif') {
    const header = buffer.subarray(0, 6).toString('ascii');
    return header === 'GIF87a' || header === 'GIF89a';
  }
  return false;
}

async function validateImage(file: File, allowGif: boolean) {
  const allowedTypes = allowGif
    ? Object.keys(MIME_EXTENSIONS)
    : ['image/jpeg', 'image/png', 'image/webp'];

  if (!allowedTypes.includes(file.type)) {
    throw new Error('รองรับเฉพาะไฟล์ JPG, PNG และ WEBP เท่านั้น');
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE) {
    throw new Error('ไฟล์รูปภาพต้องมีขนาดไม่เกิน 4 เมกะไบต์');
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesMimeSignature(buffer, file.type)) {
    throw new Error('เนื้อหาไฟล์ไม่ตรงกับชนิดรูปภาพ กรุณาเลือกไฟล์รูปภาพต้นฉบับ');
  }

  return { buffer, extension: MIME_EXTENSIONS[file.type] };
}

async function putObject(key: string, buffer: Buffer, mimeType: string) {
  if (!BUCKET_NAME) throw new Error('ยังไม่ได้กำหนดพื้นที่จัดเก็บรูปภาพ');

  await s3Client.send(new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: mimeType,
    CacheControl: key.startsWith('private/')
      ? 'no-store, private'
      : 'public, max-age=31536000, immutable',
    Metadata: {
      uploadedByApplication: 'oldie-goodie',
    },
  }));
}

function publicObjectUrl(key: string) {
  const region = process.env.AWS_REGION || 'ap-southeast-1';
  return `https://${BUCKET_NAME}.s3.${region}.amazonaws.com/${key}`;
}

function createFilename(prefix: string, extension: string) {
  const uniqueSuffix = `${Date.now()}-${crypto.randomUUID()}`;
  return `${prefix}-${uniqueSuffix}.${extension}`;
}

export async function uploadProfileImage(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนอัปโหลดรูปภาพ' };

    const file = formData.get('image');
    if (!(file instanceof File)) return { success: false, error: 'กรุณาเลือกไฟล์รูปภาพ' };

    const { buffer, extension } = await validateImage(file, true);
    const key = `uploads/${createFilename(`avatar-${session.user.id}`, extension)}`;
    await putObject(key, buffer, file.type);
    return { success: true, url: publicObjectUrl(key) };
  } catch (error: unknown) {
    console.error('Error uploading profile image:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'ไม่สามารถอัปโหลดรูปภาพได้',
    };
  }
}

export async function uploadProductImage(formData: FormData) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (!session?.user?.id || !hasAdminAccess(role)) {
      return { success: false, error: 'ท่านไม่มีสิทธิ์อัปโหลดรูปสินค้า' };
    }

    const file = formData.get('file');
    if (!(file instanceof File)) return { success: false, error: 'กรุณาเลือกไฟล์รูปสินค้า' };

    const { buffer, extension } = await validateImage(file, false);
    const key = `uploads/${createFilename('product', extension)}`;
    await putObject(key, buffer, file.type);
    return { success: true, url: publicObjectUrl(key) };
  } catch (error: unknown) {
    console.error('Error uploading product image:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'ไม่สามารถอัปโหลดรูปสินค้าได้',
    };
  }
}

export async function uploadSlipImage(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนอัปโหลดหลักฐานการชำระเงิน' };
    }

    const file = formData.get('image');
    if (!(file instanceof File)) {
      return { success: false, error: 'กรุณาเลือกไฟล์หลักฐานการชำระเงิน' };
    }

    const { buffer, extension } = await validateImage(file, false);
    const key = `private/payment-slips/${createFilename(`slip-${session.user.id}`, extension)}`;
    await putObject(key, buffer, file.type);

    // เก็บเป็นข้อมูลอ้างอิงภายใน ไม่เปิดเผย URL สาธารณะ
    return { success: true, url: `s3://${BUCKET_NAME}/${key}` };
  } catch (error: unknown) {
    console.error('Error uploading payment slip:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'ไม่สามารถอัปโหลดหลักฐานการชำระเงินได้',
    };
  }
}

export async function uploadBannerImage(formData: FormData) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (!session?.user?.id || !hasAdminAccess(role)) {
      return { success: false, error: 'ท่านไม่มีสิทธิ์อัปโหลดรูปแบนเนอร์' };
    }

    const file = formData.get('file');
    if (!(file instanceof File)) return { success: false, error: 'กรุณาเลือกไฟล์รูปแบนเนอร์' };

    const { buffer, extension } = await validateImage(file, false);
    const key = `uploads/${createFilename('banner', extension)}`;
    await putObject(key, buffer, file.type);
    return { success: true, url: publicObjectUrl(key) };
  } catch (error: unknown) {
    console.error('Error uploading banner image:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'ไม่สามารถอัปโหลดรูปแบนเนอร์ได้',
    };
  }
}

