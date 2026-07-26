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
  isActive: boolean;
  expiresAt: string | null;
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
    expiresAt: '',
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
      expiresAt: '',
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
        maxUses: Number(formData.maxUses || 100),
        expiresAt: formData.expiresAt || undefined,
      });

      if (!res.success) {
        toast.error(res.error || 'Failed to create coupon');
      } else {
        setIsModalOpen(false);
        toast.success('Coupon created successfully!');
        setTimeout(() => window.location.reload(), 1000);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error creating coupon';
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
        toast.success(`Coupon ${res.coupon.isActive ? 'activated' : 'deactivated'}`);
      } else {
        toast.error(res.error);
      }
    } catch {
      toast.error('Error changing status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('ยืนยันลบคูปองส่วนลดนี้?')) return;
    try {
      const res = await deleteCoupon(id);
      if (res.success) {
        setCoupons(coupons.filter((c) => c.id !== id));
        toast.success('Coupon deleted successfully');
      } else {
        toast.error(res.error);
      }
    } catch {
      toast.error('Error deleting coupon');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Ticket className="w-7 h-7 text-brand-blue-600" />
            จัดการคูปองส่วนลด (Coupons & Vouchers)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            สร้างโค้ดลดเป็นบาท, ลดเป็น %, หรือส่งฟรี พร้อมกำหนดเงื่อนไขยอดสั่งซื้อขั้นต่ำได้เอง
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-medium px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition-all self-start sm:self-auto"
        >
          <Plus className="w-5 h-5" /> สร้างคูปองใหม่
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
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
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    ยังไม่มีคูปองส่วนลด กด &quot;สร้างคูปองใหม่&quot; เพื่อเริ่มต้น
                  </td>
                </tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-bold text-slate-800 tracking-wider">
                      <span className="bg-brand-blue-50 text-brand-blue-700 px-2.5 py-1 rounded-lg border border-brand-blue-200/50">
                        {c.code}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600">{c.description || '-'}</td>
                    <td className="p-4">
                      {c.discountType === 'FREE_SHIPPING' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Truck className="w-3.5 h-3.5" /> ส่งฟรี (Free Shipping)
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
                    <td className="p-4 text-slate-600">
                      {c.minSpend === 0 ? 'ไม่มีขั้นต่ำ' : `฿${c.minSpend.toLocaleString('th-TH')}`}
                    </td>
                    <td className="p-4 text-slate-600">
                      {c.usedCount} / {c.maxUses} สิทธิ์
                    </td>
                    <td className="p-4">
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
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete"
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
        <div className="fixed inset-0 bg-slate-900/50 z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-6 my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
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
                  รหัสโค้ด (Coupon Code) *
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
                  รายละเอียด (Description)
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
                    <option value="FIXED">ลดเป็นบาท (Fixed Amount)</option>
                    <option value="PERCENTAGE">ลดเป็น % (Percentage)</option>
                    <option value="FREE_SHIPPING">ส่งฟรี (Free Shipping)</option>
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
                    min={1}
                    value={formData.maxUses}
                    placeholder="เช่น 100 (ปล่อยว่าง = 100 สิทธิ์)"
                    onChange={(e) => setFormData({ ...formData, maxUses: e.target.value === '' ? '' : Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  วันหมดอายุ (ไม่ต้องใส่หากไม่มีกำหนด)
                </label>
                <input
                  type="datetime-local"
                  value={formData.expiresAt}
                  onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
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
                  className="bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-medium px-5 py-2 rounded-xl text-sm flex items-center gap-2 shadow-sm transition-all disabled:opacity-50"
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
