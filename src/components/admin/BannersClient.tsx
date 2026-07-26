/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import { Megaphone, Plus, Edit2, Trash2, CheckCircle2, Loader2, Image as ImageIcon, Eye, EyeOff, X } from 'lucide-react';
import { createBanner, updateBanner, deleteBanner, toggleBannerActive } from '@/app/actions/banners';
import { uploadBannerImage } from '@/app/actions/upload';
import { toast } from 'sonner';

interface Banner {
  id: string;
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  linkUrl?: string | null;
  buttonText?: string | null;
  isActive: boolean;
  createdAt: string | Date;
}

const IMAGE_PRESETS = [
  { label: 'รูปตัวอย่าง 1 (แบนเนอร์โปรโมชั่น)', url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600&auto=format&fit=crop&q=80' },
  { label: 'รูปตัวอย่าง 2 (แบนเนอร์สินค้าใหม่)', url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&auto=format&fit=crop&q=80' },
  { label: 'รูปตัวอย่าง 3 (แบนเนอร์คอลเลกชัน)', url: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=600&auto=format&fit=crop&q=80' },
];

export default function BannersClient({ initialBanners }: { initialBanners: Banner[] }) {
  const [banners, setBanners] = useState<Banner[]>(initialBanners);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    linkUrl: '',
    buttonText: 'ช้อปเลย >',
    isActive: true,
  });
  const [uploading, setUploading] = useState(false);

  const activeBanner = banners.find((b) => b.isActive) || null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const data = new FormData();
      data.append('file', file);
      const res = await uploadBannerImage(data);
      if (res?.url) {
        setFormData((prev) => ({ ...prev, imageUrl: res.url }));
      } else {
        toast.error(res?.error || 'เกิดข้อผิดพลาดในการอัปโหลดรูป');
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการอัปโหลดรูป');
    } finally {
      setUploading(false);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      imageUrl: '',
      linkUrl: '',
      buttonText: 'ช้อปเลย >',
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (banner: Banner) => {
    setEditingId(banner.id);
    setFormData({
      title: banner.title,
      description: banner.description || '',
      imageUrl: banner.imageUrl || '',
      linkUrl: banner.linkUrl || '',
      buttonText: banner.buttonText || 'ช้อปเลย >',
      isActive: banner.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingId) {
        const res = await updateBanner(editingId, formData);
        if (!res.success) {
          toast.error(res.error || 'เกิดข้อผิดพลาดในการแก้ไขแบนเนอร์');
        } else {
          setIsModalOpen(false);
          toast.success('อัปเดตแบนเนอร์สำเร็จ');
          setTimeout(() => window.location.reload(), 1000);
        }
      } else {
        const res = await createBanner(formData);
        if (!res.success) {
          toast.error(res.error || 'เกิดข้อผิดพลาดในการสร้างแบนเนอร์');
        } else {
          setIsModalOpen(false);
          toast.success('สร้างแบนเนอร์สำเร็จ');
          setTimeout(() => window.location.reload(), 1000);
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error managing banner';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ว่าต้องการลบแบนเนอร์นี้?')) return;
    try {
      const res = await deleteBanner(id);
      if (!res.success) {
        toast.error(res.error || 'ลบไม่สำเร็จ');
      } else {
        setBanners(banners.filter((b) => b.id !== id));
        toast.success('ลบแบนเนอร์สำเร็จ');
      }
    } catch {
      toast.error('เกิดข้อผิดพลาดในการลบ');
    }
  };

  const handleToggle = async (id: string, currentStatus: boolean) => {
    try {
      const res = await toggleBannerActive(id, !currentStatus);
      if (!res.success) {
        toast.error(res.error || 'เปลี่ยนสถานะไม่สำเร็จ');
      } else {
        setBanners(
          banners.map((b) => {
            if (b.id === id) return { ...b, isActive: !currentStatus };
            if (!currentStatus) return { ...b, isActive: false }; // when toggling ON, others turn OFF
            return b;
          })
        );
        toast.success('เปลี่ยนสถานะสำเร็จ');
      }
    } catch {
      toast.error('เกิดข้อผิดพลาด');
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
            <div className="p-2.5 bg-brand-blue-50 text-brand-blue-600 rounded-xl">
              <Megaphone className="w-6 h-6" />
            </div>
            <span>จัดการแบนเนอร์ป๊อปอัป (Popup Banners)</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            ตั้งค่าแบนเนอร์ป๊อปอัปเพื่อแสดงโปรโมชั่นหรือประกาศสำคัญบนหน้าเว็บไซต์ (ระบบรองรับการแสดงผลแบบรูปภาพโปสเตอร์)
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-medium px-6 py-3 rounded-xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-5 h-5" /> เพิ่มแบนเนอร์ใหม่
        </button>
      </div>

      {/* Live Preview Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-brand-blue-500" /> ตัวอย่างการแสดงผลบนหน้าเว็บไซต์ (Active Preview)
        </h2>
        {activeBanner ? (
          <div className="bg-slate-100 p-8 rounded-2xl flex items-center justify-center relative overflow-hidden border border-slate-200">
            {activeBanner.imageUrl ? (
              <div className="relative w-full max-w-sm flex flex-col items-center">
                <div className="relative w-full">
                  <div className="absolute -top-4 -right-4 bg-white text-slate-500 border border-slate-200 p-2 rounded-full shadow-md z-10 flex items-center justify-center">
                    <X className="w-4 h-4" />
                  </div>
                  <div className="w-full rounded-2xl overflow-hidden shadow-lg bg-white border border-slate-200">
                    <img src={activeBanner.imageUrl} alt="Preview" className="w-full h-auto object-cover" />
                  </div>
                </div>
                <div className="mt-4 bg-white px-4 py-2.5 rounded-xl shadow-sm border border-slate-200">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-600">
                    <input type="checkbox" checked={false} readOnly className="w-4 h-4 rounded text-brand-blue-500 border-slate-300" />
                    <span className="font-medium">ไม่ต้องแสดงหน้าต่างนี้อีกในวันนี้</span>
                  </label>
                </div>
              </div>
            ) : (
              <div className="text-slate-400 text-sm">แบนเนอร์นี้ยังไม่มีรูปภาพประกอบ (โปรดอัปโหลดรูปภาพเพื่อการแสดงผลที่สมบูรณ์)</div>
            )}
            <div className="absolute top-4 right-4 bg-brand-blue-50 border border-brand-blue-200 text-brand-blue-700 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> เปิดใช้งานบนเว็บไซต์แล้ว
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-10 text-center text-slate-500">
            <EyeOff className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-medium text-sm">ขณะนี้ไม่มีแบนเนอร์ใดเปิดใช้งาน</p>
            <p className="text-xs text-slate-400 mt-1">กดเปิดใช้งานในตารางด้านล่าง หรือเพิ่มแบนเนอร์ใหม่เพื่อแสดงบนเว็บไซต์</p>
          </div>
        )}
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="font-bold text-base text-slate-800">รายการแบนเนอร์ทั้งหมด ({banners.length})</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                <th className="py-3.5 px-6">รูปภาพ</th>
                <th className="py-3.5 px-6">ชื่อแบนเนอร์ (Title)</th>
                <th className="py-3.5 px-6">ปุ่มและลิงก์</th>
                <th className="py-3.5 px-6">สถานะ</th>
                <th className="py-3.5 px-6 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {banners.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    ยังไม่มีข้อมูล กดปุ่ม &quot;เพิ่มแบนเนอร์ใหม่&quot; ด้านบนเพื่อเริ่มต้น
                  </td>
                </tr>
              ) : (
                banners.map((banner) => (
                  <tr key={banner.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-6 w-28">
                      {banner.imageUrl ? (
                        <div className="w-16 h-12 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shadow-xs">
                          <img src={banner.imageUrl} alt="" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-16 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 text-xs font-mono">
                          No Img
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-6 max-w-xs">
                      <div className="font-medium text-slate-900 truncate">{banner.title}</div>
                      {banner.description && (
                        <div className="text-xs text-slate-500 truncate mt-0.5">{banner.description}</div>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200 mb-1">
                        <span>{banner.buttonText || 'ช้อปเลย >'}</span>
                      </div>
                      <div className="text-[11px] font-mono text-brand-blue-500 truncate max-w-[150px]">
                        {banner.linkUrl || 'ไม่มีลิงก์'}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <button
                        onClick={() => handleToggle(banner.id, banner.isActive)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                          banner.isActive
                            ? 'bg-brand-blue-50 text-brand-blue-700 border border-brand-blue-200'
                            : 'bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {banner.isActive ? (
                          <>
                            <Eye className="w-3.5 h-3.5" /> เปิดใช้งาน
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> ปิดใช้งาน
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(banner)}
                        className="p-2 text-slate-400 hover:text-brand-blue-600 hover:bg-brand-blue-50 rounded-lg transition-colors cursor-pointer inline-flex border border-transparent hover:border-brand-blue-100"
                        title="แก้ไข"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(banner.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer inline-flex border border-transparent hover:border-red-100"
                        title="ลบ"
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

      {/* Modal Section */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                {editingId ? <Edit2 className="w-5 h-5 text-brand-blue-500" /> : <Plus className="w-5 h-5 text-brand-blue-500" />}
                {editingId ? 'แก้ไขแบนเนอร์' : 'เพิ่มแบนเนอร์ใหม่'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Image URL with upload */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-bold text-slate-700">
                    รูปภาพโปสเตอร์ (Image URL) *
                  </label>
                  {formData.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, imageUrl: '' })}
                      className="text-[11px] text-red-500 hover:text-red-700 font-medium cursor-pointer transition-colors"
                    >
                      [ล้างรูปภาพ]
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    placeholder="อัปโหลดรูปภาพ หรือวางลิงก์รูปภาพที่นี่..."
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="flex-1 px-4 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-brand-blue-500 focus:ring-1 focus:ring-brand-blue-500"
                  />
                  <label className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 px-4 py-2 rounded-xl text-sm font-medium cursor-pointer flex items-center gap-2 flex-shrink-0 transition-colors">
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin text-brand-blue-500" /> : <ImageIcon className="w-4 h-4 text-brand-blue-500" />}
                    <span>อัปโหลดรูป</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                  </label>
                </div>
                <div className="mt-2.5">
                  <select
                    onChange={(e) => {
                      if (e.target.value !== undefined) {
                        setFormData({ ...formData, imageUrl: e.target.value });
                      }
                    }}
                    value={formData.imageUrl}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:border-brand-blue-500 cursor-pointer"
                  >
                    <option value="">เลือกรูปภาพตัวอย่าง (Presets)...</option>
                    {IMAGE_PRESETS.map((p, idx) => (
                      <option key={idx} value={p.url}>{p.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  ชื่อแบนเนอร์ (อ้างอิงภายในระบบ) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น โปสเตอร์แคมเปญ 11.11 ประจำปี"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500 focus:ring-1 focus:ring-brand-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  คำอธิบาย (อ้างอิงภายในระบบ)
                </label>
                <textarea
                  rows={2}
                  placeholder="คำอธิบายเพิ่มเติมสำหรับแอดมิน (ไม่แสดงบนหน้าเว็บไซต์)"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500 focus:ring-1 focus:ring-brand-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-sm font-bold text-slate-700">
                      ลิงก์เมื่อคลิกรูปภาพ (Target URL)
                    </label>
                    {formData.linkUrl && (
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, linkUrl: '' })}
                        className="text-[11px] text-red-500 hover:text-red-700 font-medium cursor-pointer transition-colors"
                      >
                        [ล้างลิงก์]
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="/products หรือลิงก์ภายนอก"
                    value={formData.linkUrl}
                    onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-brand-blue-500 focus:ring-1 focus:ring-brand-blue-500"
                  />
                  <div className="mt-2">
                    <select
                      onChange={(e) => {
                        if (e.target.value !== undefined) {
                          setFormData({ ...formData, linkUrl: e.target.value });
                        }
                      }}
                      value={formData.linkUrl}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:border-brand-blue-500 cursor-pointer"
                    >
                      <option value="">เลือกเส้นทางลัด (Shortcuts)...</option>
                      <option value="/products">หน้ารวมสินค้าทั้งหมด</option>
                      <option value="/cart">หน้าตะกร้าสินค้า</option>
                      <option value="/profile">หน้าโปรไฟล์ลูกค้า</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    ข้อความปุ่มกด (เก็บไว้เป็นข้อมูลอ้างอิง)
                  </label>
                  <input
                    type="text"
                    placeholder="เช่น ช้อปเลย >"
                    value={formData.buttonText}
                    onChange={(e) => setFormData({ ...formData, buttonText: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-blue-500 focus:ring-1 focus:ring-brand-blue-500"
                  />
                  <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                    * ฟิลด์นี้เก็บไว้ตามโครงสร้างฐานข้อมูลเดิม แต่จะไม่ถูกแสดงผลบนโปสเตอร์
                  </p>
                </div>
              </div>

              <div className="p-4 bg-brand-blue-50/50 rounded-xl border border-brand-blue-100 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-brand-blue-900">สถานะเปิดใช้งาน (Active Status)</div>
                  <div className="text-xs text-brand-blue-600/70">เปิดใช้งานแบนเนอร์นี้บนหน้าเว็บไซต์ทันที (แบนเนอร์อื่นจะถูกปิด)</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-blue-500"></div>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-brand-blue-600 hover:bg-brand-blue-700 text-white font-medium px-6 py-2 rounded-xl shadow-sm hover:shadow-md transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> กำลังบันทึก...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> บันทึกแบนเนอร์
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
