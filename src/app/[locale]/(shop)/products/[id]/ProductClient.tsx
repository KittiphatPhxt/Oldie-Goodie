'use client';

import { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { addToCart } from '@/app/actions/cart';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface ProductForCart {
  id: string;
  name: string;
  stock: number;
  colors: string | null;
  sizeStocks: string | null;
}

export default function ProductClient({ product }: { product: ProductForCart }) {
  const router = useRouter();

  let availableColors = ['Black', 'White', 'Blue'];
  if (product.colors) {
    availableColors = product.colors.split(',').map((c: string) => c.trim()).filter(Boolean);
  }
  const defaultColor = availableColors[0] || 'Black';
  const [selectedColor, setSelectedColor] = useState<string>(defaultColor);

  useEffect(() => {
    // Force scroll to top on mount to workaround Next.js App Router/next-intl Link scrolling issues
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  let availableSizes: { size: string; stock: number }[] = [];
  if (product.sizeStocks) {
    try {
      const parsed = JSON.parse(product.sizeStocks);
      availableSizes = Object.entries(parsed).map(([size, stock]) => ({ size, stock: Number(stock) || 0 }));
    } catch (e) {}
  }
  if (availableSizes.length === 0) {
    availableSizes = ['S', 'M', 'L', 'XL', 'Free Size'].map(s => ({ size: s, stock: product.stock > 0 ? product.stock : 0 }));
  }

  const defaultSize = availableSizes.find(s => s.stock > 0)?.size || availableSizes[0]?.size || 'M';
  const [selectedSize, setSelectedSize] = useState<string>(defaultSize);
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdding, setIsAdding] = useState(false);

  const colors = availableColors;

  const handleAddToCart = async () => {
    setIsAdding(true);
    try {
      const res = await addToCart(product.id, quantity, selectedSize, selectedColor);
      if (res.success) {
        toast.success(`เพิ่ม ${product.name} จำนวน ${quantity} ชิ้นลงตะกร้าเรียบร้อยแล้ว`);
        router.refresh();
      } else if (res.requireLogin) {
        toast.error('กรุณาเข้าสู่ระบบก่อนเพิ่มสินค้าลงตะกร้า');
        router.push('/sign-in?callbackUrl=/products/' + product.id);
      } else {
        toast.error(res.error || 'ไม่สามารถเพิ่มสินค้าลงตะกร้าได้');
      }
    } catch (error) {
      toast.error('เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    // Buy now can add to cart and immediately go to checkout
    setIsAdding(true);
    try {
      const res = await addToCart(product.id, quantity, selectedSize, selectedColor);
      if (res.success) {
        router.push('/cart');
      } else if (res.requireLogin) {
        toast.error('กรุณาเข้าสู่ระบบเพื่อดำเนินการต่อ');
        router.push('/sign-in?callbackUrl=/cart');
      } else {
        toast.error(res.error || 'ไม่สามารถเพิ่มสินค้าลงตะกร้าได้');
      }
    } catch (error) {
      toast.error('เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="space-y-6 mb-8">
      <div className="flex items-center">
        <span className="w-24 text-sm text-slate-500 shrink-0">สี</span>
        <div className="flex gap-2 flex-wrap">
          {colors.map(c => (
            <button 
              key={c}
              onClick={() => setSelectedColor(c)}
              className={`px-4 py-1.5 rounded-sm text-sm font-medium transition-colors ${
                selectedColor === c 
                  ? 'border-2 border-brand-blue-600 text-brand-blue-600' 
                  : 'border border-slate-300 text-slate-700 hover:border-brand-blue-600 hover:text-brand-blue-600'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      
      <div className="flex items-center">
        <span className="w-24 text-sm text-slate-500 shrink-0">ขนาด</span>
        <div className="flex gap-2 flex-wrap items-center">
          {availableSizes.map(item => {
            const isOutOfStock = item.stock <= 0;
            return (
              <button 
                key={item.size}
                disabled={isOutOfStock}
                onClick={() => setSelectedSize(item.size)}
                className={`px-3.5 py-1.5 rounded-sm text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isOutOfStock
                    ? 'border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                    : selectedSize === item.size 
                      ? 'border-2 border-brand-blue-600 text-brand-blue-600 bg-brand-blue-50/50' 
                      : 'border border-slate-300 text-slate-700 hover:border-brand-blue-600 hover:text-brand-blue-600'
                }`}
              >
                <span>{item.size}</span>
                {!isOutOfStock && (
                  <span className="text-[11px] text-slate-400 font-normal">({item.stock})</span>
                )}
                {isOutOfStock && (
                  <span className="text-[10px] text-rose-500 font-bold">หมด</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center">
        <span className="w-24 text-sm text-slate-500 shrink-0">จำนวน</span>
        <div className="flex items-center border border-slate-300 rounded-sm">
          <button 
            onClick={() => setQuantity(q => Math.max(1, q - 1))}
            className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 border-r border-slate-300"
          >
            -
          </button>
          <input 
            type="text" 
            value={quantity} 
            readOnly 
            className="w-12 h-8 text-center text-sm outline-none bg-transparent" 
          />
          <button 
            onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
            className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 border-l border-slate-300"
          >
            +
          </button>
        </div>
        <span className="ml-4 text-sm text-slate-500">มีสินค้า {product.stock} ชิ้น</span>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 pt-2">
        <button 
          onClick={handleAddToCart}
          disabled={isAdding}
          className="flex-1 max-w-[250px] flex items-center justify-center gap-2 bg-brand-blue-50 text-brand-blue-600 border border-brand-blue-600 py-3 rounded-sm font-medium hover:bg-brand-blue-100 transition-colors disabled:opacity-50"
        >
          <ShoppingCart className="w-5 h-5" />
          {isAdding ? 'กำลังเพิ่มสินค้า...' : 'เพิ่มสินค้าลงตะกร้า'}
        </button>
        <button 
          onClick={handleBuyNow}
          disabled={isAdding}
          className="flex-1 max-w-[250px] bg-brand-blue-600 text-white py-3 rounded-sm font-medium shadow-sm hover:bg-brand-blue-700 transition-colors disabled:opacity-50"
        >
          ซื้อทันที
        </button>
      </div>
    </div>
  );
}
