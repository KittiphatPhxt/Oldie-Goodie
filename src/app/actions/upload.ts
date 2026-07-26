/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
'use server';

import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { auth } from '@/auth';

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

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      return { success: false, error: 'Invalid file type. Only JPG, PNG, WEBP and GIF are allowed.' };
    }

    // Validate size (4MB max)
    if (file.size > 4 * 1024 * 1024) {
      return { success: false, error: 'File size must be less than 4MB.' };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure uploads directory exists
    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    try {
      await mkdir(uploadsDir, { recursive: true });
    } catch (err) {
      // Directory might already exist
    }

    // Generate unique filename
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = file.name.split('.').pop() || 'jpg';
    const filename = `avatar-${session.user.id}-${uniqueSuffix}.${extension}`;
    
    // Save to public/uploads
    const filepath = join(uploadsDir, filename);
    await writeFile(filepath, buffer);

    // Return the public URL path
    return { success: true, url: `/uploads/${filename}` };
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

    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadsDir, { recursive: true }).catch(() => {});

    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = file.name.split('.').pop() || 'jpg';
    const filename = `product-${uniqueSuffix}.${extension}`;

    const filepath = join(uploadsDir, filename);
    await writeFile(filepath, buffer);

    return { success: true, url: `/uploads/${filename}` };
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

    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadsDir, { recursive: true }).catch(() => {});

    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = file.name.split('.').pop() || 'jpg';
    const filename = `slip-${session.user.id}-${uniqueSuffix}.${extension}`;

    const filepath = join(uploadsDir, filename);
    await writeFile(filepath, buffer);

    return { success: true, url: `/uploads/${filename}` };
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

    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadsDir, { recursive: true }).catch(() => {});

    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = file.name.split('.').pop() || 'jpg';
    const filename = `banner-${uniqueSuffix}.${extension}`;

    const filepath = join(uploadsDir, filename);
    await writeFile(filepath, buffer);

    return { success: true, url: `/uploads/${filename}` };
  } catch (error: any) {
    console.error('Error uploading banner image:', error);
    return { success: false, error: error?.message || 'Failed to upload image' };
  }
}

