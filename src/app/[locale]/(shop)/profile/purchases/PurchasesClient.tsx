'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Package, Truck, CheckCircle2, Clock, XCircle, MessageSquare, RotateCcw, Star, FileText } from 'lucide-react';
import { toast } from 'sonner';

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
  orderItems: OrderItem[];
}

export default function PurchasesClient({ initialOrders }: { initialOrders: Order[] }) {
  const [activeTab, setActiveTab] = useState('all');

  const countByStatus = (status: string) => {
    return initialOrders.filter((o) => o.status === status).length;
  };

  const TABS = [
    { id: 'all', label: 'All / ทั้งหมด', count: initialOrders.length },
    { id: 'PENDING', label: 'To Pay / รอชำระ', count: countByStatus('PENDING') },
    { id: 'PROCESSING', label: 'To Ship / รอจัดส่ง', count: countByStatus('PROCESSING') },
    { id: 'SHIPPED', label: 'To Receive / รอรับสินค้า', count: countByStatus('SHIPPED') },
    { id: 'DELIVERED', label: 'Completed / สำเร็จแล้ว', count: countByStatus('DELIVERED') },
    { id: 'CANCELLED', label: 'Cancelled / ยกเลิก', count: countByStatus('CANCELLED') },
  ];

  const filteredOrders = activeTab === 'all' 
    ? initialOrders 
    : initialOrders.filter(o => o.status === activeTab);

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'PENDING':
        return { text: 'Waiting for Payment / Verifying', color: 'text-amber-600 bg-amber-50 border-amber-200', icon: <Clock className="w-4 h-4 text-amber-500" /> };
      case 'PROCESSING':
        return { text: 'Preparing to Ship', color: 'text-blue-600 bg-blue-50 border-blue-200', icon: <Package className="w-4 h-4 text-blue-500" /> };
      case 'SHIPPED':
        return { text: 'Shipped / Out for Delivery', color: 'text-purple-600 bg-purple-50 border-purple-200', icon: <Truck className="w-4 h-4 text-purple-500" /> };
      case 'DELIVERED':
        return { text: 'Order Completed', color: 'text-emerald-600 bg-emerald-50 border-emerald-200', icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" /> };
      case 'CANCELLED':
        return { text: 'Cancelled', color: 'text-rose-600 bg-rose-50 border-rose-200', icon: <XCircle className="w-4 h-4 text-rose-500" /> };
      default:
        return { text: status, color: 'text-slate-600 bg-slate-50 border-slate-200', icon: <Clock className="w-4 h-4 text-slate-500" /> };
    }
  };

  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-xl md:text-2xl font-extrabold text-slate-900">My Purchases</h1>
        <p className="text-xs md:text-sm text-slate-500 mt-1">Track your order status, delivery progress, and purchase history.</p>
      </div>

      {/* Shopee Style Status Tabs */}
      <div className="flex items-center overflow-x-auto border-b border-slate-200 bg-white rounded-t-2xl shadow-2xs no-scrollbar">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-3.5 text-xs md:text-sm font-bold shrink-0 border-b-2 transition-all cursor-pointer ${
              activeTab === tab.id 
                ? 'border-brand-blue-600 text-brand-blue-600 bg-blue-50/40' 
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === tab.id ? 'bg-brand-blue-600 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Order Cards List or Empty State */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-b-2xl border border-slate-200/80 p-16 text-center shadow-2xs space-y-4">
          <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-800 text-lg">No orders found in this tab</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              You don&apos;t have any orders with this status right now. Start exploring our vintage collections!
            </p>
          </div>
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 bg-gradient-to-r from-brand-blue-600 to-cyan-600 hover:from-brand-blue-700 hover:to-cyan-700 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-sm transition-all"
          >
            Explore Vintage Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const statusDisplay = getStatusDisplay(order.status);
            return (
              <div key={order.id} className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden transition-all hover:border-slate-300">
                
                {/* Order Header / Shop Bar */}
                <div className="p-4 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2 font-bold text-slate-800">
                    <Package className="w-4 h-4 text-brand-blue-600" />
                    <span>Oldie Goodie Store</span>
                    <span className="text-slate-300">|</span>
                    <span className="text-xs text-slate-500 font-medium">Order ID: #{order.id.slice(0, 8)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-medium">{formatDate(order.createdAt)}</span>
                    <span className="text-slate-300">|</span>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${statusDisplay.color}`}>
                      {statusDisplay.icon} {statusDisplay.text}
                    </span>
                  </div>
                </div>

                {/* Order Items */}
                <div className="divide-y divide-slate-100">
                  {order.orderItems.map((item) => (
                    <div key={item.id} className="p-4 flex items-center gap-4 hover:bg-slate-50/50 transition-colors">
                      <img 
                        src={item.product.imageUrl || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80'} 
                        alt={item.product.name} 
                        className="w-16 h-16 md:w-20 md:h-20 rounded-xl object-cover border border-slate-200/80 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-900 text-sm md:text-base truncate">{item.product.name}</h4>
                        <div className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                          {item.size && <span>Size: <strong className="text-slate-700">{item.size}</strong></span>}
                          {item.color && <span>Color: <strong className="text-slate-700">{item.color}</strong></span>}
                          <span>Qty: <strong className="text-slate-700">x{item.quantity}</strong></span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-extrabold text-brand-blue-600 text-base md:text-lg">
                          ฿{item.price.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Footer & Actions */}
                <div className="p-4 bg-slate-50/40 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span>Paid via: <strong className="text-slate-700">{order.payment?.provider || 'Bank Transfer'}</strong></span>
                    <span className="text-slate-300">|</span>
                    <span>Total Amount:</span>
                    <span className="text-base font-black text-brand-blue-600">฿{order.totalAmount.toLocaleString()}</span>
                  </div>

                  <div className="flex items-center gap-2.5 justify-end">
                    {order.status !== 'PENDING' && order.status !== 'CANCELLED' && (
                      <Link
                        href={`/orders/${order.id}/receipt`}
                        target="_blank"
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-slate-500" /> Receipt
                      </Link>
                    )}
                    {order.status === 'PROCESSING' || order.status === 'SHIPPED' ? (
                      <>
                        <button 
                          onClick={() => toast.info('Connecting to store chat...')}
                          className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-brand-blue-500" /> Contact Store
                        </button>
                        <button 
                          onClick={() => toast.success('Tracking status: In transit with courier.')}
                          className="px-4 py-2 bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-xs rounded-xl transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" /> Track Parcel
                        </button>
                      </>
                    ) : order.status === 'DELIVERED' ? (
                      <>
                        <button 
                          onClick={() => toast.success('Added item back to your shopping cart!')}
                          className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-brand-blue-500" /> Buy Again
                        </button>
                        <button 
                          onClick={() => toast.info('Thank you! Review form opened.')}
                          className="px-4 py-2 bg-gradient-to-r from-brand-blue-600 to-cyan-600 hover:from-brand-blue-700 text-white font-bold text-xs rounded-xl transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5 fill-white text-white" /> Rate & Review
                        </button>
                      </>
                    ) : (
                      <button 
                        onClick={() => toast.info('Your order has been received and is waiting for payment verification.')}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5 text-amber-500" /> Check Status
                      </button>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
