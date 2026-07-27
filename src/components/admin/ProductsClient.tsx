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
}

const DEFAULT_SIZES: Record<string, number | string> = { S: 0, M: 0, L: 0, XL: 0, '2XL': 0, '3XL': 0, 'Free Size': 0 };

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
    colors: 'Black, White, Blue',
    material: '100% Cotton Premium',
    shipsFrom: 'Bangkok, Thailand',
    categoryId: categories[0]?.id || '',
    imageUrl: '',
    images: [] as string[],
    discountBadge: '',
    conditionBadge: ' Vintage / 1 of 1 (สินค้ามือสองชิ้นเดียว)',
    soldCount: '0',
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
      colors: 'Black, White, Blue',
      material: '100% Cotton Premium',
      shipsFrom: 'Bangkok, Thailand',
      categoryId: categories[0]?.id || '',
      imageUrl: '',
      images: [] as string[],
      discountBadge: '',
      conditionBadge: '✨ Vintage / 1 of 1 (สินค้ามือสองชิ้นเดียว)',
      soldCount: '0',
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
      colors: product.colors || 'Black, White, Blue',
      material: product.material || '100% Cotton Premium',
      shipsFrom: product.shipsFrom || 'Bangkok, Thailand',
      categoryId: product.categoryId,
      imageUrl: product.imageUrl || '',
      images: parsedImages,
      discountBadge: product.discountBadge || '',
      conditionBadge: product.conditionBadge || '✨ Vintage / 1 of 1 (สินค้ามือสองชิ้นเดียว)',
      soldCount: product.soldCount !== undefined ? product.soldCount.toString() : '0',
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
        toast.error('Failed to upload image(s)');
      }
    } catch (err) {
      toast.error('Failed to upload image(s)');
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
        });
      }
      setIsModalOpen(false);
      toast.success(editingProduct ? 'Product updated successfully!' : 'Product created successfully!');
      setTimeout(() => window.location.reload(), 1000);
    } catch (err: any) {
      toast.error(err.message || 'Error saving product');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await deleteProduct(id);
      if (res.success) {
        setProducts(products.filter((p) => p.id !== id));
        toast.success('Product deleted successfully');
      } else {
        toast.error(res.error || 'Failed to delete product');
      }
    } catch (err: any) {
      toast.error('Failed to delete product');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Products</h2>
          <p className="text-sm text-slate-500">Manage store inventory and product listings</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-brand-blue-500 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-brand-blue-600 transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {products.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <p>No products available yet. Click "Add Product" to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Stock</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-4">
                      <div className="w-12 h-12 relative rounded-lg bg-slate-100 flex-shrink-0 overflow-hidden border border-slate-200">
                        {product.imageUrl ? (
                          <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">No Img</div>
                        )}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800 block line-clamp-1">{product.name}</span>
                        {product.discountBadge && (
                          <span className="text-[10px] bg-red-100 text-red-600 font-semibold px-1.5 py-0.5 rounded">
                            {product.discountBadge}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full text-xs font-medium">
                        {product.category?.name || '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">฿{product.price.toLocaleString()}</div>
                      {product.originalPrice && (
                        <div className="text-xs text-slate-400 line-through">฿{product.originalPrice.toLocaleString()}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          product.stock > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-2 text-slate-500 hover:text-brand-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 rounded-lg transition-colors text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete product"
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
        <div className="fixed inset-0 z-[200] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 md:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-6 md:p-8 shadow-2xl border border-slate-100 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-6 sticky top-0 bg-white z-10">
              <div>
                <h3 className="text-xl font-extrabold text-slate-800">
                  {editingProduct ? '✏️ Edit Product' : '✨ Add New Product'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {editingProduct ? 'Update product details, inventory, and variations.' : 'Create a new item in your store catalog.'}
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

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                
                {/* LEFT COLUMN: General Info & Pricing */}
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-2 mb-3">
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      ℹ️ General Information
                    </h4>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Product Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Vintage Heavyweight Tee"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Category</label>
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
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Price (฿)</label>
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
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Original Price (฿)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.originalPrice}
                        onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                        placeholder="Optional"
                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">🏷️ Condition Badge (ป้ายสภาพสินค้า)</label>
                      <input
                        type="text"
                        value={formData.conditionBadge}
                        onChange={(e) => setFormData({ ...formData, conditionBadge: e.target.value })}
                        placeholder="✨ Vintage / 1 of 1 (สินค้ามือสองชิ้นเดียว)"
                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">🔥 Sold Count (ยอดขายจริงในฐานข้อมูล)</label>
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
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Discount Badge</label>
                    <input
                      type="text"
                      value={formData.discountBadge}
                      onChange={(e) => setFormData({ ...formData, discountBadge: e.target.value })}
                      placeholder="e.g. -20%, HOT, NEW"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">🧵 Material</label>
                      <input
                        type="text"
                        value={formData.material}
                        onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                        placeholder="100% Cotton Premium"
                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">📍 Ships From</label>
                      <input
                        type="text"
                        value={formData.shipsFrom}
                        onChange={(e) => setFormData({ ...formData, shipsFrom: e.target.value })}
                        placeholder="Bangkok, Thailand"
                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Description</label>
                    <textarea
                      rows={4}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Write a detailed description of the product..."
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all leading-relaxed"
                    ></textarea>
                  </div>
                </div>

                {/* RIGHT COLUMN: Inventory, Colors & Media */}
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-2 mb-3">
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      📦 Variations & Inventory
                    </h4>
                  </div>

                  {/* Per-Size Stock Grid */}
                  <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="block text-xs font-bold text-slate-800 uppercase">
                        Stock Quantity by Size (สต็อกแยกตามไซส์)
                      </label>
                      <span className="text-xs font-extrabold text-brand-blue-700 bg-brand-blue-100 px-3 py-1 rounded-full border border-brand-blue-200/60 shadow-2xs">
                        Total: {Object.values(formData.sizeStocks).reduce((sum: number, v) => sum + (Number(v) || 0), 0)} pcs
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-4 sm:grid-cols-4 gap-2.5 pt-1">
                      {['S', 'M', 'L', 'XL', '2XL', '3XL', 'Free Size'].map((sizeKey) => (
                        <div key={sizeKey} className="bg-white p-2.5 rounded-xl border border-slate-200 text-center shadow-2xs hover:border-brand-blue-400 transition-colors">
                          <span className="block text-xs font-extrabold text-slate-700 mb-1">{sizeKey === 'Free Size' ? 'Free' : sizeKey}</span>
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
                      🎨 Available Colors (กำหนดสีสินค้า)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {['Black', 'White', 'Navy', 'Grey', 'Red', 'Beige', 'Brown', 'Blue', 'Green', 'Pink'].map((colorName) => {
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
                            {isSelected ? '✓ ' : '+ '}{colorName}
                          </button>
                        );
                      })}
                    </div>
                    <div className="pt-1">
                      <input
                        type="text"
                        value={formData.colors}
                        onChange={(e) => setFormData({ ...formData, colors: e.target.value })}
                        placeholder="e.g. Black, White, Navy (หรือพิมพ์สีเองได้ที่นี่)"
                        className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue-500/20 focus:border-brand-blue-500 transition-all"
                      />
                    </div>
                  </div>

                  {/* Product Image Section */}
                  <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="block text-xs font-bold text-slate-800 uppercase">
                        🖼️ Product Images ({formData.images.length})
                      </label>
                      <label className="bg-brand-blue-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold hover:bg-brand-blue-700 cursor-pointer flex items-center gap-1.5 shadow-sm transition-all">
                        {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                        Add Photos (เลือกได้หลายรูป)
                        <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                      </label>
                    </div>

                    {/* Quick URL Input */}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Or paste an image URL and press Enter..."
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
                            <Image src={imgUrl} alt={`Product ${idx}`} fill className="object-cover" />
                            {idx === 0 && (
                              <span className="absolute bottom-1 left-1 bg-brand-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow">
                                Cover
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
                        <span>No images added yet. Click "Add Photos" above.</span>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Footer Actions */}
              <div className="flex justify-end items-center gap-3 pt-5 border-t border-slate-100 sticky bottom-0 bg-white z-10 py-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-brand-blue-600 text-white px-6 py-2.5 text-sm font-bold rounded-xl hover:bg-brand-blue-700 shadow-lg shadow-brand-blue-500/25 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
