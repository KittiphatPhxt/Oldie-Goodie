'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';

const CANCELLABLE_ORDER_STATUSES = ['PENDING', 'PROCESSING'];
const ADMIN_ROLES = ['ADMIN', 'MANAGER', 'STAFF'];

function normalizeText(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function validateRefundDetails(data: {
  accountName: string;
  bankName: string;
  accountNumber: string;
  reason?: string;
}) {
  if (data.accountName.length < 2 || data.accountName.length > 120) {
    return 'กรุณาระบุชื่อบัญชีผู้รับเงินให้ถูกต้อง';
  }
  if (data.bankName.length < 2 || data.bankName.length > 100) {
    return 'กรุณาระบุธนาคารให้ถูกต้อง';
  }
  if (!/^[0-9-]{6,25}$/.test(data.accountNumber)) {
    return 'กรุณาระบุเลขบัญชีเป็นตัวเลข 6–25 หลัก';
  }
  if ((data.reason?.length || 0) > 500) {
    return 'เหตุผลในการยกเลิกต้องมีความยาวไม่เกิน 500 ตัวอักษร';
  }
  return null;
}

async function requireAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user?.id || !ADMIN_ROLES.includes(role || '')) {
    throw new Error('ท่านไม่มีสิทธิ์ดำเนินการ');
  }
  return session.user.id;
}

function revalidateRefundPages() {
  revalidatePath('/profile/purchases');
  revalidatePath('/admin/refunds');
  revalidatePath('/admin/orders');
  revalidatePath('/admin');
}

export async function submitRefundRequest(data: {
  orderId: string;
  accountName: string;
  bankName: string;
  accountNumber: string;
  reason?: string;
}) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'กรุณาเข้าสู่ระบบก่อนส่งคำขอยกเลิกคำสั่งซื้อ' };
    }

    const cleanData = {
      orderId: normalizeText(data.orderId),
      accountName: normalizeText(data.accountName),
      bankName: normalizeText(data.bankName),
      accountNumber: normalizeText(data.accountNumber).replace(/\s+/g, ''),
      reason: normalizeText(data.reason) || undefined,
    };
    const validationError = validateRefundDetails(cleanData);
    if (!cleanData.orderId || validationError) {
      return { success: false, error: validationError || 'ไม่พบคำสั่งซื้อที่ต้องการยกเลิก' };
    }

    const refundRequest = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id: cleanData.orderId, userId: session.user.id },
        include: { payment: { select: { amount: true } }, refundRequest: true },
      });

      if (!order) throw new Error('ไม่พบคำสั่งซื้อ หรือท่านไม่มีสิทธิ์ดำเนินการ');
      if (!CANCELLABLE_ORDER_STATUSES.includes(order.status)) {
        throw new Error('คำสั่งซื้อนี้ไม่สามารถยกเลิกได้ เนื่องจากสินค้าได้รับการจัดส่งหรือดำเนินการเสร็จสิ้นแล้ว');
      }
      if (order.refundRequest && order.refundRequest.status !== 'REJECTED') {
        throw new Error('คำสั่งซื้อนี้มีคำขอยกเลิกอยู่ในระบบแล้ว');
      }

      const payload = {
        amount: order.payment?.amount ?? order.totalAmount,
        accountName: cleanData.accountName,
        bankName: cleanData.bankName,
        accountNumber: cleanData.accountNumber,
        reason: cleanData.reason || null,
        status: 'PENDING_REVIEW',
        adminNote: null,
        reviewedById: null,
        reviewedAt: null,
        refundedAt: null,
      };

      const request = order.refundRequest
        ? await tx.refundRequest.update({
            where: { id: order.refundRequest.id },
            data: payload,
          })
        : await tx.refundRequest.create({
            data: {
              orderId: order.id,
              userId: session.user.id,
              ...payload,
            },
          });

      const administrators = await tx.user.findMany({
        where: { role: { in: ADMIN_ROLES } },
        select: { id: true },
      });
      if (administrators.length > 0) {
        await tx.notification.createMany({
          data: administrators.map((administrator) => ({
            userId: administrator.id,
            type: 'refund',
            title: `คำขอยกเลิกคำสั่งซื้อ #${order.id.slice(-6).toUpperCase()}`,
            message: 'ลูกค้าได้ส่งข้อมูลสำหรับขอยกเลิกคำสั่งซื้อและคืนเงิน กรุณาตรวจสอบรายละเอียด',
            link: '/admin/refunds',
          })),
        });
      }

      return request;
    }, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      timeout: 10_000,
    });

    revalidateRefundPages();
    return { success: true, refundRequest };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'ไม่สามารถส่งคำขอยกเลิกได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
    };
  }
}

export async function approveRefundRequest(requestId: string) {
  try {
    const reviewerId = await requireAdmin();

    const result = await prisma.$transaction(async (tx) => {
      const request = await tx.refundRequest.findUnique({
        where: { id: requestId },
        include: {
          order: {
            include: {
              orderItems: true,
              couponUsage: true,
              payment: { select: { status: true } },
            },
          },
        },
      });

      if (!request) throw new Error('ไม่พบคำขอคืนเงิน');
      if (request.status !== 'PENDING_REVIEW') {
        throw new Error('คำขอนี้ได้รับการดำเนินการแล้ว');
      }
      if (!CANCELLABLE_ORDER_STATUSES.includes(request.order.status)) {
        throw new Error('ไม่สามารถอนุมัติได้ เนื่องจากสถานะคำสั่งซื้อมีการเปลี่ยนแปลงแล้ว');
      }

      const claimed = await tx.refundRequest.updateMany({
        where: { id: request.id, status: 'PENDING_REVIEW' },
        data: {
          status: 'APPROVED',
          reviewedById: reviewerId,
          reviewedAt: new Date(),
        },
      });
      if (claimed.count !== 1) throw new Error('คำขอนี้กำลังได้รับการดำเนินการโดยผู้ดูแลท่านอื่น');

      for (const item of request.order.orderItems) {
        const product = await tx.product.findUniqueOrThrow({
          where: { id: item.productId },
          select: { soldCount: true },
        });
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
            soldCount: Math.max(0, product.soldCount - item.quantity),
          },
        });
      }

      if (request.order.couponUsage) {
        await tx.coupon.updateMany({
          where: { id: request.order.couponUsage.couponId, usedCount: { gt: 0 } },
          data: { usedCount: { decrement: 1 } },
        });
        await tx.couponUsage.delete({ where: { orderId: request.order.id } });
      }

      await tx.order.update({
        where: { id: request.order.id },
        data: { status: 'CANCELLED' },
      });
      if (request.order.payment) {
        await tx.payment.update({
          where: { orderId: request.order.id },
          data: { status: 'REFUND_PENDING' },
        });
      }
      await tx.notification.create({
        data: {
          userId: request.userId,
          type: 'refund',
          title: `อนุมัติคำขอยกเลิกแล้ว #${request.order.id.slice(-6).toUpperCase()}`,
          message: 'คำขอยกเลิกคำสั่งซื้อของท่านได้รับการอนุมัติแล้ว ระบบอยู่ระหว่างดำเนินการคืนเงินภายใน 1–2 วัน',
          link: '/profile/purchases',
        },
      });

      return { id: request.id, status: 'APPROVED' };
    }, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      timeout: 15_000,
    });

    revalidateRefundPages();
    return { success: true, request: result };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'ไม่สามารถอนุมัติคำขอได้' };
  }
}

export async function rejectRefundRequest(requestId: string, adminNote?: string) {
  try {
    const reviewerId = await requireAdmin();
    const note = normalizeText(adminNote);
    if (!note) return { success: false, error: 'กรุณาระบุเหตุผลที่ไม่อนุมัติคำขอ' };
    if (note.length > 500) return { success: false, error: 'เหตุผลต้องมีความยาวไม่เกิน 500 ตัวอักษร' };

    const request = await prisma.$transaction(async (tx) => {
      const current = await tx.refundRequest.findUnique({ where: { id: requestId } });
      if (!current) throw new Error('ไม่พบคำขอคืนเงิน');
      if (current.status !== 'PENDING_REVIEW') throw new Error('คำขอนี้ได้รับการดำเนินการแล้ว');

      const claimed = await tx.refundRequest.updateMany({
        where: { id: requestId, status: 'PENDING_REVIEW' },
        data: {
          status: 'REJECTED',
          adminNote: note,
          reviewedById: reviewerId,
          reviewedAt: new Date(),
        },
      });
      if (claimed.count !== 1) throw new Error('คำขอนี้กำลังได้รับการดำเนินการโดยผู้ดูแลท่านอื่น');

      await tx.notification.create({
        data: {
          userId: current.userId,
          type: 'refund',
          title: `แจ้งผลคำขอยกเลิก #${current.orderId.slice(-6).toUpperCase()}`,
          message: `คำขอยกเลิกยังไม่ได้รับการอนุมัติ: ${note}`,
          link: '/profile/purchases',
        },
      });
      return { id: current.id, status: 'REJECTED', adminNote: note };
    });

    revalidateRefundPages();
    return { success: true, request };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'ไม่สามารถบันทึกผลการตรวจสอบได้' };
  }
}

export async function markRefundCompleted(requestId: string) {
  try {
    await requireAdmin();
    const request = await prisma.$transaction(async (tx) => {
      const current = await tx.refundRequest.findUnique({ where: { id: requestId } });
      if (!current) throw new Error('ไม่พบคำขอคืนเงิน');
      if (current.status !== 'APPROVED') throw new Error('คำขอนี้ยังไม่ได้รับการอนุมัติ หรือดำเนินการคืนเงินแล้ว');

      const claimed = await tx.refundRequest.updateMany({
        where: { id: requestId, status: 'APPROVED' },
        data: { status: 'REFUNDED', refundedAt: new Date() },
      });
      if (claimed.count !== 1) throw new Error('คำขอนี้กำลังได้รับการดำเนินการโดยผู้ดูแลท่านอื่น');

      await tx.payment.updateMany({
        where: { orderId: current.orderId },
        data: { status: 'REFUNDED' },
      });
      await tx.notification.create({
        data: {
          userId: current.userId,
          type: 'refund',
          title: `คืนเงินเรียบร้อยแล้ว #${current.orderId.slice(-6).toUpperCase()}`,
          message: 'ร้านค้าได้ดำเนินการคืนเงินตามข้อมูลบัญชีที่ท่านแจ้งเรียบร้อยแล้ว กรุณาตรวจสอบยอดเงินในบัญชีของท่าน',
          link: '/profile/purchases',
        },
      });
      return { id: current.id, status: 'REFUNDED' };
    });

    revalidateRefundPages();
    return { success: true, request };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'ไม่สามารถบันทึกการคืนเงินได้' };
  }
}
