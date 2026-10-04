/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Ticket, 
  Truck, 
  Check, 
  Loader2, 
  LayoutGrid,
  Tag, 
  ChevronRight, 
  User, 
  Clock, 
  BadgePercent,
  Flame,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { claimCoupon } from '@/app/actions/coupons';
import { toast } from 'sonner';

export interface ClaimableCoupon {
  id: string;
  code: string;
  description?: string | null;
  discountType: string;
  discountValue: number;
  minSpend: number;
  maxSpend?: number | null;
  maxUses: number;
  usedCount: number;
  remainingUses: number;
  isOutOfStock: boolean;
  isClaimed: boolean;
  isUsed: boolean;
  newMembersOnly: boolean;
  expiresAt: string | null;
  validDays?: number | null;
}

interface CouponsCenterClientProps {
  initialCoupons: ClaimableCoupon[];
  isAuthenticated: boolean;
}

const TABS = [
  { id: 'ALL', label: 'ทั้งหมด', icon: LayoutGrid },
  { id: 'FREE_SHIPPING', label: 'โค้ดส่งฟรี', icon: Truck },
  { id: 'DISCOUNT', label: 'ส่วนลดสินค้า', icon: BadgePercent },
  { id: 'NEW_MEMBER', label: 'สมาชิกใหม่', icon: User },
] as const;

export default function CouponsCenterClient({ initialCoupons, isAuthenticated }: CouponsCenterClientProps) {
  const router = useRouter();
  const [coupons, setCoupons] = useState<ClaimableCoupon[]>(initialCoupons);
  const [activeTab, setActiveTab] = useState<'ALL' | 'FREE_SHIPPING' | 'DISCOUNT' | 'NEW_MEMBER'>('ALL');
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const handleClaim = async (couponId: string) => {
    if (!isAuthenticated) {
      toast.info('กรุณาเข้าสู่ระบบก่อนกดเก็บคูปอง', {
        action: {
          label: 'เข้าสู่ระบบ',
          onClick: () => router.push(`/sign-in?callbackUrl=/coupons`),
        },
      });
      return;
    }

    setClaimingId(couponId);
    try {
      const res = await claimCoupon(couponId);
      if (res.success) {
        toast.success(res.message || 'เก็บโค้ดเรียบร้อยแล้ว!');
        setCoupons((prev) =>
          prev.map((c) => (c.id === couponId ? { ...c, isClaimed: true } : c))
        );
      } else {
        toast.error(res.error || 'ไม่สามารถเก็บคูปองได้');
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการเก็บคูปอง');
    } finally {
      setClaimingId(null);
    }
  };

  const filteredCoupons = coupons.filter((c) => {
    if (c.isClaimed) return false;
    if (activeTab === 'FREE_SHIPPING') return c.discountType === 'FREE_SHIPPING';
    if (activeTab === 'DISCOUNT') return c.discountType === 'FIXED' || c.discountType === 'PERCENTAGE';
    if (activeTab === 'NEW_MEMBER') return c.newMembersOnly;
    return true;
  });

  const claimedCount = coupons.filter((c) => c.isClaimed).length;

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      
      {/* Hero Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-b from-brand-blue-50 via-white to-white text-slate-900 py-12 md:py-16 px-4 sm:px-6">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-blue-200/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-brand-blue-100/40 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto max-w-6xl relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-blue-100 text-brand-blue-700 text-xs font-semibold mb-3 border border-brand-blue-200 shadow-sm">
                <Tag className="w-3.5 h-3.5" />
                <span>ศูนย์รวมโค้ดส่วนลด Oldie-Goodie</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3 text-slate-800">
                <Ticket className="w-8 h-8 sm:w-10 sm:h-10 text-brand-blue-600 -rotate-6" />
                เก็บโค้ดสุดคุ้มก่อนช้อป
              </h1>
              <p className="text-slate-500 text-sm sm:text-base mt-2 max-w-xl">
                กดรับโค้ดส่วนลดและโค้ดส่งฟรีเข้ากระเป๋า แล้วเลือกใช้ในขั้นตอนชำระเงินได้ทันที!
              </p>
            </motion.div>

            {/* Quick Wallet Summary Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex items-center justify-between md:flex-col md:items-start gap-4 shrink-0 shadow-sm"
            >
              <div>
                <span className="text-xs text-slate-500 block">กระเป๋าคูปองของคุณ</span>
                <span className="text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
                  <span>เก็บแล้ว {claimedCount} ใบ</span>
                  {claimedCount > 0 && <ShieldCheck className="w-4 h-4 text-emerald-500" />}
                </span>
              </div>
              <Link
                href="/profile/coupons"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all hover:scale-105"
              >
                <span>ดูคูปองของฉัน</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 -mt-6 relative z-20">
        
        {/* Animated Filter Tabs Bar */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl p-2 shadow-xs border border-slate-200/90 flex flex-wrap items-center gap-1.5 sm:gap-2 mb-6">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer z-10 ${
                  isActive ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeFilterTab"
                    className="absolute inset-0 bg-brand-blue-600 rounded-xl shadow-xs"
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon className="w-4 h-4" strokeWidth={1.8} />
                  <span>{tab.label}</span>
                  {tab.id === 'ALL' && <span className="opacity-80">({coupons.length})</span>}
                </span>
              </button>
            );
          })}
        </div>

        {/* Coupons Grid with Staggered Framer Motion Animation */}
        <AnimatePresence mode="wait">
          {filteredCoupons.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs"
            >
              <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
                {activeTab === 'NEW_MEMBER' && coupons.some(c => c.newMembersOnly && c.isClaimed) ? (
                  <Check className="w-8 h-8 text-emerald-500" />
                ) : (
                  <Ticket className="w-8 h-8" />
                )}
              </div>
              <h3 className="font-bold text-slate-800 text-lg">
                {activeTab === 'NEW_MEMBER' && coupons.some(c => c.newMembersOnly && c.isClaimed)
                  ? 'คุณรับโค้ดสมาชิกใหม่ไปแล้ว 🎉'
                  : 'ยังไม่มีโค้ดส่วนลดในหมวดหมู่นี้'}
              </h3>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                {activeTab === 'NEW_MEMBER' && coupons.some(c => c.newMembersOnly && c.isClaimed)
                  ? 'โค้ดอยู่ในกระเป๋าคูปองของคุณเรียบร้อยแล้ว สามารถเลือกใช้ตอนชำระเงินได้ทันที!'
                  : 'ลองเลือกหมวดหมู่อื่น หรือกลับมาดูใหม่เร็วๆ นี้ จะมีแคมเปญโปรโมชั่นใหม่ๆ เพิ่มเติม'}
              </p>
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
              className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5"
            >
              <AnimatePresence mode="popLayout">
                {filteredCoupons.map((coupon) => {
                const isFreeShip = coupon.discountType === 'FREE_SHIPPING';
                const isPercent = coupon.discountType === 'PERCENTAGE';
                const percentRemaining = coupon.maxUses === 0 
                  ? 100 
                  : Math.max(
                      0,
                      Math.min(100, Math.round((coupon.remainingUses / coupon.maxUses) * 100))
                    );

                return (
                  <motion.div
                    layout
                    key={coupon.id}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                    variants={{
                      hidden: { opacity: 0, y: 12 },
                      show: { opacity: 1, y: 0 },
                    }}
                    whileHover={{ y: -3, transition: { duration: 0.2 } }}
                    className={`relative bg-white rounded-2xl border transition-all shadow-xs hover:shadow-md flex overflow-hidden ${
                      coupon.isClaimed
                        ? 'border-emerald-300 bg-emerald-50/20'
                        : coupon.isOutOfStock
                        ? 'border-slate-200 opacity-60'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {/* Left Ticket Stub with Perforated Edge */}
                    <div
                      className={`w-28 sm:w-32 shrink-0 p-3 sm:p-4 flex flex-col items-center justify-center text-center relative text-white select-none ${
                        isFreeShip
                          ? 'bg-gradient-to-br from-emerald-600 to-teal-800'
                          : isPercent
                          ? 'bg-gradient-to-br from-slate-900 to-indigo-950'
                          : 'bg-gradient-to-br from-amber-600 to-orange-700'
                      }`}
                    >
                      {isFreeShip ? (
                        <>
                          <Truck className="w-6 h-6 mb-1 text-emerald-100" strokeWidth={1.8} />
                          <span className="text-lg sm:text-xl font-black tracking-tight leading-none">
                            ส่งฟรี
                          </span>
                          <span className="text-[10px] text-emerald-100 font-medium mt-1">
                            ขั้นต่ำ ฿{coupon.minSpend}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="text-2xl sm:text-3xl font-black tracking-tight leading-none">
                            {isPercent ? `${coupon.discountValue}%` : `฿${coupon.discountValue}`}
                          </span>
                          <span className="text-[11px] font-bold text-white/90 mt-1">
                            ส่วนลด
                          </span>
                          <span className="text-[10px] text-white/80 font-medium mt-0.5">
                            ขั้นต่ำ ฿{coupon.minSpend}
                          </span>
                        </>
                      )}

                      {/* Notches for authentic perforated ticket look */}
                      <div className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-slate-50 border border-slate-200" />
                      <div className="absolute -bottom-3 -right-3 w-6 h-6 rounded-full bg-slate-50 border border-slate-200" />
                    </div>

                    {/* Right Ticket Body */}
                    <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between border-l border-dashed border-slate-200 relative min-w-0">
                      
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                          <span className="font-mono text-xs font-black text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                            {coupon.code}
                          </span>
                          {coupon.newMembersOnly && (
                            <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <User className="w-3 h-3" /> สมาชิกใหม่
                            </span>
                          )}
                        </div>

                        <h4 className="font-bold text-slate-900 text-sm sm:text-base line-clamp-1">
                          {coupon.description || (isFreeShip ? 'โค้ดจัดส่งฟรีทั่วประเทศ' : `ส่วนลด ฿${coupon.discountValue}`)}
                        </h4>

                        <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                          {coupon.minSpend > 0 ? `เมื่อช้อปครบ ฿${coupon.minSpend.toLocaleString()}` : 'ไม่มีขั้นต่ำ'}
                          {coupon.maxSpend ? ` (ลดสูงสุด ฿${coupon.maxSpend.toLocaleString()})` : ''}
                        </p>
                      </div>

                      {/* Expiry & Remaining Quota */}
                      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-[11px] text-slate-500">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              {coupon.validDays
                                ? `ใช้ได้ภายใน ${coupon.validDays} วัน หลังกดรับ`
                                : coupon.expiresAt
                                ? `หมดอายุ: ${new Date(coupon.expiresAt).toLocaleDateString('th-TH', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: '2-digit',
                                  })}`
                                : 'ไม่มีวันหมดอายุ'}
                            </span>
                          </div>

                          {!coupon.isOutOfStock && coupon.maxUses !== 0 && (
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div
                                  className="bg-amber-500 h-full rounded-full transition-all"
                                  style={{ width: `${percentRemaining}%` }}
                                />
                              </div>
                              <span className="text-[10px] text-slate-400 font-medium">
                                เหลือ {percentRemaining}%
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Action Button */}
                        <div>
                          {coupon.isClaimed ? (
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1.5 rounded-xl border border-emerald-200">
                                <Check className="w-3.5 h-3.5" />
                                เก็บแล้ว
                              </span>
                              <Link
                                href="/products"
                                className="inline-flex items-center gap-1 text-xs font-bold text-brand-blue-600 hover:text-brand-blue-700 hover:underline cursor-pointer"
                              >
                                <span>ใช้เลย</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          ) : coupon.isOutOfStock ? (
                            <button
                              disabled
                              className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-400 text-xs font-bold cursor-not-allowed"
                            >
                              สิทธิ์เต็มแล้ว
                            </button>
                          ) : (
                            <motion.button
                              whileTap={{ scale: 0.94 }}
                              onClick={() => handleClaim(coupon.id)}
                              disabled={claimingId === coupon.id}
                              className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-brand-blue-600 text-white font-bold text-xs sm:text-sm shadow-xs hover:shadow-md transition-all disabled:opacity-50"
                            >
                              {claimingId === coupon.id ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  <span>กำลังเก็บ...</span>
                                </>
                              ) : (
                                <>
                                  <Ticket className="w-3.5 h-3.5" />
                                  <span>เก็บโค้ด</span>
                                </>
                              )}
                            </motion.button>
                          )}
                        </div>

                      </div>

                    </div>
                  </motion.div>
                );
              })}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
