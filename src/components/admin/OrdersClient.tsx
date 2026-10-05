'use client';

import { useState } from 'react';
import { Eye, Clock, Package, Truck, CheckCircle, XCircle, X, Loader2, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { updateOrderStatus, updateOrderTracking, verifyOrderPayment, deleteOrder, verifyStripePaymentAction } from '@/app/actions/admin';
import { toast } from 'sonner';

interface OrderItem {
  id: string;
  price: number;
  quantity: number;
  size: string | null;
  color: string | null;
  product: {
    name: string;
    imageUrl: string | null;
  };
}

interface Payment {
  id: string;
  provider: string;
  status: string;
  slipUrl: string | null;
  transactionId?: string | null;
  aiVerificationStatus?: string | null;
  aiVerificationMessage?: string | null;
  aiVerificationData?: string | null;
  aiVerifiedAt?: Date | string | null;
}

function getPaymentSlipSource(payment: Payment) {
  return payment.slipUrl ? `/api/payment-slips/${encodeURIComponent(payment.id)}` : null;
}

interface Address {
  recipientName: string;
  phone: string;
  fullAddress: string;
  subDistrict: string;
  district: string;
  province: string;
  postalCode: string;
}

interface Order {
  id: string;
  createdAt: Date | string;
  totalAmount: number;
  status: string;
  user: {
    name: string | null;
    email: string;
  };
  address: Address | null;
  orderItems: OrderItem[];
  payment: Payment | null;
  trackingNo?: string | null;
  shippingProvider?: string | null;
}

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'รอชำระเงิน', icon: Clock, color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  { value: 'PROCESSING', label: 'กำลังเตรียมจัดส่ง', icon: Package, color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { value: 'SHIPPED', label: 'จัดส่งแล้ว', icon: Truck, color: 'bg-purple-100 text-purple-700 border-purple-200' },
  { value: 'DELIVERED', label: 'จัดส่งสำเร็จ', icon: CheckCircle, color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { value: 'CANCELLED', label: 'ยกเลิกแล้ว', icon: XCircle, color: 'bg-rose-100 text-rose-700 border-rose-200' },
];

const AI_VERIFICATION_LABELS: Record<string, { label: string; className: string }> = {
  PASSED: { label: 'ข้อมูลสอดคล้อง', className: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
  REVIEW: { label: 'ควรตรวจสอบเพิ่มเติม', className: 'border-amber-200 bg-amber-50 text-amber-700' },
  FAILED: { label: 'พบข้อมูลไม่สอดคล้อง', className: 'border-rose-200 bg-rose-50 text-rose-700' },
  UNAVAILABLE: { label: 'ระบบอัตโนมัติไม่พร้อมใช้งาน', className: 'border-slate-200 bg-slate-50 text-slate-600' },
  PENDING: { label: 'กำลังตรวจสอบ', className: 'border-sky-200 bg-sky-50 text-sky-700' },
};

export default function OrdersClient({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [viewingSlipUrl, setViewingSlipUrl] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [trackingNo, setTrackingNo] = useState('');
  const [shippingProvider, setShippingProvider] = useState('ไปรษณีย์ไทย (EMS)');
  const [stripeData, setStripeData] = useState<any>(null);
  const [checkingStripe, setCheckingStripe] = useState(false);

  const handleOpenModal = (order: Order) => {
    setSelectedOrder(order);
    setTrackingNo(order.trackingNo || '');
    setShippingProvider(order.shippingProvider || 'ไปรษณีย์ไทย (EMS)');
    setStripeData(null);
  };

  
  const handleCheckStripe = async () => {
    if (!selectedOrder?.payment?.transactionId) {
      toast.error('ไม่พบเลขอ้างอิงธุรกรรม Stripe (Transaction ID)');
      return;
    }
    setCheckingStripe(true);
    try {
      const result = await verifyStripePaymentAction(selectedOrder.payment.transactionId);
      if (result.success) {
        setStripeData(result);
        toast.success('ดึงข้อมูลจาก Stripe สำเร็จ');
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error('เกิดข้อผิดพลาดในการตรวจสอบ Stripe');
    } finally {
      setCheckingStripe(false);
    }
  };

  const handleSaveTracking = async () => {
    if (!selectedOrder || !trackingNo.trim()) return;
    setUpdatingId(selectedOrder.id);
    try {
      await updateOrderTracking(selectedOrder.id, trackingNo, shippingProvider);
      const updated = orders.map((o) =>
        o.id === selectedOrder.id
          ? { ...o, trackingNo, shippingProvider, status: 'SHIPPED' }
          : o
      );
      setOrders(updated);
      setSelectedOrder({ ...selectedOrder, trackingNo, shippingProvider, status: 'SHIPPED' });
      toast.success('บันทึกเลขพัสดุและแจ้งจัดส่งเรียบร้อยแล้ว!');
    } catch (err: unknown) {
      toast.error('เกิดข้อผิดพลาด: ' + (err instanceof Error ? err.message : 'ไม่ทราบสาเหตุ'));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleVerifyPayment = async (status: 'COMPLETED' | 'FAILED') => {
    if (!selectedOrder) return;
    setUpdatingId(selectedOrder.id);
    try {
      await verifyOrderPayment(selectedOrder.id, status);
      const newOrderStatus = status === 'COMPLETED' ? 'PROCESSING' : 'CANCELLED';
      const updated = orders.map((o) =>
        o.id === selectedOrder.id
          ? {
              ...o,
              status: newOrderStatus,
              payment: o.payment ? { ...o.payment, status } : null,
            }
          : o
      );
      setOrders(updated);
      setSelectedOrder({
        ...selectedOrder,
        status: newOrderStatus,
        payment: selectedOrder.payment ? { ...selectedOrder.payment, status } : null,
      });
      toast.success(status === 'COMPLETED' ? 'อนุมัติสลิปโอนเงินเรียบร้อยแล้ว!' : 'ปฏิเสธสลิปและคืนสต๊อกสินค้าเรียบร้อยแล้ว!');
      setViewingSlipUrl(null);
    } catch (err: unknown) {
      toast.error('เกิดข้อผิดพลาด: ' + (err instanceof Error ? err.message : 'ไม่ทราบสาเหตุ'));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders(
        orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
      toast.success('อัปเดตสถานะคำสั่งซื้อเรียบร้อยแล้ว');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'ไม่สามารถปรับปรุงสถานะคำสั่งซื้อได้');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('คุณต้องการลบคำสั่งซื้อนี้ทิ้งใช่หรือไม่? (การดำเนินการนี้จะไม่สามารถกู้คืนได้)')) return;
    setUpdatingId(orderId);
    try {
      const res = await deleteOrder(orderId);
      if (!res.success) {
        throw new Error(res.error || 'ไม่สามารถลบคำสั่งซื้อได้');
      }
      setOrders(orders.filter((o) => o.id !== orderId));
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(null);
      }
      toast.success('ลบคำสั่งซื้อเรียบร้อยแล้ว!');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'ไม่สามารถลบคำสั่งซื้อได้');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-100/80 via-white to-cyan-50 p-4 shadow-sm sm:p-6">
        <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">คำสั่งซื้อ</h2>
        <p className="text-sm text-slate-500">ติดตามและจัดการคำสั่งซื้อและการจัดส่งของลูกค้า</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
        {orders.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <p>ยังไม่มีคำสั่งซื้อ</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-responsive-table w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">เลขที่คำสั่งซื้อ</th>
                  <th className="px-6 py-4">ลูกค้า</th>
                  <th className="px-6 py-4">วันที่</th>
                  <th className="px-6 py-4">สถานะ</th>
                  <th className="px-6 py-4">ยอดรวม</th>
                  <th className="px-6 py-4 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => {
                  const statusInfo = STATUS_OPTIONS.find((s) => s.value === order.status) || STATUS_OPTIONS[0];
                  return (
                    <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                      <td data-label="เลขที่คำสั่งซื้อ" className="px-6 py-4 font-mono text-xs font-semibold text-slate-700">
                        คำสั่งซื้อ-{order.id.slice(-6).toUpperCase()}
                      </td>
                      <td data-label="ลูกค้า" className="px-6 py-4">
                        <div className="font-medium text-slate-800">{order.user?.name || 'ลูกค้าที่ไม่ระบุชื่อ'}</div>
                        <div className="text-xs text-slate-400">{order.user?.email}</div>
                      </td>
                      <td data-label="วันที่สั่งซื้อ" className="px-6 py-4 text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString('th-TH', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td data-label="สถานะ" className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <select
                            disabled={updatingId === order.id}
                            value={order.status}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className={`px-3 py-1 rounded-full text-xs font-semibold border focus:outline-none cursor-pointer ${statusInfo.color}`}
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          {updatingId === order.id && <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />}
                        </div>
                      </td>
                      <td data-label="ยอดรวม" className="px-6 py-4 font-bold text-slate-800">
                        ฿{order.totalAmount.toLocaleString()}
                      </td>
                      <td data-label="จัดการ" className="px-6 py-4 text-right">
                        <div className="flex justify-end items-center gap-1.5">
                          <button
                            onClick={() => handleOpenModal(order)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            รายละเอียด
                          </button>
                          <button
                            onClick={() => handleDeleteOrder(order.id)}
                            disabled={updatingId === order.id}
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="ลบคำสั่งซื้อนี้"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="admin-mobile-modal fixed inset-0 z-[300] flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" className="my-2 max-h-[94dvh] w-full max-w-4xl space-y-5 overflow-y-auto rounded-2xl border border-sky-100 bg-white p-4 shadow-xl sm:my-6 sm:p-6">
            <div className="relative flex flex-col gap-3 border-b border-slate-100 pb-4 pr-10 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="text-lg font-bold text-slate-800">
                  รายละเอียดคำสั่งซื้อ: {selectedOrder.id.slice(-6).toUpperCase()}
                </h3>
                <p className="text-xs text-slate-400">
                  สั่งซื้อเมื่อ {new Date(selectedOrder.createdAt).toLocaleString('th-TH')}
                </p>
              </div>
              <div className="flex w-full sm:w-auto">
                <button
                  onClick={() => handleDeleteOrder(selectedOrder.id)}
                  disabled={updatingId === selectedOrder.id}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-100 sm:w-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  ลบคำสั่งซื้อนี้
                </button>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="absolute right-0 top-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                aria-label="ปิดหน้าต่างรายละเอียดคำสั่งซื้อ"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 2-Column Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Left Column (7 cols): Customer Info & Order Items */}
              <div className="md:col-span-7 space-y-5">
                {/* Customer & Address Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600">
                  <div>
                    <span className="font-semibold text-slate-800 uppercase block mb-1">ข้อมูลลูกค้า</span>
                    <p className="font-medium text-slate-700">{selectedOrder.user?.name || 'ไม่มีข้อมูล'}</p>
                    <p className="break-all text-slate-500">{selectedOrder.user?.email}</p>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-800 uppercase block mb-1">ที่อยู่จัดส่ง</span>
                    {selectedOrder.address ? (
                      <>
                        <p className="font-medium text-slate-700">
                          {selectedOrder.address.recipientName} ({selectedOrder.address.phone})
                        </p>
                        <p className="text-slate-500 line-clamp-2">
                          {selectedOrder.address.fullAddress}, {selectedOrder.address.subDistrict},{' '}
                          {selectedOrder.address.district}, {selectedOrder.address.province}{' '}
                          {selectedOrder.address.postalCode}
                        </p>
                      </>
                    ) : (
                      <p className="text-slate-400 italic">ไม่พบข้อมูลที่อยู่จัดส่ง</p>
                    )}
                  </div>
                </div>

                {/* Order Items with Scrollbar */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-xs text-slate-700 uppercase">
                      สินค้าที่สั่งซื้อ ({selectedOrder.orderItems?.length || 0})
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-y-auto max-h-[260px] pr-1">
                    {selectedOrder.orderItems && selectedOrder.orderItems.length > 0 ? (
                      selectedOrder.orderItems.map((item) => (
                        <div key={item.id} className="flex items-start gap-3 bg-white p-3 sm:items-center">
                          <div className="w-12 h-12 relative rounded-lg bg-slate-50 overflow-hidden flex-shrink-0 border border-slate-200">
                            {item.product?.imageUrl && (
                              <Image src={item.product.imageUrl} alt={item.product?.name || 'สินค้า'} fill className="object-cover" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="line-clamp-2 text-sm font-semibold leading-snug text-slate-800 sm:line-clamp-1">{item.product?.name || 'สินค้าที่ถูกลบแล้ว'}</p>
                            <p className="text-xs text-slate-400">
                              {item.size ? `ขนาด: ${item.size} ` : ''}
                              {item.color ? `| สี: ${item.color}` : ''}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-bold text-sm text-slate-800">฿{(item.price * item.quantity).toLocaleString()}</p>
                            <p className="text-xs text-slate-400">
                              ฿{item.price.toLocaleString()} x {item.quantity}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-xs text-slate-400 italic bg-white">
                        (สินค้าในคำสั่งซื้อนี้ถูกลบออกจากคลังสินค้าแล้ว)
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column (5 cols): Payment Slip & Shipping Management */}
              <div className="md:col-span-5 space-y-5 flex flex-col justify-between">
                <div className="space-y-5">
                  {/* Payment Slip */}
                  {selectedOrder.payment?.slipUrl ? (
                    <div className="space-y-2">
                      <span className="font-semibold text-xs text-slate-700 uppercase block">หลักฐานการชำระเงิน</span>
                      <div 
                        onClick={() => setViewingSlipUrl(getPaymentSlipSource(selectedOrder.payment!)!)}
                        className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-100/80 transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-16 relative rounded-lg bg-white overflow-hidden border border-slate-200 shadow-2xs shrink-0 group-hover:scale-105 transition-transform">
                            <Image src={getPaymentSlipSource(selectedOrder.payment)!} alt="หลักฐานการชำระเงิน" fill className="object-cover" unoptimized />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 truncate">รูปภาพหลักฐานการชำระเงิน</p>
                            <p className="text-[11px] text-brand-blue-600 font-medium">คลิกเพื่อดูตัวอย่าง</p>
                          </div>
                        </div>
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setViewingSlipUrl(getPaymentSlipSource(selectedOrder.payment!)!);
                          }}
                          className="px-3 py-2 bg-brand-blue-600 hover:bg-brand-blue-700 text-white text-xs font-bold rounded-lg transition shadow-xs whitespace-nowrap cursor-pointer shrink-0"
                        >
                          เปิดดูสลิป
                        </button>
                      </div>
                      {(() => {
                        const verification = AI_VERIFICATION_LABELS[selectedOrder.payment?.aiVerificationStatus || 'PENDING']
                          || AI_VERIFICATION_LABELS.PENDING;
                        return (
                          <div className={`rounded-xl border p-3 ${verification.className}`}>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold">ผลการช่วยตรวจสอบด้วย Gemini</span>
                              <span className="rounded-full border border-current/20 bg-white/60 px-2.5 py-1 text-[11px] font-bold">
                                {verification.label}
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed">
                              {selectedOrder.payment?.aiVerificationMessage || 'ระบบกำลังประมวลผลหลักฐานการชำระเงิน'}
                            </p>
                            {selectedOrder.payment?.transactionId && (
                              <p className="mt-2 break-all text-[11px]">
                                เลขอ้างอิงธุรกรรม: <strong>{selectedOrder.payment.transactionId}</strong>
                              </p>
                            )}
                            <p className="mt-2 text-[10px] opacity-75">
                              ผลนี้ใช้ประกอบการตรวจสอบเท่านั้น ผู้ดูแลต้องตรวจสอบสลิปก่อนอนุมัติทุกครั้ง
                            </p>
                          </div>
                        );
                      })()}
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-center text-xs text-slate-400">
                      ยังไม่มีหลักฐานการชำระเงิน
                    </div>
                  )}

                  {/* Shipping & Tracking Management Card */}
                  <div className="space-y-2">
                    <span className="font-semibold text-xs text-slate-700 uppercase block">
                      🚚 จัดการจัดส่งและเลขพัสดุ
                    </span>
                    <div className="bg-indigo-50/60 p-4 rounded-xl border border-indigo-100 space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-indigo-950 mb-1">ผู้ให้บริการขนส่ง</label>
                        <select
                          value={shippingProvider}
                          onChange={(e) => setShippingProvider(e.target.value)}
                          className="w-full bg-white border border-indigo-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                        >
                          <option value="ไปรษณีย์ไทย (EMS)">ไปรษณีย์ไทย (EMS)</option>
                          <option value="Kerry Express">Kerry Express</option>
                          <option value="Flash Express">Flash Express</option>
                          <option value="J&T Express">J&T Express</option>
                          <option value="SPX Express">SPX Express</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-indigo-950 mb-1">เลขพัสดุ</label>
                        <input
                          type="text"
                          placeholder="เช่น TH123456789TH"
                          value={trackingNo}
                          onChange={(e) => setTrackingNo(e.target.value)}
                          className="w-full bg-white border border-indigo-200 rounded-lg px-3 py-2 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={handleSaveTracking}
                          disabled={!trackingNo.trim() || updatingId === selectedOrder.id}
                          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {updatingId === selectedOrder.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Truck className="w-3.5 h-3.5" />}
                          บันทึกและจัดส่งแล้ว
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment & Summary */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
                  <div>
                    <span className="text-[11px] text-slate-400 block uppercase font-semibold">วิธีชำระเงิน</span>
                    <span className="font-bold text-sm text-slate-700">
                      พร้อมเพย์คิวอาร์
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block uppercase font-semibold">ยอดรวมสุทธิ</span>
                    <span className="font-extrabold text-xl text-brand-blue-600">
                      ฿{selectedOrder.totalAmount.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slip Image Pop-up Modal */}
      {viewingSlipUrl && (
        <div 
          onClick={() => setViewingSlipUrl(null)} 
          className="fixed inset-0 z-[300] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="relative flex max-h-[94dvh] w-full max-w-md flex-col items-center overflow-hidden rounded-2xl border border-white/20 bg-white p-3 shadow-2xl"
          >
            <div className="w-full flex justify-between items-center px-3 py-2 border-b border-slate-100 mb-2">
              <span className="font-bold text-sm text-slate-800 flex items-center gap-2">
                ตรวจสอบหลักฐานการชำระเงิน
              </span>
              <button 
                onClick={() => setViewingSlipUrl(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative w-full h-[65vh] bg-slate-900/5 rounded-xl overflow-hidden flex items-center justify-center">
              <Image src={viewingSlipUrl} alt="หลักฐานการชำระเงินฉบับเต็ม" fill className="object-contain" unoptimized />
            </div>
            <div className="w-full pt-3 pb-2 flex flex-wrap items-center justify-between gap-2 px-3 bg-slate-50 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleVerifyPayment('COMPLETED')}
                  disabled={updatingId === selectedOrder?.id}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 sm:px-4"
                >
                  <CheckCircle className="w-4 h-4" /> อนุมัติหลักฐาน
                </button>
                <button
                  type="button"
                  onClick={() => handleVerifyPayment('FAILED')}
                  disabled={updatingId === selectedOrder?.id}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700 sm:px-4"
                >
                  <XCircle className="w-4 h-4" /> ❌ ปฏิเสธ (คืนสต๊อก)
                </button>
              </div>
              <a 
                href={viewingSlipUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-brand-blue-600 hover:underline font-bold"
              >
                เปิดไฟล์ต้นฉบับ ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
