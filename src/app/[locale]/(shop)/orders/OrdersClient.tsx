'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Package, Truck, Clock, CheckCircle, XCircle, Copy, Check, ChevronRight, ShoppingBag } from 'lucide-react';

interface OrderItem {
  id: string;
  price: number;
  quantity: number;
  size?: string | null;
  color?: string | null;
  product: {
    name: string;
    imageUrl?: string | null;
  };
}

interface Order {
  id: string;
  createdAt: Date | string;
  totalAmount: number;
  status: string;
  trackingNo?: string | null;
  shippingProvider?: string | null;
  orderItems: OrderItem[];
  payment?: {
    provider: string;
    status: string;
  } | null;
}

const STATUS_TABS = [
  { value: 'ALL', label: 'ทั้งหมด (All)' },
  { value: 'PENDING', label: 'รอตรวจสอบ (Pending)' },
  { value: 'PROCESSING', label: 'กำลังเตรียมของ (Processing)' },
  { value: 'SHIPPED', label: 'จัดส่งแล้ว (Shipped)' },
  { value: 'DELIVERED', label: 'สำเร็จแล้ว (Delivered)' },
  { value: 'CANCELLED', label: 'ยกเลิกแล้ว (Cancelled)' },
];

export default function OrdersClient({ initialOrders }: { initialOrders: Order[] }) {
  const [activeTab, setActiveTab] = useState('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredOrders = activeTab === 'ALL'
    ? initialOrders
    : initialOrders.filter((o) => o.status === activeTab);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200"><Clock className="w-3.5 h-3.5" /> รอตรวจสอบการชำระเงิน</span>;
      case 'PROCESSING':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200"><Package className="w-3.5 h-3.5" /> กำลังเตรียมจัดส่ง</span>;
      case 'SHIPPED':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-200"><Truck className="w-3.5 h-3.5" /> จัดส่งแล้ว (กำลังขนส่ง)</span>;
      case 'DELIVERED':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200"><CheckCircle className="w-3.5 h-3.5" /> ส่งมอบสำเร็จแล้ว</span>;
      case 'CANCELLED':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200"><XCircle className="w-3.5 h-3.5" /> ยกเลิกรายการแล้ว</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">{status}</span>;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 md:py-12">
      {/* Page Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <ShoppingBag className="w-8 h-8 text-brand-blue-600" />
            ประวัติคำสั่งซื้อและติดตามพัสดุ
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            ตรวจสอบรายการสั่งซื้อ สถานะการชำระเงิน และเลขพัสดุทั้งหมดของคุณได้ที่นี่
          </p>
        </div>
        <Link 
          href="/"
          className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition shadow-sm self-start md:self-auto"
        >
          + สั่งซื้อสินค้าเพิ่ม
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 no-scrollbar">
        {STATUS_TABS.map((tab) => {
          const count = tab.value === 'ALL' 
            ? initialOrders.length 
            : initialOrders.filter(o => o.status === tab.value).length;
            
          return (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-4 py-2 rounded-xl text-xs md:text-sm font-bold whitespace-nowrap transition flex items-center gap-2 cursor-pointer ${
                activeTab === tab.value
                  ? 'bg-brand-blue-600 text-white shadow-md shadow-brand-blue-500/20'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                activeTab === tab.value ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-lg mx-auto my-8 shadow-sm">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Package className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">ไม่พบรายการคำสั่งซื้อในสถานะนี้</h3>
          <p className="text-sm text-slate-500 mb-6">เริ่มเลือกช้อปเสื้อผ้าวินเทจและสินค้าดีไซน์พิเศษของเราได้เลย!</p>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-sm transition shadow-md shadow-brand-blue-500/20"
          >
            ไปที่หน้าร้านค้า
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition duration-200 overflow-hidden">
              {/* Order Header Bar */}
              <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div>
                    <span className="text-xs text-slate-400 font-medium block">รหัสคำสั่งซื้อ (Order ID)</span>
                    <span className="font-mono font-bold text-sm text-slate-800">#{order.id.slice(-8).toUpperCase()}</span>
                  </div>
                  <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>
                  <div className="hidden sm:block">
                    <span className="text-xs text-slate-400 font-medium block">วันที่สั่งซื้อ</span>
                    <span className="text-sm font-semibold text-slate-700">
                      {new Date(order.createdAt).toLocaleDateString('th-TH', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
                <div>{getStatusBadge(order.status)}</div>
              </div>

              {/* Shipping Tracking Banner (If tracking exists) */}
              {order.trackingNo && (
                <div className="bg-gradient-to-r from-indigo-50 to-blue-50 px-6 py-3.5 border-b border-indigo-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-indigo-900 block">
                        จัดส่งโดย: {order.shippingProvider || 'ขนส่งมาตรฐาน'}
                      </span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-indigo-700 font-mono font-bold bg-white px-2 py-0.5 rounded border border-indigo-200 shadow-2xs">
                          {order.trackingNo}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => copyToClipboard(order.trackingNo!, order.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-600 hover:text-white text-indigo-700 text-xs font-bold border border-indigo-200 transition shadow-2xs cursor-pointer"
                  >
                    {copiedId === order.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" /> <span className="text-emerald-600">ก๊อปปี้แล้ว!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> คัดลอกเลขพัสดุ
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Order Items Preview */}
              <div className="p-6 divide-y divide-slate-100">
                {order.orderItems.map((item) => (
                  <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 relative rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                        {item.product?.imageUrl ? (
                          <Image src={item.product.imageUrl} alt={item.product.name} fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300">🖼️</div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm md:text-base text-slate-900">{item.product?.name || 'สินค้าวินเทจ'}</h4>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          {item.size && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-semibold">
                              Size: {item.size}
                            </span>
                          )}
                          {item.color && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-semibold">
                              Color: {item.color}
                            </span>
                          )}
                          <span className="text-xs text-slate-400">จำนวน {item.quantity} ชิ้น</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-extrabold text-sm md:text-base text-slate-900">
                        ฿{(item.price * item.quantity).toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-400 block sm:hidden">
                        (฿{item.price} x {item.quantity})
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Footer / Total */}
              <div className="bg-slate-50/50 px-6 py-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                  <span>ช่องทางชำระเงิน:</span>
                  <span className="font-bold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                    {order.payment?.provider === 'PROMPTPAY' ? '📲 สแกน PromptPay QR' : '🏦 โอนเงินผ่านธนาคาร'}
                  </span>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block font-medium">ยอดชำระสุทธิ (Total)</span>
                    <span className="text-lg md:text-xl font-black text-brand-blue-600">
                      ฿{order.totalAmount.toLocaleString()}
                    </span>
                  </div>
                  <Link
                    href={`/orders/${order.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-brand-blue-600 text-white text-xs font-bold transition shadow-sm group"
                  >
                    ดูรายละเอียดออเดอร์
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
