/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import { Edit2, Image as ImageIcon, Loader2, Megaphone, Plus, Trash2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { createHomeBanner, deleteHomeBanner, toggleHomeBanner, updateHomeBanner } from '@/app/actions/home-banners';
import { uploadBannerImage } from '@/app/actions/upload';

type HomeBanner = {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
  isActive: boolean;
  displayOrder: number;
};

type BannerForm = {
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  displayOrder: number;
  isActive: boolean;
};

const emptyForm: BannerForm = {
  title: '', subtitle: '', imageUrl: '', linkUrl: '', displayOrder: 0, isActive: true,
};

export default function HomeBannersClient({ initialBanners }: { initialBanners: HomeBanner[] }) {
  const [banners, setBanners] = useState(initialBanners);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BannerForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, displayOrder: banners.length });
    setIsOpen(true);
  };

  const openEdit = (banner: HomeBanner) => {
    setEditingId(banner.id);
    setForm({
      title: banner.title.startsWith('แบนเนอร์หน้าแรก') ? '' : banner.title,
      subtitle: banner.subtitle || '',
      imageUrl: banner.imageUrl,
      linkUrl: banner.linkUrl || '',
      displayOrder: banner.displayOrder,
      isActive: banner.isActive,
    });
    setIsOpen(true);
  };

  const uploadImage = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const data = new FormData();
      data.append('file', file);
      const result = await uploadBannerImage(data);
      if (!result.success || !result.url) throw new Error(result.error || 'ไม่สามารถอัปโหลดรูปภาพได้');
      setForm((current) => ({ ...current, imageUrl: result.url }));
      toast.success('อัปโหลดรูปภาพเรียบร้อยแล้ว');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'ไม่สามารถอัปโหลดรูปภาพได้');
    } finally {
      setUploading(false);
    }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const result = editingId ? await updateHomeBanner(editingId, form) : await createHomeBanner(form);
    setSaving(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    setBanners((current) => editingId
      ? current.map((banner) => banner.id === editingId ? result.banner : banner).sort((a, b) => a.displayOrder - b.displayOrder)
      : [...current, result.banner].sort((a, b) => a.displayOrder - b.displayOrder));
    setIsOpen(false);
    toast.success(editingId ? 'บันทึกการแก้ไขเรียบร้อยแล้ว' : 'เพิ่มแบนเนอร์หน้าแรกเรียบร้อยแล้ว');
  };

  const remove = async (id: string) => {
    if (!confirm('ต้องการลบแบนเนอร์หน้าแรกนี้หรือไม่')) return;
    const result = await deleteHomeBanner(id);
    if (!result.success) return toast.error(result.error);
    setBanners((current) => current.filter((banner) => banner.id !== id));
    toast.success('ลบแบนเนอร์หน้าแรกเรียบร้อยแล้ว');
  };

  const toggle = async (banner: HomeBanner) => {
    const result = await toggleHomeBanner(banner.id, !banner.isActive);
    if (!result.success) return toast.error(result.error);
    setBanners((current) => current.map((item) => item.id === banner.id ? result.banner : item));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-100/80 via-white to-cyan-50 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5"><Megaphone className="w-6 h-6 text-brand-blue-600" /> แบนเนอร์หน้าแรก</h1>
          <p className="text-sm text-slate-500 mt-1">ใช้สำหรับแสดงโปรโมชั่นบนหน้าแรกเท่านั้น แยกจากแบนเนอร์ป๊อปอัป</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-bold px-5 py-3 transition-colors"><Plus className="w-5 h-5" /> เพิ่มแบนเนอร์หน้าแรก</button>
      </div>

      {banners.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sky-200 bg-white p-8 text-center sm:p-16">
          <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h2 className="font-bold text-slate-700">ยังไม่มีแบนเนอร์หน้าแรก</h2>
          <p className="text-sm text-slate-500 mt-1">เพิ่มแบนเนอร์เพื่อเริ่มแสดงโปรโมชันบนหน้าแรกของเว็บไซต์</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {banners.map((banner) => (
            <article key={banner.id} className="flex flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm md:flex-row">
              <img src={banner.imageUrl} alt={banner.title} className="w-full md:w-72 h-40 object-cover bg-slate-100" />
              <div className="p-5 flex-1 min-w-0">
                <div className="flex flex-wrap justify-between gap-3">
                  <div><h2 className="font-extrabold text-slate-900">{banner.title}</h2><p className="text-sm text-slate-500 mt-1">{banner.subtitle || 'ไม่มีข้อความรอง'}</p></div>
                  <button onClick={() => toggle(banner)} className={`h-fit px-3 py-1.5 rounded-full text-xs font-bold border ${banner.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>{banner.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}</button>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500"><span>ลำดับการแสดงผล: {banner.displayOrder}</span><span className="truncate max-w-sm">{banner.linkUrl || 'ไม่มีลิงก์ปลายทาง'}</span><div className="flex gap-2"><button onClick={() => openEdit(banner)} className="p-2 rounded-lg text-brand-blue-600 hover:bg-brand-blue-50" title="แก้ไข"><Edit2 className="w-4 h-4" /></button><button onClick={() => remove(banner.id)} className="p-2 rounded-lg text-rose-600 hover:bg-rose-50" title="ลบ"><Trash2 className="w-4 h-4" /></button></div></div>
              </div>
            </article>
          ))}
        </div>
      )}

      {isOpen && <div className="admin-mobile-modal fixed inset-0 z-[300] flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-4">
        <form role="dialog" aria-modal="true" onSubmit={save} className="max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-sky-100 bg-white shadow-2xl">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between"><h2 className="font-extrabold text-lg">{editingId ? 'แก้ไขแบนเนอร์หน้าแรก' : 'เพิ่มแบนเนอร์หน้าแรก'}</h2><button type="button" onClick={() => setIsOpen(false)} className="p-2 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button></div>
          <div className="p-5 space-y-4">
            <label className="block text-sm font-bold text-slate-700">ชื่อแบนเนอร์ <span className="font-normal text-slate-400">(ไม่บังคับ)</span><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="เช่น โปรโมชั่นประจำเดือน" /></label>
            <label className="block text-sm font-bold text-slate-700">ข้อความรอง <span className="font-normal text-slate-400">(ไม่บังคับ)</span><input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="รายละเอียดโปรโมชั่นแบบสั้น" /></label>
            <div><p className="text-sm font-bold text-slate-700">รูปภาพแบนเนอร์</p><div className="mt-1.5 flex flex-col gap-2 sm:flex-row"><input required value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5" placeholder="อัปโหลดรูปภาพหรือวางลิงก์รูปภาพ" /><label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 hover:bg-slate-50">{uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} อัปโหลด<input type="file" accept="image/*" className="hidden" onChange={uploadImage} disabled={uploading} /></label></div></div>
            <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-bold text-slate-700">ลิงก์เมื่อคลิก<input value={form.linkUrl} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="ระบุลิงก์ปลายทาง เช่น /coupons" />
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    setForm({ ...form, linkUrl: e.target.value });
                  }
                }}
                value={form.linkUrl}
                className="mt-1.5 w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-600 focus:outline-none focus:border-brand-blue-500 cursor-pointer"
              >
                <option value="">เลือกเส้นทางลัดครอบคลุมทั้งเว็บ...</option>
                <optgroup label="🎟️ คูปอง & ส่วนลด">
                  <option value="/coupons">🎟️ ศูนย์รวมโค้ดส่วนลด (หน้ารับคูปองทั้งหมด)</option>
                  <option value="/profile/coupons">🎫 คูปองของฉัน (ดูคูปองที่เก็บแล้ว)</option>
                </optgroup>
                <optgroup label="🛍️ ช้อปปิ้ง & สินค้า">
                  <option value="/products">👕 หน้ารวมสินค้าทั้งหมด</option>
                  <option value="/cart">🛒 หน้าตะกร้าสินค้า</option>
                  <option value="/checkout">💳 หน้าชำระเงิน (Checkout)</option>
                </optgroup>
                <optgroup label="👤 บัญชี & คำสั่งซื้อ">
                  <option value="/profile">👤 ข้อมูลส่วนตัวลูกค้า</option>
                  <option value="/profile/purchases">📦 รายการสั่งซื้อของฉัน</option>
                  <option value="/profile/addresses">📍 สมุดที่อยู่จัดส่ง</option>
                </optgroup>
                <optgroup label="ℹ️ หน้าสำคัญอื่นๆ">
                  <option value="/">🏠 หน้าหลัก</option>
                  <option value="/help">❓ ศูนย์ช่วยเหลือ / ข้อตกลงการใช้งาน</option>
                  <option value="/sign-in">🔐 เข้าสู่ระบบ</option>
                  <option value="/sign-up">✨ สมัครสมาชิกใหม่</option>
                </optgroup>
              </select></label><label className="block text-sm font-bold text-slate-700">ลำดับ<input type="number" min="0" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" /></label></div>
            <label className="flex items-center gap-2 text-sm font-bold text-slate-700"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4" /> เปิดแสดงบนหน้าแรกทันที</label>
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 p-4 sm:flex-row sm:justify-end sm:gap-3 sm:p-5"><button type="button" onClick={() => setIsOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-center font-bold text-slate-600">ยกเลิก</button><button disabled={saving || uploading} className="rounded-xl bg-sky-500 px-5 py-2.5 text-center font-bold text-white disabled:opacity-60">{saving ? 'กำลังบันทึก...' : 'บันทึกแบนเนอร์'}</button></div>
        </form>
      </div>}
    </div>
  );
}
