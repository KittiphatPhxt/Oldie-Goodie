'use client';

import { useState } from 'react';
import { Eye, Clock, Package, Truck, CheckCircle, XCircle, X, Loader2, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { updateOrderStatus, updateOrderTracking, verifyOrderPayment, deleteOrder } from '@/app/actions/admin';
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
  provider: string;
  status: string;
  slipUrl: string | null;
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
  { value: 'PENDING', label: 'Pending', icon: Clock, color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  { value: 'PROCESSING', label: 'Processing', icon: Package, color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { value: 'SHIPPED', label: 'Shipped', icon: Truck, color: 'bg-purple-100 text-purple-700 border-purple-200' },
  { value: 'DELIVERED', label: 'Delivered', icon: CheckCircle, color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { value: 'CANCELLED', label: 'Cancelled', icon: XCircle, color: 'bg-rose-100 text-rose-700 border-rose-200' },
];

export default function OrdersClient({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [viewingSlipUrl, setViewingSlipUrl] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [trackingNo, setTrackingNo] = useState('');
  const [shippingProvider, setShippingProvider] = useState('ไปรษณีย์ไทย (EMS)');

  const handleOpenModal = (order: Order) => {
    setSelectedOrder(order);
    setTrackingNo(order.trackingNo || '');
    setShippingProvider(order.shippingProvider || 'ไปรษณีย์ไทย (EMS)');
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
    } catch (err: any) {
      toast.error('เกิดข้อผิดพลาด: ' + err.message);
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
    } catch (err: any) {
      toast.error('เกิดข้อผิดพลาด: ' + err.message);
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
    } catch (err: any) {
      toast.error(err.message || 'Failed to update order status');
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
        throw new Error(res.error || 'Failed to delete order');
      }
      setOrders(orders.filter((o) => o.id !== orderId));
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(null);
      }
      toast.success('ลบคำสั่งซื้อเรียบร้อยแล้ว!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete order');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Orders</h2>
        <p className="text-sm text-slate-500">Track and manage customer purchases and order fulfillment</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {orders.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <p>No orders placed yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => {
                  const statusInfo = STATUS_OPTIONS.find((s) => s.value === order.status) || STATUS_OPTIONS[0];
                  const StatusIcon = statusInfo.icon;

                  return (
                    <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-700">
                        ORD-{order.id.slice(-6).toUpperCase()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-800">{order.user?.name || 'Guest User'}</div>
                        <div className="text-xs text-slate-400">{order.user?.email}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-6 py-4">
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
                      <td className="px-6 py-4 font-bold text-slate-800">
                        ฿{order.totalAmount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end items-center gap-1.5">
                          <button
                            onClick={() => handleOpenModal(order)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Details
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
        <div className="fixed inset-0 z-[200] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-xl border border-slate-100 space-y-6 my-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Order Details: ORD-{selectedOrder.id.slice(-6).toUpperCase()}
                </h3>
                <p className="text-xs text-slate-400">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString('en-GB')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDeleteOrder(selectedOrder.id)}
                  disabled={updatingId === selectedOrder.id}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  ลบคำสั่งซื้อนี้
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 2-Column Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Left Column (7 cols): Customer Info & Order Items */}
              <div className="md:col-span-7 space-y-5">
                {/* Customer & Address Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600">
                  <div>
                    <span className="font-semibold text-slate-800 uppercase block mb-1">Customer Info</span>
                    <p className="font-medium text-slate-700">{selectedOrder.user?.name || 'N/A'}</p>
                    <p className="text-slate-500 truncate">{selectedOrder.user?.email}</p>
                  </div>

                  <div>
                    <span className="font-semibold text-slate-800 uppercase block mb-1">Shipping Address</span>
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
                      <p className="text-slate-400 italic">No shipping address recorded</p>
                    )}
                  </div>
                </div>

                {/* Order Items with Scrollbar */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-xs text-slate-700 uppercase">
                      Items Purchased ({selectedOrder.orderItems?.length || 0})
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-y-auto max-h-[260px] pr-1">
                    {selectedOrder.orderItems && selectedOrder.orderItems.length > 0 ? (
                      selectedOrder.orderItems.map((item) => (
                        <div key={item.id} className="p-3 flex items-center gap-3 bg-white">
                          <div className="w-12 h-12 relative rounded-lg bg-slate-50 overflow-hidden flex-shrink-0 border border-slate-200">
                            {item.product?.imageUrl && (
                              <Image src={item.product.imageUrl} alt={item.product?.name || 'Product'} fill className="object-cover" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm text-slate-800 truncate">{item.product?.name || 'Deleted Product'}</p>
                            <p className="text-xs text-slate-400">
                              {item.size ? `Size: ${item.size} ` : ''}
                              {item.color ? `| Color: ${item.color}` : ''}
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
                      <span className="font-semibold text-xs text-slate-700 uppercase block">Payment Slip / หลักฐานชำระเงิน</span>
                      <div 
                        onClick={() => setViewingSlipUrl(selectedOrder.payment!.slipUrl!)}
                        className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-100/80 transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-16 relative rounded-lg bg-white overflow-hidden border border-slate-200 shadow-2xs shrink-0 group-hover:scale-105 transition-transform">
                            <Image src={selectedOrder.payment.slipUrl} alt="Payment Slip" fill className="object-cover" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 truncate">Attached Slip Image</p>
                            <p className="text-[11px] text-brand-blue-600 font-medium">Click to preview</p>
                          </div>
                        </div>
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setViewingSlipUrl(selectedOrder.payment!.slipUrl!);
                          }}
                          className="px-3 py-2 bg-brand-blue-600 hover:bg-brand-blue-700 text-white text-xs font-bold rounded-lg transition shadow-xs whitespace-nowrap cursor-pointer shrink-0"
                        >
                          เปิดดูสลิป
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-center text-xs text-slate-400">
                      No payment slip attached
                    </div>
                  )}

                  {/* Shipping & Tracking Management Card */}
                  <div className="space-y-2">
                    <span className="font-semibold text-xs text-slate-700 uppercase block">
                      🚚 จัดการจัดส่งและเลขพัสดุ
                    </span>
                    <div className="bg-indigo-50/60 p-4 rounded-xl border border-indigo-100 space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-indigo-950 mb-1">ขนส่ง (Shipping Provider)</label>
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
                        <label className="block text-xs font-bold text-indigo-950 mb-1">เลขพัสดุ (Tracking Number)</label>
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
                    <span className="text-[11px] text-slate-400 block uppercase font-semibold">Payment Method</span>
                    <span className="font-bold text-sm text-slate-700">
                      {selectedOrder.payment?.provider || 'Standard Payment'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block uppercase font-semibold">Total Amount</span>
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
            className="relative max-w-md w-full bg-white p-3 rounded-2xl shadow-2xl overflow-hidden flex flex-col items-center cursor-default border border-white/20" 
          >
            <div className="w-full flex justify-between items-center px-3 py-2 border-b border-slate-100 mb-2">
              <span className="font-bold text-sm text-slate-800 flex items-center gap-2">
                <span>🖼️</span> Payment Slip Verification
              </span>
              <button 
                onClick={() => setViewingSlipUrl(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative w-full h-[65vh] bg-slate-900/5 rounded-xl overflow-hidden flex items-center justify-center">
              <Image src={viewingSlipUrl} alt="Full Payment Slip" fill className="object-contain" />
            </div>
            <div className="w-full pt-3 pb-2 flex flex-wrap items-center justify-between gap-2 px-3 bg-slate-50 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleVerifyPayment('COMPLETED')}
                  disabled={updatingId === selectedOrder?.id}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" /> ✅ อนุมัติสลิป (Approve)
                </button>
                <button
                  type="button"
                  onClick={() => handleVerifyPayment('FAILED')}
                  disabled={updatingId === selectedOrder?.id}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition shadow-sm flex items-center gap-1.5 cursor-pointer"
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
                Open Original File ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
