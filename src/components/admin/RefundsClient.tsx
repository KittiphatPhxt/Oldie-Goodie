'use client';

import { useMemo, useState, useTransition } from 'react';
import {
  CheckCircle2,
  Clock3,
  Landmark,
  Package,
  RotateCcw,
  Search,
  ShieldCheck,
  UserRound,
  X,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  approveRefundRequest,
  markRefundCompleted,
  rejectRefundRequest,
} from '@/app/actions/refunds';

type RefundStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REFUNDED' | 'REJECTED';

interface RefundRequest {
  id: string;
  orderId: string;
  userId: string;
  amount: number;
  accountName: string;
  bankName: string;
  accountNumber: string;
  reason: string | null;
  status: string;
  adminNote: string | null;
  reviewedAt: string | Date | null;
  refundedAt: string | Date | null;
  createdAt: string | Date;
  user: {
    name: string | null;
    email: string;
    phone: string | null;
  };
  order: {
    id: string;
    status: string;
    totalAmount: number;
    createdAt: string | Date;
    address: {
      recipientName: string;
      phone: string;
      fullAddress: string;
      province: string;
      district: string;
      subDistrict: string;
      postalCode: string;
    } | null;
    orderItems: Array<{
      id: string;
      quantity: number;
      price: number;
      size: string | null;
      color: string | null;
      product: {
        name: string;
        imageUrl: string | null;
      };
    }>;
  };
}

const STATUS_OPTIONS: Array<{ id: 'ALL' | RefundStatus; label: string }> = [
  { id: 'ALL', label: 'ทั้งหมด' },
  { id: 'PENDING_REVIEW', label: 'รอตรวจสอบ' },
  { id: 'APPROVED', label: 'รอคืนเงิน' },
  { id: 'REFUNDED', label: 'คืนเงินแล้ว' },
  { id: 'REJECTED', label: 'ไม่อนุมัติ' },
];

function statusDetails(status: string) {
  switch (status) {
    case 'PENDING_REVIEW':
      return {
        label: 'รอตรวจสอบคำขอ',
        className: 'border-amber-200 bg-amber-50 text-amber-700',
        icon: Clock3,
      };
    case 'APPROVED':
      return {
        label: 'อนุมัติแล้ว รอคืนเงิน',
        className: 'border-sky-200 bg-sky-50 text-sky-700',
        icon: Landmark,
      };
    case 'REFUNDED':
      return {
        label: 'คืนเงินเรียบร้อยแล้ว',
        className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        icon: CheckCircle2,
      };
    case 'REJECTED':
      return {
        label: 'ไม่อนุมัติคำขอ',
        className: 'border-rose-200 bg-rose-50 text-rose-700',
        icon: XCircle,
      };
    default:
      return {
        label: 'ไม่ทราบสถานะ',
        className: 'border-slate-200 bg-slate-50 text-slate-600',
        icon: Clock3,
      };
  }
}

function formatDate(value: string | Date | null) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export default function RefundsClient({ initialRequests }: { initialRequests: RefundRequest[] }) {
  const [requests, setRequests] = useState(initialRequests);
  const [activeStatus, setActiveStatus] = useState<'ALL' | RefundStatus>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [rejectingRequest, setRejectingRequest] = useState<RefundRequest | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const visibleRequests = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return requests.filter((request) => {
      const matchesStatus = activeStatus === 'ALL' || request.status === activeStatus;
      const matchesTerm = !term || [
        request.orderId,
        request.user.name || '',
        request.user.email,
        request.user.phone || '',
        request.accountName,
        request.bankName,
        request.accountNumber,
      ].some((value) => value.toLowerCase().includes(term));
      return matchesStatus && matchesTerm;
    });
  }, [activeStatus, requests, searchTerm]);

  const countStatus = (status: 'ALL' | RefundStatus) => (
    status === 'ALL' ? requests.length : requests.filter((request) => request.status === status).length
  );

  const updateLocalStatus = (requestId: string, status: RefundStatus, adminNote?: string) => {
    setRequests((current) => current.map((request) => (
      request.id === requestId
        ? {
            ...request,
            status,
            adminNote: adminNote ?? request.adminNote,
            reviewedAt: ['APPROVED', 'REJECTED'].includes(status) ? new Date() : request.reviewedAt,
            refundedAt: status === 'REFUNDED' ? new Date() : request.refundedAt,
            order: status === 'APPROVED'
              ? { ...request.order, status: 'CANCELLED' }
              : request.order,
          }
        : request
    )));
  };

  const handleApprove = (request: RefundRequest) => {
    if (!window.confirm(`ยืนยันอนุมัติคำขอยกเลิกคำสั่งซื้อ #${request.orderId.slice(-6).toUpperCase()} และคืนสต็อกสินค้าใช่หรือไม่`)) return;
    setProcessingId(request.id);
    startTransition(async () => {
      const result = await approveRefundRequest(request.id);
      setProcessingId(null);
      if (!result.success) {
        toast.error(result.error || 'ไม่สามารถอนุมัติคำขอได้');
        return;
      }
      updateLocalStatus(request.id, 'APPROVED');
      toast.success('อนุมัติคำขอแล้ว ระบบแจ้งลูกค้าให้รอรับเงินคืนภายใน 1–2 วัน');
    });
  };

  const handleReject = () => {
    if (!rejectingRequest) return;
    setProcessingId(rejectingRequest.id);
    startTransition(async () => {
      const result = await rejectRefundRequest(rejectingRequest.id, rejectNote);
      setProcessingId(null);
      if (!result.success) {
        toast.error(result.error || 'ไม่สามารถบันทึกผลการตรวจสอบได้');
        return;
      }
      updateLocalStatus(rejectingRequest.id, 'REJECTED', rejectNote.trim());
      setRejectingRequest(null);
      setRejectNote('');
      toast.success('บันทึกผลและแจ้งลูกค้าเรียบร้อยแล้ว');
    });
  };

  const handleMarkCompleted = (request: RefundRequest) => {
    if (!window.confirm(`ยืนยันว่าได้คืนเงินจำนวน ฿${request.amount.toLocaleString('th-TH')} ให้ลูกค้าแล้วใช่หรือไม่`)) return;
    setProcessingId(request.id);
    startTransition(async () => {
      const result = await markRefundCompleted(request.id);
      setProcessingId(null);
      if (!result.success) {
        toast.error(result.error || 'ไม่สามารถบันทึกการคืนเงินได้');
        return;
      }
      updateLocalStatus(request.id, 'REFUNDED');
      toast.success('บันทึกการคืนเงินและแจ้งลูกค้าเรียบร้อยแล้ว');
    });
  };

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-sky-100 bg-gradient-to-r from-sky-50 via-white to-cyan-50 p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-extrabold text-sky-700">การดูแลหลังการขาย</p>
            <h2 className="mt-1 text-2xl font-black text-slate-900">คืนสินค้าและคืนเงิน</h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500">
              ตรวจสอบคำขอ ข้อมูลบัญชี และบันทึกผลการคืนเงินให้ลูกค้าอย่างเป็นระบบ
            </p>
          </div>
          <div className="rounded-2xl border border-sky-100 bg-white px-5 py-3 text-center shadow-sm">
            <p className="text-2xl font-black text-sky-600">{countStatus('PENDING_REVIEW')}</p>
            <p className="text-xs font-bold text-slate-500">คำขอรอตรวจสอบ</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {STATUS_OPTIONS.map((option) => (
              <button
                type="button"
                key={option.id}
                onClick={() => setActiveStatus(option.id)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition sm:text-sm ${
                  activeStatus === option.id
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-600 hover:bg-sky-50 hover:text-sky-700'
                }`}
              >
                {option.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  activeStatus === option.id ? 'bg-white/20' : 'bg-white text-slate-500'
                }`}>
                  {countStatus(option.id)}
                </span>
              </button>
            ))}
          </div>
          <label className="relative block w-full lg:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="ค้นหาคำสั่งซื้อ ลูกค้า หรือเลขบัญชี"
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            />
          </label>
        </div>
      </section>

      {visibleRequests.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <RotateCcw className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 font-extrabold text-slate-700">ไม่พบคำขอในรายการนี้</h3>
          <p className="mt-1 text-sm text-slate-400">เมื่อมีลูกค้าส่งคำขอยกเลิก ข้อมูลจะแสดงในหน้านี้</p>
        </section>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {visibleRequests.map((request) => {
            const details = statusDetails(request.status);
            const StatusIcon = details.icon;
            return (
              <article key={request.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <header className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-400">เลขที่คำสั่งซื้อ</p>
                    <h3 className="mt-0.5 font-black text-slate-900">#{request.orderId.slice(-8).toUpperCase()}</h3>
                    <p className="mt-1 text-xs text-slate-500">ส่งคำขอเมื่อ {formatDate(request.createdAt)}</p>
                  </div>
                  <span className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-extrabold ${details.className}`}>
                    <StatusIcon className="h-4 w-4" />
                    {details.label}
                  </span>
                </header>

                <div className="space-y-4 p-4 sm:p-5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <section className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                      <p className="flex items-center gap-2 text-xs font-extrabold text-slate-500">
                        <UserRound className="h-4 w-4 text-sky-500" /> ข้อมูลลูกค้า
                      </p>
                      <p className="mt-2 text-sm font-bold text-slate-900">{request.user.name || 'ไม่ได้ระบุชื่อ'}</p>
                      <p className="mt-0.5 break-all text-xs text-slate-500">{request.user.email}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{request.user.phone || request.order.address?.phone || 'ไม่ได้ระบุหมายเลขโทรศัพท์'}</p>
                    </section>

                    <section className="rounded-xl border border-sky-100 bg-sky-50/70 p-3.5">
                      <p className="flex items-center gap-2 text-xs font-extrabold text-sky-700">
                        <Landmark className="h-4 w-4" /> บัญชีรับเงินคืน
                      </p>
                      <p className="mt-2 text-sm font-bold text-slate-900">{request.accountName}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{request.bankName}</p>
                      <p className="mt-1 break-all font-mono text-sm font-black tracking-wide text-sky-800">{request.accountNumber}</p>
                    </section>
                  </div>

                  <section>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <p className="flex items-center gap-2 text-sm font-extrabold text-slate-700">
                        <Package className="h-4 w-4 text-sky-500" /> สินค้า {request.order.orderItems.length} รายการ
                      </p>
                      <p className="text-lg font-black text-sky-600">฿{request.amount.toLocaleString('th-TH')}</p>
                    </div>
                    <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-100">
                      {request.order.orderItems.map((item) => (
                        <div key={item.id} className="flex items-center gap-3 p-3">
                          {item.product.imageUrl ? (
                            <img src={item.product.imageUrl} alt={item.product.name} className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                              <Package className="h-5 w-5 text-slate-300" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-slate-800">{item.product.name}</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              จำนวน {item.quantity} ชิ้น
                              {item.size ? ` · ขนาด ${item.size}` : ''}
                              {item.color ? ` · สี ${item.color}` : ''}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-xl border border-slate-100 p-3.5">
                    <p className="text-xs font-extrabold text-slate-500">เหตุผลจากลูกค้า</p>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                      {request.reason || 'ลูกค้าไม่ได้ระบุเหตุผลเพิ่มเติม'}
                    </p>
                  </section>

                  {request.adminNote && (
                    <section className="rounded-xl border border-rose-100 bg-rose-50 p-3.5">
                      <p className="text-xs font-extrabold text-rose-700">ผลการตรวจสอบ</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-rose-800">{request.adminNote}</p>
                    </section>
                  )}
                </div>

                <footer className="grid grid-cols-1 gap-2 border-t border-slate-100 bg-slate-50/60 p-4 sm:flex sm:justify-end">
                  {request.status === 'PENDING_REVIEW' && (
                    <>
                      <button
                        type="button"
                        disabled={isPending && processingId === request.id}
                        onClick={() => {
                          setRejectingRequest(request);
                          setRejectNote('');
                        }}
                        className="rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                      >
                        ไม่อนุมัติ
                      </button>
                      <button
                        type="button"
                        disabled={isPending && processingId === request.id}
                        onClick={() => handleApprove(request)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-600 disabled:opacity-50"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        {isPending && processingId === request.id ? 'กำลังดำเนินการ...' : 'อนุมัติคำขอ'}
                      </button>
                    </>
                  )}
                  {request.status === 'APPROVED' && (
                    <button
                      type="button"
                      disabled={isPending && processingId === request.id}
                      onClick={() => handleMarkCompleted(request)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {isPending && processingId === request.id ? 'กำลังบันทึก...' : 'บันทึกว่าคืนเงินแล้ว'}
                    </button>
                  )}
                  {['REFUNDED', 'REJECTED'].includes(request.status) && (
                    <p className="self-center text-right text-xs font-semibold text-slate-400">
                      ดำเนินการเมื่อ {formatDate(request.refundedAt || request.reviewedAt)}
                    </p>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {rejectingRequest && (
        <div
          role="presentation"
          onClick={() => !isPending && setRejectingRequest(null)}
          className="fixed inset-0 z-[150] flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-refund-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full rounded-t-3xl border border-slate-100 bg-white shadow-2xl sm:max-w-md sm:rounded-3xl"
          >
            <header className="flex items-start justify-between border-b border-slate-100 p-5">
              <div>
                <h3 id="reject-refund-title" className="font-extrabold text-slate-900">ไม่อนุมัติคำขอ</h3>
                <p className="mt-1 text-xs text-slate-500">กรุณาระบุเหตุผลเพื่อแจ้งให้ลูกค้าทราบอย่างชัดเจน</p>
              </div>
              <button type="button" onClick={() => setRejectingRequest(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </header>
            <div className="p-5">
              <label className="block text-sm font-bold text-slate-700">
                เหตุผลที่ไม่อนุมัติ <span className="text-rose-500">*</span>
                <textarea
                  autoFocus
                  maxLength={500}
                  rows={4}
                  value={rejectNote}
                  onChange={(event) => setRejectNote(event.target.value)}
                  placeholder="เช่น คำสั่งซื้อได้รับการจัดส่งแล้ว กรุณาติดต่อร้านค้าเพื่อขอคืนสินค้า"
                  className="mt-2 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </label>
            </div>
            <footer className="grid grid-cols-2 gap-2 border-t border-slate-100 p-4 sm:px-5">
              <button type="button" disabled={isPending} onClick={() => setRejectingRequest(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600">
                กลับ
              </button>
              <button type="button" disabled={isPending || !rejectNote.trim()} onClick={handleReject} className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">
                {isPending ? 'กำลังบันทึก...' : 'ยืนยันผล'}
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
