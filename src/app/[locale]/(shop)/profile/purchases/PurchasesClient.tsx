'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { ShoppingBag, Package, Truck, CheckCircle2, Clock, XCircle, RotateCcw, Star, FileText, Copy, ExternalLink, X } from 'lucide-react';
import { toast } from 'sonner';
import { getOrderTrackingInfo } from '@/app/actions/orders';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  size: string | null;
  color: string | null;
  product: {
    name: string;
    imageUrl: string | null;
  };
}

interface Order {
  id: string;
  createdAt: string | Date;
  totalAmount: number;
  status: string;
  payment: {
    provider: string;
    status: string;
  } | null;
  trackingNo?: string | null;
  shippingProvider?: string | null;
  orderItems: OrderItem[];
}

export default function PurchasesClient({ initialOrders }: { initialOrders: Order[] }) {
  const [activeTab, setActiveTab] = useState('all');
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [isTracking, startTrackingTransition] = useTransition();

  const countByStatus = (status: string) => {
    return initialOrders.filter((o) => o.status === status).length;
  };

  const TABS = [
    { id: 'all', label: 'ทั้งหมด', count: initialOrders.length },
    { id: 'PENDING', label: 'รอชำระเงิน', count: countByStatus('PENDING') },
    { id: 'PROCESSING', label: 'รอจัดส่ง', count: countByStatus('PROCESSING') },
    { id: 'SHIPPED', label: 'รอรับสินค้า', count: countByStatus('SHIPPED') },
    { id: 'DELIVERED', label: 'สำเร็จแล้ว', count: countByStatus('DELIVERED') },
    { id: 'CANCELLED', label: 'ยกเลิกแล้ว', count: countByStatus('CANCELLED') },
  ];

  const filteredOrders = activeTab === 'all' 
    ? initialOrders 
    : initialOrders.filter(o => o.status === activeTab);

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'PENDING':
        return { text: 'รอชำระเงิน / รอตรวจสอบ', color: 'text-amber-600 bg-amber-50 border-amber-200', icon: <Clock className="w-4 h-4 text-amber-500" /> };
      case 'PROCESSING':
        return { text: 'กำลังเตรียมจัดส่ง', color: 'text-blue-600 bg-blue-50 border-blue-200', icon: <Package className="w-4 h-4 text-blue-500" /> };
      case 'SHIPPED':
        return { text: 'จัดส่งแล้ว / อยู่ระหว่างนำจ่าย', color: 'text-purple-600 bg-purple-50 border-purple-200', icon: <Truck className="w-4 h-4 text-purple-500" /> };
      case 'DELIVERED':
        return { text: 'คำสั่งซื้อเสร็จสมบูรณ์', color: 'text-emerald-600 bg-emerald-50 border-emerald-200', icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" /> };
      case 'CANCELLED':
        return { text: 'ยกเลิกแล้ว', color: 'text-rose-600 bg-rose-50 border-rose-200', icon: <XCircle className="w-4 h-4 text-rose-500" /> };
      default:
        return { text: status, color: 'text-slate-600 bg-slate-50 border-slate-200', icon: <Clock className="w-4 h-4 text-slate-500" /> };
    }
  };

  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    return d.toLocaleDateString('th-TH', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getTrackingUrl = (provider: string) => {
    if (provider.includes('ไปรษณีย์ไทย')) return 'https://track.thailandpost.co.th';
    if (provider.includes('Kerry')) return 'https://th.kerryexpress.com/th/track';
    if (provider.includes('Flash')) return 'https://www.flashexpress.com/fle/tracking';
    if (provider.includes('J&T')) return 'https://www.jtexpress.co.th/index/query/gzquery.html';
    if (provider.includes('SPX')) return 'https://spx.co.th';
    return null;
  };

  const handleTrackParcel = (order: Order) => {
    startTrackingTransition(async () => {
      const result = await getOrderTrackingInfo(order.id);

      if (!result.success) {
        toast.error(result.error || 'ไม่สามารถตรวจสอบข้อมูลการจัดส่งได้ในขณะนี้');
        return;
      }

      if (!result.trackingNo || !result.shippingProvider) {
        toast.info('คำสั่งซื้อของท่านกำลังอยู่ระหว่างเตรียมจัดส่ง กรุณาตรวจสอบอีกครั้งเมื่อร้านค้าอัปเดตเลขพัสดุ');
        return;
      }

      setTrackingOrder({
        ...order,
        trackingNo: result.trackingNo,
        shippingProvider: result.shippingProvider,
      });
    });
  };

  const copyTrackingNo = async (trackingNo: string) => {
    await navigator.clipboard.writeText(trackingNo);
    toast.success('คัดลอกเลขพัสดุเรียบร้อยแล้ว');
  };

  return (
    <div className="space-y-5 md:space-y-7">
      <div className="rounded-2xl border border-brand-blue-100 bg-gradient-to-br from-brand-blue-50 via-white to-cyan-50 px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-bold tracking-wide text-brand-blue-600">บัญชีของฉัน</p>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">รายการสั่งซื้อของฉัน</h1>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-500 sm:text-sm">ตรวจสอบสถานะการชำระเงิน การจัดส่ง และประวัติคำสั่งซื้อของท่านได้ในที่เดียว</p>
          </div>
          <div className="shrink-0 rounded-xl border border-brand-blue-100 bg-white px-3 py-2 text-center shadow-sm">
            <div className="text-lg font-extrabold leading-none text-brand-blue-600">{initialOrders.length}</div>
            <div className="mt-1 text-[10px] font-bold text-slate-500">คำสั่งซื้อ</div>
          </div>
        </div>
      </div>

      <div className="-mx-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center overflow-x-auto px-1 no-scrollbar" role="tablist" aria-label="กรองรายการสั่งซื้อ">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`my-1.5 flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all sm:px-4 sm:text-sm ${
              activeTab === tab.id 
                ? 'bg-brand-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
        </div>
      </div>

      {/* Order Cards List or Empty State */}
      {filteredOrders.length === 0 ? (
        <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm sm:p-14">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-800 text-lg">ไม่พบรายการสั่งซื้อในหมวดนี้</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              ขณะนี้ท่านยังไม่มีคำสั่งซื้อในสถานะนี้ กรุณาเลือกชมสินค้าของเราได้ตามต้องการ
            </p>
          </div>
          <Link
            href="/" 
            className="inline-flex items-center gap-2 bg-gradient-to-r from-brand-blue-600 to-cyan-600 hover:from-brand-blue-700 hover:to-cyan-700 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-sm transition-all"
          >
            เลือกชมสินค้า
          </Link>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {filteredOrders.map((order) => {
            const statusDisplay = getStatusDisplay(order.status);
            return (
              <article key={order.id} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all hover:border-slate-300 hover:shadow-md">
                
                {/* Order Header / Shop Bar */}
                <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                  <div className="flex min-w-0 items-center gap-2 font-bold text-slate-800">
                    <Package className="w-4 h-4 text-brand-blue-600" />
                    <span>ร้าน Oldie Goodie</span>
                    <span className="hidden text-slate-300 sm:inline">|</span>
                    <span className="hidden text-xs font-medium text-slate-500 sm:inline">เลขที่คำสั่งซื้อ: #{order.id.slice(0, 8)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 sm:justify-end">
                    <span className="text-xs font-medium text-slate-400">{formatDate(order.createdAt)}</span>
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-extrabold sm:text-xs ${statusDisplay.color}`}>
                      {statusDisplay.icon} {statusDisplay.text}
                    </span>
                  </div>
                </div>

                {/* Order Items */}
                <div className="divide-y divide-slate-100">
                  {order.orderItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-3.5 transition-colors hover:bg-slate-50/50 sm:gap-4 sm:p-4">
                      {item.product.imageUrl ? (
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="h-[72px] w-[72px] shrink-0 rounded-xl border border-slate-200/80 object-cover sm:h-20 sm:w-20"
                        />
                      ) : (
                        <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-100 text-slate-400 sm:h-20 sm:w-20">
                          <Package className="w-6 h-6" aria-label="ไม่มีรูปภาพสินค้า" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="truncate text-sm font-bold text-slate-900 sm:text-base">{item.product.name}</h4>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
                          {item.size && <span>ขนาด: <strong className="text-slate-700">{item.size}</strong></span>}
                          {item.color && <span>สี: <strong className="text-slate-700">{item.color}</strong></span>}
                          <span>จำนวน: <strong className="text-slate-700">x{item.quantity}</strong></span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-sm font-extrabold text-brand-blue-600 sm:text-lg">
                          ฿{item.price.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Footer & Actions */}
                <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/40 p-3.5 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span>ชำระผ่าน: <strong className="text-slate-700">พร้อมเพย์คิวอาร์</strong></span>
                    <div className="flex items-center gap-2"><span>ยอดรวมสุทธิ:</span><span className="text-base font-black text-brand-blue-600">฿{order.totalAmount.toLocaleString()}</span></div>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:flex sm:justify-end">
                    {order.status !== 'PENDING' && order.status !== 'CANCELLED' && (
                      <Link
                        href={`/orders/${order.id}/receipt`}
                        target="_blank"
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 sm:w-auto"
                      >
                        <FileText className="w-3.5 h-3.5 text-slate-500" /> ใบเสร็จรับเงิน
                      </Link>
                    )}
                    {order.status === 'PROCESSING' || order.status === 'SHIPPED' ? (
                      <>
                        <button 
                          onClick={() => handleTrackParcel(order)}
                          disabled={isTracking}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-brand-blue-700 disabled:opacity-60 sm:w-auto"
                        >
                          <Truck className="w-3.5 h-3.5" /> {isTracking ? 'กำลังตรวจสอบ...' : 'ติดตามพัสดุ'}
                        </button>
                      </>
                    ) : order.status === 'DELIVERED' ? (
                      <>
                        <button 
                          onClick={() => toast.success('เพิ่มสินค้ากลับเข้าตะกร้าเรียบร้อยแล้ว')}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 sm:w-auto"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-brand-blue-500" /> ซื้ออีกครั้ง
                        </button>
                        <button 
                          onClick={() => toast.info('เปิดแบบฟอร์มให้คะแนนเรียบร้อยแล้ว ขอบคุณสำหรับความคิดเห็น')}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-brand-blue-600 to-cyan-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:from-brand-blue-700 sm:w-auto"
                        >
                          <Star className="w-3.5 h-3.5 fill-white text-white" /> ให้คะแนนและรีวิว
                        </button>
                      </>
                    ) : (
                      <button 
                        onClick={() => handleTrackParcel(order)}
                        disabled={isTracking}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-60 sm:w-auto"
                      >
                        <Clock className="w-3.5 h-3.5 text-amber-500" /> {isTracking ? 'กำลังตรวจสอบ...' : 'ตรวจสอบสถานะ'}
                      </button>
                    )}
                  </div>
                </div>

              </article>
            );
          })}
        </div>
      )}

      {trackingOrder?.trackingNo && trackingOrder.shippingProvider && (
        <div
          role="presentation"
          onClick={() => setTrackingOrder(null)}
          className="fixed inset-0 z-[100] bg-slate-950/45 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tracking-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-start justify-between p-6 bg-gradient-to-br from-brand-blue-600 to-cyan-600 text-white">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h2 id="tracking-modal-title" className="font-extrabold text-lg">ข้อมูลการจัดส่ง</h2>
                  <p className="text-xs text-white/80 mt-0.5">คำสั่งซื้อ #{trackingOrder.id.slice(0, 8).toUpperCase()}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTrackingOrder(null)}
                aria-label="ปิดหน้าต่างข้อมูลการจัดส่ง"
                className="p-2 rounded-xl hover:bg-white/15 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-slate-400 mb-1">ผู้ให้บริการขนส่ง</p>
                <p className="font-bold text-slate-800">{trackingOrder.shippingProvider}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 mb-1.5">เลขพัสดุ</p>
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-3">
                  <code className="flex-1 text-sm font-bold tracking-wide text-slate-800 break-all">{trackingOrder.trackingNo}</code>
                  <button
                    type="button"
                    onClick={() => copyTrackingNo(trackingOrder.trackingNo!)}
                    title="คัดลอกเลขพัสดุ"
                    className="p-2 rounded-lg text-brand-blue-600 hover:bg-brand-blue-50 transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-500">ท่านสามารถคัดลอกเลขพัสดุ หรือเปิดหน้าติดตามของผู้ให้บริการขนส่งเพื่อตรวจสอบสถานะล่าสุดได้</p>
            </div>

            <div className="px-6 pb-6">
              {getTrackingUrl(trackingOrder.shippingProvider) ? (
                <a
                  href={getTrackingUrl(trackingOrder.shippingProvider)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-sm transition-colors"
                >
                  <ExternalLink className="w-4 h-4" /> เปิดหน้าติดตามพัสดุ
                </a>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
