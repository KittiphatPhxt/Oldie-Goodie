/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
'use server';

import { auth } from '@/auth';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { s3Client } from '@/lib/s3';

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME || '';

async function uploadToS3(buffer: Buffer, filename: string, mimeType: string) {
  if (!BUCKET_NAME) {
    throw new Error('AWS_S3_BUCKET_NAME is not configured');
  }

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: `uploads/${filename}`,
    Body: buffer,
    ContentType: mimeType,
    // Note: Do not set ACL: 'public-read' here because bucket ACLs are disabled.
    // Instead, rely on the bucket policy to make objects public.
  });

  await s3Client.send(command);

  // Return the public URL based on the bucket region and name
  const region = process.env.AWS_REGION || 'ap-southeast-1';
  return `https://${BUCKET_NAME}.s3.${region}.amazonaws.com/uploads/${filename}`;
}

export async function uploadProfileImage(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' };
    }

    const file = formData.get('image') as File | null;
    if (!file) {
      return { success: false, error: 'No file uploaded' };
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      return { success: false, error: 'Invalid file type. Only JPG, PNG, WEBP and GIF are allowed.' };
    }

    if (file.size > 4 * 1024 * 1024) {
      return { success: false, error: 'File size must be less than 4MB.' };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = file.name.split('.').pop() || 'jpg';
    const filename = `avatar-${session.user.id}-${uniqueSuffix}.${extension}`;
    
    const url = await uploadToS3(buffer, filename, file.type);
    return { success: true, url };
  } catch (error: any) {
    console.error('Error uploading image:', error);
    return { success: false, error: error.message || 'Failed to upload image' };
  }
}

export async function uploadProductImage(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return { success: false, error: 'Unauthorized' };
    }

    const file = formData.get('file') as File | null;
    if (!file) {
      return { success: false, error: 'No file uploaded' };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = file.name.split('.').pop() || 'jpg';
    const filename = `product-${uniqueSuffix}.${extension}`;

    const url = await uploadToS3(buffer, filename, file.type);
    return { success: true, url };
  } catch (error: any) {
    console.error('Error uploading product image:', error);
    return { success: false, error: error.message || 'Failed to upload image' };
  }
}

export async function uploadSlipImage(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' };
    }

    const file = formData.get('image') as File | null;
    if (!file) {
      return { success: false, error: 'No file uploaded' };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = file.name.split('.').pop() || 'jpg';
    const filename = `slip-${session.user.id}-${uniqueSuffix}.${extension}`;

    const url = await uploadToS3(buffer, filename, file.type);
    return { success: true, url };
  } catch (error: any) {
    console.error('Error uploading slip image:', error);
    return { success: false, error: error.message || 'Failed to upload image' };
  }
}

export async function uploadBannerImage(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return { success: false, error: 'Unauthorized' };
    }

    const file = formData.get('file') as File | null;
    if (!file) {
      return { success: false, error: 'No file uploaded' };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = file.name.split('.').pop() || 'jpg';
    const filename = `banner-${uniqueSuffix}.${extension}`;

    const url = await uploadToS3(buffer, filename, file.type);
    return { success: true, url };
  } catch (error: any) {
    console.error('Error uploading banner image:', error);
    return { success: false, error: error?.message || 'Failed to upload image' };
  }
}

