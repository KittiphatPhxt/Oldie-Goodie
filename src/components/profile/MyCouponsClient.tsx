'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Ticket, 
  Truck, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight, 
  Copy, 
  Check,
  Plus,
  ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';

export interface UserCouponItem {
  id: string;
  claimedAt: string;
  isUsed: boolean;
  usedAt: string | null;
  coupon: {
    id: string;
    code: string;
    description?: string | null;
    discountType: string;
    discountValue: number;
    minSpend: number;
    maxSpend?: number | null;
    expiresAt: string | null;
    isActive: boolean;
  };
  status: {
    canUse: boolean;
    isExpired: boolean;
    isOutOfStock: boolean;
    isExpiringSoon: boolean;
    daysRemaining: number | null;
    hoursRemaining: number | null;
  };
}

interface MyCouponsClientProps {
  coupons: UserCouponItem[];
}

export default function MyCouponsClient({ coupons }: MyCouponsClientProps) {
  const [activeTab, setActiveTab] = useState<'CAN_USE' | 'EXPIRING' | 'USED' | 'EXPIRED'>('CAN_USE');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const canUseCoupons = coupons.filter((c) => c.status.canUse);
  const expiringCoupons = coupons.filter((c) => c.status.canUse && c.status.isExpiringSoon);
  const usedCoupons = coupons.filter((c) => c.isUsed);
  const expiredCoupons = coupons.filter((c) => !c.isUsed && c.status.isExpired);

  const displayedCoupons = () => {
    switch (activeTab) {
      case 'CAN_USE':
        return canUseCoupons;
      case 'EXPIRING':
        return expiringCoupons;
      case 'USED':
        return usedCoupons;
      case 'EXPIRED':
        return expiredCoupons;
      default:
        return canUseCoupons;
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`คัดลอกโค้ด "${code}" แล้ว`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const list = displayedCoupons();

  const tabItems = [
    { id: 'CAN_USE', label: 'ใช้งานได้', count: canUseCoupons.length, alert: false },
    { id: 'EXPIRING', label: 'ใกล้หมดอายุ', count: expiringCoupons.length, alert: expiringCoupons.length > 0 },
    { id: 'USED', label: 'ใช้แล้ว', count: usedCoupons.length, alert: false },
    { id: 'EXPIRED', label: 'หมดอายุ', count: expiredCoupons.length, alert: false },
  ] as const;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2.5">
            <div className="p-2.5 bg-amber-500/10 text-amber-600 rounded-xl border border-amber-200/50">
              <Ticket className="w-5 h-5 sm:w-6 sm:h-6 -rotate-6" strokeWidth={2} />
            </div>
            <span>คูปองของฉัน</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            คูปองที่คุณกดรับไว้ทั้งหมด สามารถเลือกใช้ลดราคาได้ในขั้นตอนการชำระเงิน
          </p>
        </div>

        <Link
          href="/coupons"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-brand-blue-600 text-white font-bold text-xs sm:text-sm shadow-xs hover:shadow-md transition-all shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-amber-300" strokeWidth={2.5} />
          <span>เก็บคูปองเพิ่ม</span>
          <ArrowRight className="w-4 h-4 ml-0.5" />
        </Link>
      </div>

      {/* Filter Tabs with Framer Motion layoutId */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-slate-100">
        {tabItems.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors shrink-0 cursor-pointer flex items-center gap-2 ${
                isActive ? 'text-slate-950 font-black' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] transition-colors ${
                  tab.alert
                    ? 'bg-amber-100 text-amber-800 font-black animate-pulse'
                    : isActive
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>

              {isActive && (
                <motion.div
                  layoutId="activeMyCouponsTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-950 rounded-full"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Coupons List with AnimatePresence */}
      <AnimatePresence mode="wait">
        {list.length === 0 ? (
          <motion.div
            key="empty-state"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="py-16 text-center border-2 border-dashed border-slate-200 rounded-2xl p-8"
          >
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
              <Ticket className="w-7 h-7" strokeWidth={1.75} />
            </div>
            <h4 className="font-bold text-slate-800 text-base">
              {activeTab === 'CAN_USE'
                ? 'คุณยังไม่มีคูปองที่ใช้งานได้ในขณะนี้'
                : activeTab === 'EXPIRING'
                ? 'ไม่มีคูปองที่ใกล้หมดอายุ'
                : activeTab === 'USED'
                ? 'ยังไม่มีประวัติการใช้คูปอง'
                : 'ไม่มีคูปองที่หมดอายุ'}
            </h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              {activeTab === 'CAN_USE'
                ? 'กดปุ่มด้านล่างเพื่อไปเก็บโค้ดส่วนลดและโค้ดส่งฟรีสุดคุ้ม'
                : 'คูปองที่คุณกดรับไว้จะแสดงที่นี่'}
            </p>
            {activeTab === 'CAN_USE' && (
              <Link
                href="/coupons"
                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-brand-blue-600 text-white font-bold text-xs sm:text-sm shadow-xs transition-all hover:scale-105"
              >
                <Ticket className="w-4 h-4 text-amber-300" />
                <span>ไปศูนย์รวมคูปอง</span>
              </Link>
            )}
          </motion.div>
        ) : (
          <motion.div
            key={activeTab}
            initial="hidden"
            animate="show"
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: { staggerChildren: 0.05 },
              },
            }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {list.map((item) => {
              const coupon = item.coupon;
              const isFreeShip = coupon.discountType === 'FREE_SHIPPING';
              const isPercent = coupon.discountType === 'PERCENTAGE';
              const isDimmed = item.isUsed || item.status.isExpired;

              return (
                <motion.div
                  key={item.id}
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    show: { opacity: 1, y: 0 },
                  }}
                  whileHover={{ y: -2 }}
                  className={`relative bg-white rounded-2xl border transition-all flex overflow-hidden ${
                    isDimmed
                      ? 'border-slate-200 opacity-60 grayscale-[30%]'
                      : item.status.isExpiringSoon
                      ? 'border-amber-300 shadow-xs'
                      : 'border-slate-200 shadow-xs hover:border-slate-400 hover:shadow-md'
                  }`}
                >
                  {/* Left Ticket Stub */}
                  <div
                    className={`w-28 sm:w-32 shrink-0 p-3 flex flex-col items-center justify-center text-center relative text-white select-none ${
                      isDimmed
                        ? 'bg-slate-400'
                        : isFreeShip
                        ? 'bg-gradient-to-br from-emerald-600 to-teal-800'
                        : isPercent
                        ? 'bg-gradient-to-br from-slate-900 to-indigo-950'
                        : 'bg-gradient-to-br from-amber-600 to-orange-700'
                    }`}
                  >
                    {isFreeShip ? (
                      <>
                        <Truck className="w-5 h-5 mb-1 text-emerald-100" strokeWidth={1.8} />
                        <span className="text-base sm:text-lg font-black tracking-tight leading-none">
                          ส่งฟรี
                        </span>
                        <span className="text-[10px] text-emerald-100 mt-1">
                          ขั้นต่ำ ฿{coupon.minSpend}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-xl sm:text-2xl font-black tracking-tight leading-none">
                          {isPercent ? `${coupon.discountValue}%` : `฿${coupon.discountValue}`}
                        </span>
                        <span className="text-[10px] font-bold text-white/90 mt-1">
                          ส่วนลด
                        </span>
                        <span className="text-[9px] text-white/80 mt-0.5">
                          ขั้นต่ำ ฿{coupon.minSpend}
                        </span>
                      </>
                    )}

                    {/* Perforated Notches */}
                    <div className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-slate-50 border border-slate-200" />
                    <div className="absolute -bottom-3 -right-3 w-6 h-6 rounded-full bg-slate-50 border border-slate-200" />
                  </div>

                  {/* Right Ticket Body */}
                  <div className="flex-1 p-3.5 sm:p-4 flex flex-col justify-between border-l border-dashed border-slate-200 relative min-w-0">
                    
                    <div>
                      {/* Header Row: Code & Expiry Badge */}
                      <div className="flex items-center justify-between gap-1.5 mb-1.5 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-black text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                            {coupon.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(coupon.code)}
                            className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer transition-colors"
                            title="คัดลอกรหัสโค้ด"
                          >
                            {copiedCode === coupon.code ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {/* Status Badges */}
                        {item.isUsed ? (
                          <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-slate-400" />
                            ใช้แล้ว
                          </span>
                        ) : item.status.isExpired ? (
                          <span className="text-[10px] font-bold bg-red-50 text-red-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            หมดอายุ
                          </span>
                        ) : item.status.daysRemaining !== null ? (
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                            item.status.isExpiringSoon 
                              ? 'bg-amber-100 text-amber-800 animate-pulse'
                              : 'bg-brand-blue-100 text-brand-blue-700'
                          }`}>
                            <Clock className={`w-3 h-3 ${item.status.isExpiringSoon ? 'text-amber-600' : 'text-brand-blue-600'}`} />
                            {item.status.daysRemaining > 0
                              ? `เหลือ ${item.status.daysRemaining} วัน`
                              : `เหลือ ${item.status.hoursRemaining || 1} ชม.`}
                          </span>
                        ) : null}
                      </div>

                      <h4 className="font-bold text-slate-900 text-sm line-clamp-1">
                        {coupon.description || (isFreeShip ? 'โค้ดจัดส่งฟรีทั่วประเทศ' : `ส่วนลด ฿${coupon.discountValue}`)}
                      </h4>

                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {coupon.minSpend > 0 ? `ช้อปครบ ฿${coupon.minSpend.toLocaleString()}` : 'ไม่มีขั้นต่ำ'}
                        {coupon.maxSpend ? ` (ลดสูงสุด ฿${coupon.maxSpend.toLocaleString()})` : ''}
                      </p>
                    </div>

                    {/* Footer Row: Expiry date & Use Button */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 truncate">
                        <Clock className="w-3 h-3 shrink-0" />
                        {coupon.expiresAt
                          ? `ถึง ${new Date(coupon.expiresAt).toLocaleDateString('th-TH', {
                              day: 'numeric',
                              month: 'short',
                              year: '2-digit',
                            })}`
                          : 'ไม่มีวันหมดอายุ'}
                      </span>

                      {item.status.canUse && (
                        <Link
                          href="/products"
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-slate-900 hover:bg-brand-blue-600 text-white font-bold text-xs shadow-2xs transition-all hover:scale-105 shrink-0"
                        >
                          <span>ใช้คูปอง</span>
                          <ChevronRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>

                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
