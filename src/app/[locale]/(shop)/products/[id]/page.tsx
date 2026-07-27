import { Truck, ShieldCheck } from 'lucide-react';
import prisma from '@/lib/prisma';
import { notFound } from 'next/navigation';
import ProductClient from './ProductClient';
import ProductGallery from '@/components/ProductGallery';

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const product = await prisma.product.findUnique({
    where: { id: resolvedParams.id },
    include: { category: true }
  });

  if (!product) {
    notFound();
  }

  let allImages: string[] = [];
  if ((product as any).images) {
    try {
      allImages = JSON.parse((product as any).images);
    } catch (e) {}
  }
  if (allImages.length === 0 && product.imageUrl) {
    allImages = [product.imageUrl];
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-12 pt-6">
      <div className="container mx-auto px-4 md:px-6">
        
        {/* Product Card */}
        <div className="bg-white rounded-sm shadow-sm p-4 md:p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-8">
            
            {/* Image Gallery */}
            <div className="w-full md:w-5/12 shrink-0">
              <ProductGallery images={allImages} name={product.name} />
            </div>

            {/* Product Info */}
            <div className="flex-1">
              <h1 className="text-xl md:text-2xl font-semibold text-slate-900 mb-2">
                {product.name}
              </h1>
              
              <div className="flex items-center gap-3 text-xs md:text-sm mb-4 text-slate-600">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-md font-bold">
                  {(product as any).conditionBadge || "✨ Vintage / 1 of 1 (สินค้ามือสองชิ้นเดียว)"}
                </span>
                <span className="text-slate-300">|</span>
                <span>ขายแล้ว: <strong className="text-slate-900">{product.soldCount}</strong> ชิ้น</span>
              </div>

              <div className="bg-slate-50 p-4 rounded-sm flex items-end gap-3 mb-6">
                {product.originalPrice && product.originalPrice > product.price && (
                  <div className="text-slate-400 line-through text-lg">฿{product.originalPrice}</div>
                )}
                <div className="text-3xl font-bold text-brand-blue-600">฿{product.price}</div>
                {product.discountBadge && (
                  <div className="bg-brand-blue-100 text-brand-blue-700 text-xs font-bold px-1 py-0.5 rounded-sm uppercase">
                    {product.discountBadge}
                  </div>
                )}
              </div>

              {/* Interactive Variations and Add to Cart */}
              <ProductClient product={product} />

              <div className="mt-8 border-t border-slate-100 pt-6 space-y-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <ShieldCheck className="w-5 h-5 text-brand-blue-500" />
                  100% Authentic Guarantee
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Truck className="w-5 h-5 text-brand-blue-500" />
                  Free Shipping over ฿99
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Product Details Section */}
        <div className="bg-white rounded-sm shadow-sm p-4 md:p-6">
          <div className="bg-slate-50 p-3 mb-4 rounded-sm">
            <h2 className="text-lg font-bold text-slate-800">Product Specifications</h2>
          </div>
          <div className="space-y-4 text-sm text-slate-700 mb-8 max-w-3xl">
            <div className="flex">
              <span className="w-36 text-slate-500 font-medium">Category</span>
              <span className="text-brand-blue-600 font-semibold">{(product as any).category?.name || 'General'}</span>
            </div>
            <div className="flex">
              <span className="w-36 text-slate-500 font-medium">Available Colors</span>
              <span>{(product as any).colors || 'Black, White, Blue'}</span>
            </div>
            <div className="flex">
              <span className="w-36 text-slate-500 font-medium">Material</span>
              <span>{(product as any).material || '100% Cotton Premium'}</span>
            </div>
            <div className="flex">
              <span className="w-36 text-slate-500 font-medium">Stock</span>
              <span>{product.stock} pieces</span>
            </div>
            <div className="flex">
              <span className="w-36 text-slate-500 font-medium">Ships From</span>
              <span>{(product as any).shipsFrom || 'Bangkok, Thailand'}</span>
            </div>
          </div>

          <div className="bg-slate-50 p-3 mb-4 rounded-sm">
            <h2 className="text-lg font-bold text-slate-800">Product Description</h2>
          </div>
          <div className="text-sm text-slate-700 leading-relaxed max-w-3xl space-y-4">
              <p>
                {product.description || 'No description available for this product.'}
              </p>
          </div>
        </div>

      </div>
    </div>
  );
}
