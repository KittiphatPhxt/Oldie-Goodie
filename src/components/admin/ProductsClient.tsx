'use client';

import { useState } from 'react';
import { Edit, Trash2, Plus, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { createProduct, updateProduct, deleteProduct } from '@/app/actions/admin';
import { uploadProductImage } from '@/app/actions/upload';
import { toast } from 'sonner';

interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  originalPrice: number | null;
  stock: number;
  sizeStocks?: string | null;
  colors?: string | null;
  material?: string | null;
  shipsFrom?: string | null;
  imageUrl: string | null;
  images?: string | null;
  categoryId: string;
  category: Category;
  discountBadge: string | null;
  conditionBadge?: string | null;
  soldCount?: number;
  _count?: {
    orderItems: number;
  };
  isNew?: boolean;
  isSale?: boolean;
}

const DEFAULT_SIZES: Record<string, number | string> = { S: 0, M: 0, L: 0, XL: 0, '2XL': 0, '3XL': 0, 'Free Size': 0 };
const COLOR_OPTIONS = [
  ['Black', 'ดำ'], ['White', 'ขาว'], ['Navy', 'กรมท่า'], ['Grey', 'เทา'], ['Red', 'แดง'],
  ['Beige', 'เบจ'], ['Brown', 'น้ำตาล'], ['Blue', 'น้ำเงิน'], ['Green', 'เขียว'], ['Pink', 'ชมพู'],
] as const;

export default function ProductsClient({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    stock: '',
    sizeStocks: { ...DEFAULT_SIZES },
    colors: 'ดำ, ขาว, น้ำเงิน',
    material: 'ผ้าฝ้ายคุณภาพสูง 100%',
    shipsFrom: 'กรุงเทพมหานคร ประเทศไทย',
    categoryId: categories[0]?.id || '',
    imageUrl: '',
    images: [] as string[],
    discountBadge: '',
    conditionBadge: 'สินค้าวินเทจมือสอง มีเพียงชิ้นเดียว',
    soldCount: '0',
    isNew: false,
    isSale: false,
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      originalPrice: '',
      stock: '0',
      sizeStocks: { ...DEFAULT_SIZES },
      colors: 'ดำ, ขาว, น้ำเงิน',
      material: 'ผ้าฝ้ายคุณภาพสูง 100%',
      shipsFrom: 'กรุงเทพมหานคร ประเทศไทย',
      categoryId: categories[0]?.id || '',
      imageUrl: '',
      images: [] as string[],
      discountBadge: '',
      conditionBadge: 'สินค้าวินเทจมือสอง มีเพียงชิ้นเดียว',
      soldCount: '0',
      isNew: false,
      isSale: false,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    let parsedSizes = { S: 0, M: 0, L: 0, XL: 0, '2XL': 0, '3XL': 0, 'Free Size': 0 };
    if (product.sizeStocks) {
      try {
        parsedSizes = { ...parsedSizes, ...JSON.parse(product.sizeStocks) };
      } catch (e) {}
    } else if (product.stock > 0) {
      parsedSizes['Free Size'] = product.stock;
    }

    let parsedImages: string[] = [];
    if (product.images) {
      try {
        parsedImages = JSON.parse(product.images);
      } catch (e) {}
    }
    if (parsedImages.length === 0 && product.imageUrl) {
      parsedImages = [product.imageUrl];
    }

    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      originalPrice: product.originalPrice ? product.originalPrice.toString() : '',
      stock: product.stock.toString(),
      sizeStocks: parsedSizes,
      colors: product.colors || 'ดำ, ขาว, น้ำเงิน',
      material: product.material || 'ผ้าฝ้ายคุณภาพสูง 100%',
      shipsFrom: product.shipsFrom || 'กรุงเทพมหานคร ประเทศไทย',
      categoryId: product.categoryId,
      imageUrl: product.imageUrl || '',
      images: parsedImages,
      discountBadge: product.discountBadge || '',
      conditionBadge: product.conditionBadge || 'สินค้าวินเทจมือสอง มีเพียงชิ้นเดียว',
      soldCount: product.soldCount !== undefined ? product.soldCount.toString() : '0',
      isNew: product.isNew || false,
      isSale: product.isSale || false,
    });
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const data = new FormData();
        data.append('file', files[i]);
        const res = await uploadProductImage(data);
        if (res?.url) {
          uploadedUrls.push(res.url);
        }
      }
      if (uploadedUrls.length > 0) {
        setFormData((prev) => {
          const newImages = [...(prev.images || []), ...uploadedUrls];
          return {
            ...prev,
            images: newImages,
            imageUrl: newImages[0] || '',
          };
        });
      } else {
        toast.error('ไม่สามารถอัปโหลดรูปภาพได้');
      }
    } catch (err) {
      toast.error('ไม่สามารถอัปโหลดรูปภาพได้');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (indexToRemove: number) => {
    setFormData((prev) => {
      const newImages = prev.images.filter((_, idx) => idx !== indexToRemove);
      return {
        ...prev,
        images: newImages,
        imageUrl: newImages[0] || '',
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const cleanSizeStocks: Record<string, number> = {};
      for (const [k, v] of Object.entries(formData.sizeStocks)) {
        cleanSizeStocks[k] = Number(v) || 0;
      }
      const totalStock = Object.values(cleanSizeStocks).reduce((sum, val) => sum + val, 0);
      const sizeStocksString = JSON.stringify(cleanSizeStocks);

      const mainImage = formData.images[0] || formData.imageUrl || '';
      const imagesJson = JSON.stringify(formData.images || []);

      if (editingProduct) {
        await updateProduct(editingProduct.id, {
          name: formData.name,
          description: formData.description,
          price: parseFloat(formData.price),
          originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
          stock: totalStock,
          sizeStocks: sizeStocksString,
          colors: formData.colors,
          material: formData.material,
          shipsFrom: formData.shipsFrom,
          categoryId: formData.categoryId,
          imageUrl: mainImage,
          images: imagesJson,
          discountBadge: formData.discountBadge,
          conditionBadge: formData.conditionBadge,
          soldCount: parseInt(formData.soldCount) || 0,
          isNew: formData.isNew,
          isSale: formData.isSale,
        });
      } else {
        await createProduct({
          name: formData.name,
          description: formData.description,
          price: parseFloat(formData.price),
          originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
          stock: totalStock,
          sizeStocks: sizeStocksString,
          colors: formData.colors,
          material: formData.material,
          shipsFrom: formData.shipsFrom,
          categoryId: formData.categoryId,
          imageUrl: mainImage,
          images: imagesJson,
          discountBadge: formData.discountBadge,
          conditionBadge: formData.conditionBadge,
          soldCount: parseInt(formData.soldCount) || 0,
          isNew: formData.isNew,
          isSale: formData.isSale,
        });
      }
      setIsModalOpen(false);
      toast.success(editingProduct ? 'ปรับปรุงสินค้าเรียบร้อยแล้ว' : 'เพิ่มสินค้าเรียบร้อยแล้ว');
      setTimeout(() => window.location.reload(), 1000);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'ไม่สามารถบันทึกสินค้าได้');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('ยืนยันการลบสินค้านี้หรือไม่')) return;
    try {
      const res = await deleteProduct(id);
      if (res.success) {
        setProducts(products.filter((p) => p.id !== id));
        toast.success('ลบสินค้าเรียบร้อยแล้ว');
      } else {
        toast.error(res.error || 'ไม่สามารถลบสินค้าได้');
      }
    } catch (err: unknown) {
      toast.error('ไม่สามารถลบสินค้าได้');
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-100/80 via-white to-cyan-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">สินค้า</h2>
          <p className="text-sm text-slate-500">จัดการคลังสินค้าและรายการสินค้าของร้าน</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 font-bold text-white shadow-sm transition-colors hover:bg-sky-600 sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          เพิ่มสินค้า
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
        {products.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <p>ยังไม่มีสินค้า กรุณาเลือก “เพิ่มสินค้า” เพื่อเริ่มต้น</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-responsive-table w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">สินค้า</th>
                  <th className="px-6 py-4">หมวดหมู่</th>
                  <th className="px-6 py-4">ราคา</th>
                  <th className="px-6 py-4">คงเหลือ</th>
                  <th className="px-6 py-4 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                    <td data-label="สินค้า" className="px-6 py-4">
                      <div className="flex min-w-0 items-center gap-3">
                      <div className="w-12 h-12 relative rounded-lg bg-slate-100 flex-shrink-0 overflow-hidden border border-slate-200">
                        {product.imageUrl ? (
                          <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">ไม่มีรูปภาพ</div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-800 block line-clamp-1">{product.name}</span>
                        {product.discountBadge && (
                          <span className="text-[10px] bg-red-100 text-red-600 font-semibold px-1.5 py-0.5 rounded">
                            {product.discountBadge}
                          </span>
                        )}
                      </div>
                      </div>
                    </td>
                    <td data-label="หมวดหมู่" className="px-6 py-4">
                      <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full text-xs font-medium">
                        {product.category?.name || '-'}
                      </span>
                    </td>
                    <td data-label="ราคา" className="px-6 py-4">
                      <div className="font-bold text-slate-800">฿{product.price.toLocaleString()}</div>
                      {product.originalPrice && (
                        <div className="text-xs text-slate-400 line-through">฿{product.originalPrice.toLocaleString()}</div>
                      )}
                    </td>
                    <td data-label="สินค้าคงเหลือ" className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          product.stock > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {product.stock > 0 ? `คงเหลือ ${product.stock} ชิ้น` : 'สินค้าหมด'}
                      </span>
                    </td>
                    <td data-label="จัดการ" className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-2 text-slate-500 hover:text-brand-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="แก้ไข"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 rounded-lg transition-colors text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                          title="ลบสินค้า"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="admin-mobile-modal fixed inset-0 z-[300] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm md:p-6">
          <div role="dialog" aria-modal="true" className="my-2 flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white p-0 shadow-2xl sm:my-8">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white px-4 py-4 sm:px-6 md:px-8">
              <div className="min-w-0 pr-3">
                <h3 className="text-xl font-extrabold text-slate-800">
                  {editingProduct ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {editingProduct ? 'ปรับปรุงรายละเอียด สินค้าคงคลัง และตัวเลือกสินค้า' : 'เพิ่มรายการสินค้าใหม่เข้าสู่ร้านค้า'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
                
                {/* LEFT COLUMN: General Info & Pricing */}
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-2 mb-3">
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      ข้อมูลทั่วไป
                    </h4>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">ชื่อสินค้า</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="เช่น เสื้อยืดวินเทจเนื้อหนา"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">หมวดหมู่</label>
                    <select
                      value={formData.categoryId}
                      onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 bg-white transition-all"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">ราคา (บาท)</label>
                      <input
                        type="number"
                        required
                        step="0.01"
                        min="0"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        placeholder="0.00"
                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">ราคาเดิม (บาท)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.originalPrice}
                        onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                        placeholder="ไม่บังคับระบุ"
                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">🏷️ ป้ายบอกสภาพสินค้า</label>
                      <input
                        type="text"
                        value={formData.conditionBadge}
                        onChange={(e) => setFormData({ ...formData, conditionBadge: e.target.value })}
                        placeholder="✨ วินเทจ / สินค้ามือสองชิ้นเดียว"
                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">🔥 จำนวนที่ขายแล้ว</label>
                      <input
                        type="number"
                        min="0"
                        value={formData.soldCount}
                        onChange={(e) => setFormData({ ...formData, soldCount: e.target.value })}
                        placeholder="0"
                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">
                        *ดึงจากฐานข้อมูลจริง และจะบวกเพิ่มอัตโนมัติ 100% ทุกครั้งที่ลูกค้าสั่งซื้อ
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">ป้ายส่วนลด</label>
                    <input
                      type="text"
                      value={formData.discountBadge}
                      onChange={(e) => setFormData({ ...formData, discountBadge: e.target.value })}
                      placeholder="เช่น ลด 20%, สินค้าใหม่"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isNew}
                        onChange={(e) => setFormData({ ...formData, isNew: e.target.checked })}
                        className="w-4 h-4 text-brand-blue-600 rounded focus:ring-brand-blue-500"
                      />
                      <span className="text-sm font-bold text-slate-700">แสดงใน "สินค้าใหม่"</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isSale}
                        onChange={(e) => setFormData({ ...formData, isSale: e.target.checked })}
                        className="w-4 h-4 text-rose-600 rounded focus:ring-rose-500"
                      />
                      <span className="text-sm font-bold text-slate-700">แสดงใน "ลดราคาพิเศษ"</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">🧵 วัสดุ</label>
                      <input
                        type="text"
                        value={formData.material}
                        onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                        placeholder="เช่น ผ้าฝ้าย 100%"
                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">📍 จัดส่งจาก</label>
                      <input
                        type="text"
                        value={formData.shipsFrom}
                        onChange={(e) => setFormData({ ...formData, shipsFrom: e.target.value })}
                        placeholder="เช่น กรุงเทพมหานคร"
                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">รายละเอียดสินค้า</label>
                    <textarea
                      rows={4}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="ระบุรายละเอียดสินค้า..."
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all leading-relaxed"
                    ></textarea>
                  </div>
                </div>

                {/* RIGHT COLUMN: Inventory, Colors & Media */}
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-2 mb-3">
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      ตัวเลือกและสินค้าคงคลัง
                    </h4>
                  </div>

                  {/* Per-Size Stock Grid */}
                  <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="block text-xs font-bold text-slate-800 uppercase">
                        จำนวนคงเหลือแยกตามขนาด
                      </label>
                      <span className="text-xs font-extrabold text-brand-blue-700 bg-brand-blue-100 px-3 py-1 rounded-full border border-brand-blue-200/60 shadow-2xs">
                        รวม {Object.values(formData.sizeStocks).reduce((sum: number, v) => sum + (Number(v) || 0), 0)} ชิ้น
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-4 sm:grid-cols-4 gap-2.5 pt-1">
                      {['S', 'M', 'L', 'XL', '2XL', '3XL', 'Free Size'].map((sizeKey) => (
                        <div key={sizeKey} className="bg-white p-2.5 rounded-xl border border-slate-200 text-center shadow-2xs hover:border-brand-blue-400 transition-colors">
                          <span className="block text-xs font-extrabold text-slate-700 mb-1">{sizeKey === 'Free Size' ? 'ไม่ระบุขนาด' : sizeKey}</span>
                          <input
                            type="number"
                            min="0"
                            value={formData.sizeStocks[sizeKey as keyof typeof formData.sizeStocks] ?? ''}
                            onChange={(e) => {
                              const valStr = e.target.value;
                              const val = valStr === '' ? '' : Math.max(0, parseInt(valStr) || 0);
                              setFormData((prev) => ({
                                ...prev,
                                sizeStocks: { ...prev.sizeStocks, [sizeKey]: val },
                              }));
                            }}
                            placeholder="0"
                            className="w-full text-center py-1.5 bg-slate-50/60 border border-slate-200 rounded-lg font-extrabold text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 focus:bg-white transition-all"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Available Colors Section */}
                  <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                    <label className="block text-xs font-bold text-slate-800 uppercase">
                      สีของสินค้า
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {COLOR_OPTIONS.map(([colorName, colorLabel]) => {
                        const currentColors = formData.colors.split(',').map((c) => c.trim()).filter(Boolean);
                        const isSelected = currentColors.includes(colorName);
                        return (
                          <button
                            key={colorName}
                            type="button"
                            onClick={() => {
                              let nextColors;
                              if (isSelected) {
                                nextColors = currentColors.filter((c) => c !== colorName);
                              } else {
                                nextColors = [...currentColors, colorName];
                              }
                              setFormData({ ...formData, colors: nextColors.join(', ') });
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                              isSelected
                                ? 'bg-brand-blue-600 text-white border-brand-blue-600 shadow-sm scale-95'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-100/50'
                            }`}
                          >
                            {isSelected ? '✓ ' : '+ '}{colorLabel}
                          </button>
                        );
                      })}
                    </div>
                    <div className="pt-1">
                      <input
                        type="text"
                        value={formData.colors}
                        onChange={(e) => setFormData({ ...formData, colors: e.target.value })}
                        placeholder="เช่น ดำ, ขาว, น้ำเงิน"
                        className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                      />
                    </div>
                  </div>

                  {/* Product Image Section */}
                  <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="block text-xs font-bold text-slate-800 uppercase">
                        รูปภาพสินค้า ({formData.images.length})
                      </label>
                      <label className="bg-brand-blue-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold hover:bg-brand-blue-700 cursor-pointer flex items-center gap-1.5 shadow-sm transition-all">
                        {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                        เพิ่มรูปภาพหลายรูป
                        <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                      </label>
                    </div>

                    {/* Quick URL Input */}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="หรือวางลิงก์รูปภาพ แล้วกด Enter..."
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const val = e.currentTarget.value.trim();
                            if (val) {
                              setFormData((prev) => {
                                const newImages = [...(prev.images || []), val];
                                return { ...prev, images: newImages, imageUrl: newImages[0] || '' };
                              });
                              e.currentTarget.value = '';
                            }
                          }
                        }}
                        className="flex-1 px-3.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                      />
                    </div>

                    {/* Image Grid */}
                    {formData.images.length > 0 ? (
                      <div className="grid grid-cols-4 gap-3 pt-2">
                        {formData.images.map((imgUrl, idx) => (
                          <div key={idx} className="aspect-square relative rounded-xl overflow-hidden border-2 border-white shadow-md bg-white group">
                            <Image src={imgUrl} alt={`รูปภาพสินค้า ${idx + 1}`} fill className="object-cover" />
                            {idx === 0 && (
                              <span className="absolute bottom-1 left-1 bg-brand-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow">
                                ภาพหลัก
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              className="absolute top-1 right-1 bg-red-600/90 hover:bg-red-600 text-white p-1 rounded-full opacity-90 group-hover:opacity-100 transition-opacity shadow"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-2 w-full h-24 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 text-xs font-medium bg-white/50 gap-1">
                        <ImageIcon className="w-6 h-6 text-slate-300" />
                        <span>ยังไม่ได้เพิ่มรูปภาพ กรุณาเลือก “เพิ่มรูปภาพ” ด้านบน</span>
                      </div>
                    )}
                  </div>
                </div>

                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:px-6 md:px-8">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-xl transition-all"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-xl bg-brand-blue-600 px-6 py-2.5 text-center text-sm font-bold text-white shadow-lg shadow-brand-blue-500/25 transition-all hover:bg-brand-blue-700 disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingProduct ? 'บันทึกการแก้ไข' : 'สร้างสินค้า'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
