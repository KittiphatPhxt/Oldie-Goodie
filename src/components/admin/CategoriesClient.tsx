'use client';

import { useState } from 'react';
import { Edit, Trash2, Plus, X, Loader2 } from 'lucide-react';
import { createCategory, updateCategory, deleteCategory } from '@/app/actions/admin';
import { toast } from 'sonner';

interface Category {
  id: string;
  name: string;
  slug: string;
  _count: {
    products: number;
  };
}

export default function CategoriesClient({ initialCategories }: { initialCategories: Category[] }) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({ name: '', slug: '' });

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData({ name: '', slug: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setFormData({ name: category.name, slug: category.slug });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, formData);
      } else {
        await createCategory(formData);
      }
      setIsModalOpen(false);
      toast.success(editingCategory ? 'ปรับปรุงหมวดหมู่เรียบร้อยแล้ว' : 'เพิ่มหมวดหมู่เรียบร้อยแล้ว');
      setTimeout(() => window.location.reload(), 1000);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'ไม่สามารถบันทึกหมวดหมู่ได้');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('ยืนยันการลบหมวดหมู่นี้หรือไม่')) return;
    try {
      await deleteCategory(id);
      setCategories(categories.filter((c) => c.id !== id));
      toast.success('ลบหมวดหมู่เรียบร้อยแล้ว');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'ไม่สามารถลบหมวดหมู่ได้');
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-100/80 via-white to-cyan-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">หมวดหมู่สินค้า</h2>
          <p className="text-sm text-slate-500">จัดระเบียบสินค้าของร้านตามหมวดหมู่</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 font-bold text-white shadow-sm transition-colors hover:bg-sky-600 sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          เพิ่มหมวดหมู่
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
        {categories.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <p>ยังไม่มีหมวดหมู่สินค้า กรุณาเลือก “เพิ่มหมวดหมู่” เพื่อเริ่มต้น</p>
          </div>
        ) : (
          <table className="admin-responsive-table w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">ชื่อหมวดหมู่</th>
                <th className="px-6 py-4">รหัสลิงก์</th>
                <th className="px-6 py-4">จำนวนสินค้า</th>
                <th className="px-6 py-4 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((category) => (
                <tr key={category.id} className="hover:bg-slate-50 transition-colors">
                  <td data-label="ชื่อหมวดหมู่" className="px-6 py-4 font-semibold text-slate-800">{category.name}</td>
                  <td data-label="รหัสลิงก์" className="px-6 py-4 font-mono text-xs text-slate-500">{category.slug}</td>
                  <td data-label="จำนวนสินค้า" className="px-6 py-4">
                    <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full text-xs font-medium">
                      {category._count.products} รายการ
                    </span>
                  </td>
                  <td data-label="จัดการ" className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => openEditModal(category)}
                        className="p-2 text-slate-500 hover:text-brand-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="แก้ไข"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        disabled={category._count.products > 0}
                        className={`p-2 rounded-lg transition-colors ${category._count.products > 0 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-500 hover:text-rose-600 hover:bg-rose-50'}`}
                        title={category._count.products > 0 ? 'ไม่สามารถลบหมวดหมู่ที่มีสินค้าอยู่ได้' : 'ลบ'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="admin-mobile-modal fixed inset-0 z-[300] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" className="max-h-[92dvh] w-full max-w-md space-y-5 overflow-y-auto rounded-2xl border border-sky-100 bg-white p-4 shadow-xl sm:p-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-slate-800">
                {editingCategory ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่ใหม่'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">ชื่อหมวดหมู่</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="เช่น เสื้อยืด หรือเสื้อกันหนาว"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-brand-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">รหัสลิงก์</label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="เช่น เสื้อยืด (ระบบสร้างให้อัตโนมัติหากเว้นว่าง)"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-brand-blue-500 font-mono text-xs"
                />
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:justify-end sm:gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-lg bg-brand-blue-500 px-5 py-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-brand-blue-600"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingCategory ? 'บันทึกการแก้ไข' : 'สร้างหมวดหมู่'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
