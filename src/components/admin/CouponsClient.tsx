'use client';

import { useState } from 'react';
import { Plus, Trash2, CheckCircle, XCircle, Ticket, Loader2, DollarSign, Percent, Truck } from 'lucide-react';
import { createCoupon, toggleCouponStatus, deleteCoupon } from '@/app/actions/coupons';
import { toast } from 'sonner';

interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  minSpend: number;
  maxSpend: number | null;
  maxUses: number;
  usedCount: number;
  perUserLimit: number;
  minItemQuantity: number;
  newMembersOnly: boolean;
  isActive: boolean;
  expiresAt: string | null;
  validDays: number | null;
  createdAt: string;
}

export default function CouponsClient({ initialCoupons }: { initialCoupons: Coupon[] }) {
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'FIXED' as 'FIXED' | 'PERCENTAGE' | 'FREE_SHIPPING',
    discountValue: '' as string | number,
    minSpend: '' as string | number,
    maxSpend: '' as string | number,
    maxUses: '' as string | number,
    perUserLimit: '' as string | number,
    minItemQuantity: '' as string | number,
    newMembersOnly: false,
    expiresAt: '',
    validDays: '' as string | number,
  });

  const openAddModal = () => {
    setFormData({
      code: '',
      description: '',
      discountType: 'FIXED',
      discountValue: '',
      minSpend: '',
      maxSpend: '',
      maxUses: '',
      perUserLimit: '',
      minItemQuantity: '',
      newMembersOnly: false,
      expiresAt: '',
      validDays: '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await createCoupon({
        code: formData.code,
        description: formData.description,
        discountType: formData.discountType,
        discountValue: formData.discountType === 'FREE_SHIPPING' ? 0 : Number(formData.discountValue || 0),
        minSpend: Number(formData.minSpend || 0),
        maxSpend: formData.maxSpend ? Number(formData.maxSpend) : undefined,
        maxUses: Number(formData.maxUses || 0),
        perUserLimit: Number(formData.perUserLimit || 1),
        minItemQuantity: Number(formData.minItemQuantity || 0),
        newMembersOnly: formData.newMembersOnly,
        expiresAt: formData.expiresAt || undefined,
        validDays: formData.validDays ? Number(formData.validDays) : null,
      });

      if (!res.success) {
        toast.error(res.error || 'ไม่สามารถสร้างคูปองได้');
      } else {
        setIsModalOpen(false);
        toast.success('สร้างคูปองเรียบร้อยแล้ว');
        setTimeout(() => window.location.reload(), 1000);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดระหว่างสร้างคูปอง';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await toggleCouponStatus(id);
      if (res.success && res.coupon) {
        setCoupons(coupons.map((c) => (c.id === id ? { ...c, isActive: res.coupon.isActive } : c)));
        toast.success(res.coupon.isActive ? 'เปิดใช้งานคูปองเรียบร้อยแล้ว' : 'ปิดใช้งานคูปองเรียบร้อยแล้ว');
      } else {
        toast.error(res.error);
      }
    } catch {
      toast.error('ไม่สามารถเปลี่ยนสถานะคูปองได้');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('ยืนยันลบคูปองส่วนลดนี้?')) return;
    try {
      const res = await deleteCoupon(id);
      if (res.success) {
        setCoupons(coupons.filter((c) => c.id !== id));
        toast.success('ลบคูปองเรียบร้อยแล้ว');
      } else {
        toast.error(res.error);
      }
    } catch {
      toast.error('ไม่สามารถลบคูปองได้');
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-100/80 via-white to-cyan-50 p-4 sm:flex-row sm:items-center sm:p-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Ticket className="w-7 h-7 text-brand-blue-600" />
            จัดการคูปองส่วนลด
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            สร้างโค้ดลดเป็นบาท, ลดเป็น %, หรือส่งฟรี พร้อมกำหนดเงื่อนไขยอดสั่งซื้อขั้นต่ำได้เอง
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 font-bold text-white shadow-sm transition-all hover:bg-sky-600 sm:w-auto"
        >
          <Plus className="w-5 h-5" /> สร้างคูปองใหม่
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="admin-responsive-table w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase">
                <th className="p-4">รหัสโค้ด</th>
                <th className="p-4">รายละเอียด</th>
                <th className="p-4">ประเภทส่วนลด</th>
                <th className="p-4">ยอดซื้อขั้นต่ำ</th>
                <th className="p-4">การใช้งาน</th>
                <th className="p-4">สถานะ</th>
                <th className="p-4 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {coupons.length === 0 ? (
                <tr>
                  <td colSpan={7} data-empty className="p-8 text-center text-slate-400">
                    ยังไม่มีคูปองส่วนลด กด &quot;สร้างคูปองใหม่&quot; เพื่อเริ่มต้น
                  </td>
                </tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                    <td data-label="รหัสคูปอง" className="p-4 font-bold text-slate-800 tracking-wider">
                      <span className="bg-brand-blue-50 text-brand-blue-700 px-2.5 py-1 rounded-lg border border-brand-blue-200/50">
                        {c.code}
                      </span>
                    </td>
                    <td data-label="รายละเอียด" className="p-4 text-slate-600">
                      <p>{c.description || '-'}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                        {c.minItemQuantity > 0 && <span className="rounded-md bg-sky-50 px-2 py-1 text-sky-700">ขั้นต่ำ {c.minItemQuantity} ชิ้น</span>}
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-600">ใช้ได้คนละ {c.perUserLimit} ครั้ง</span>
                        {c.newMembersOnly && <span className="rounded-md bg-violet-50 px-2 py-1 text-violet-700">เฉพาะสมาชิกใหม่</span>}
                      </div>
                    </td>
                    <td data-label="ประเภทส่วนลด" className="p-4">
                      {c.discountType === 'FREE_SHIPPING' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Truck className="w-3.5 h-3.5" /> จัดส่งฟรี
                        </span>
                      )}
                      {c.discountType === 'FIXED' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                          <DollarSign className="w-3.5 h-3.5" /> ลด ฿{c.discountValue.toLocaleString('th-TH')}
                        </span>
                      )}
                      {c.discountType === 'PERCENTAGE' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
                          <Percent className="w-3.5 h-3.5" /> ลด {c.discountValue}%
                        </span>
                      )}
                    </td>
                    <td data-label="ยอดซื้อขั้นต่ำ" className="p-4 text-slate-600">
                      {c.minSpend === 0 ? 'ไม่มีขั้นต่ำ' : `฿${c.minSpend.toLocaleString('th-TH')}`}
                    </td>
                    <td data-label="การใช้งาน" className="p-4 text-slate-600">
                      <span className="font-semibold text-slate-800">{c.usedCount} / {c.maxUses === 0 ? 'ไม่จำกัด' : c.maxUses}</span>
                      <span className="text-slate-400 ml-1">สิทธิ์</span>
                    </td>
                    <td data-label="สถานะ" className="p-4">
                      <button
                        onClick={() => handleToggle(c.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                          c.isActive
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        {c.isActive ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" /> เปิดใช้งาน
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" /> ปิดใช้งาน
                          </>
                        )}
                      </button>
                    </td>
                    <td data-label="จัดการ" className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                        title="ลบคูปอง"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="admin-mobile-modal fixed inset-0 z-[300] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" className="my-2 max-h-[94dvh] w-full max-w-lg space-y-5 overflow-y-auto rounded-2xl border border-sky-100 bg-white p-4 shadow-xl sm:my-8 sm:space-y-6 sm:p-6">
            <div className="sticky top-0 z-10 -mx-4 -mt-4 flex items-center justify-between border-b border-slate-100 bg-white px-4 py-4 sm:-mx-6 sm:-mt-6 sm:px-6">
              <h3 className="text-lg font-bold text-slate-800">สร้างโค้ดส่วนลดใหม่</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  รหัสคูปอง *
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น FREESHIP99, SAVE50, WELCOME10"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold uppercase tracking-wider focus:outline-none focus:border-brand-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  รายละเอียด
                </label>
                <input
                  type="text"
                  placeholder="เช่น ซื้อครบ 99 บาท ส่งฟรีทั่วประเทศ"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    ประเภทส่วนลด *
                  </label>
                  <select
                    value={formData.discountType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        discountType: e.target.value as 'FIXED' | 'PERCENTAGE' | 'FREE_SHIPPING',
                        discountValue: e.target.value === 'FREE_SHIPPING' ? 0 : '',
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-brand-blue-500"
                  >
                    <option value="FIXED">ลดเป็นจำนวนเงินบาท</option>
                    <option value="PERCENTAGE">ลดเป็นร้อยละ</option>
                    <option value="FREE_SHIPPING">จัดส่งฟรี</option>
                  </select>
                </div>

                {formData.discountType !== 'FREE_SHIPPING' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                      {formData.discountType === 'FIXED' ? 'ลดกี่บาท (฿)' : 'ลดกี่เปอร์เซ็นต์ (%)'} *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={formData.discountType === 'PERCENTAGE' ? 100 : 10000}
                      value={formData.discountValue}
                      placeholder={formData.discountType === 'FIXED' ? "เช่น 50 หรือ 100" : "เช่น 10 หรือ 20"}
                      onChange={(e) => setFormData({ ...formData, discountValue: e.target.value === '' ? '' : Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    ยอดสั่งซื้อขั้นต่ำ (฿) (0 = ไม่มีขั้นต่ำ)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.minSpend}
                    placeholder="0 = ไม่มีขั้นต่ำ"
                    onChange={(e) => setFormData({ ...formData, minSpend: e.target.value === '' ? '' : Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    จำนวนสิทธิ์ที่ใช้ได้ทั้งหมด
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.maxUses}
                    placeholder="เช่น 100 (0 หรือปล่อยว่าง = ไม่จำกัด)"
                    onChange={(e) => setFormData({ ...formData, maxUses: e.target.value === '' ? '' : Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 border border-slate-100">
                <label className="block text-xs font-semibold text-slate-700">
                  จำนวนสินค้าขั้นต่ำ (ชิ้น)
                  <input type="number" min={0} value={formData.minItemQuantity} placeholder="0 = ไม่มีขั้นต่ำ" onChange={(e) => setFormData({ ...formData, minItemQuantity: e.target.value === '' ? '' : Number(e.target.value) })} className="mt-1.5 w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white" />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  สิทธิ์ต่อสมาชิก (ครั้ง)
                  <input type="number" min={1} value={formData.perUserLimit} placeholder="เช่น 1" onChange={(e) => setFormData({ ...formData, perUserLimit: e.target.value === '' ? '' : Number(e.target.value) })} className="mt-1.5 w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white" />
                </label>
                <label className="sm:col-span-2 flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={formData.newMembersOnly} onChange={(e) => setFormData({ ...formData, newMembersOnly: e.target.checked })} className="w-4 h-4" />
                  จำกัดเฉพาะสมาชิกใหม่ที่ยังไม่เคยสั่งซื้อ
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    หมดอายุการกดรับคูปอง (ถ้ามี)
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.expiresAt}
                    onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-brand-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    อายุการใช้งานหลังกดรับ (วัน)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formData.validDays}
                    placeholder="เช่น 7 (ปล่อยว่าง = ไม่จำกัด)"
                    onChange={(e) => setFormData({ ...formData, validDays: e.target.value === '' ? '' : Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500"
                  />
                </div>
              </div>

              <div className="sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-col-reverse gap-2 border-t border-slate-100 bg-white px-4 py-3 sm:static sm:mx-0 sm:mb-0 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:bg-transparent sm:px-0 sm:pb-0 sm:pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-xl bg-brand-blue-600 px-5 py-2 text-center text-sm font-medium text-white shadow-sm transition-all hover:bg-brand-blue-700 disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  บันทึกคูปอง
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
