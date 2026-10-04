import ProductCard from '@/components/product/ProductCard';
import prisma from '@/lib/prisma';
import { Flame, TrendingUp } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function NewArrivalsPage() {
  const products = await prisma.product.findMany({
    where: { 
      stock: { gt: 0 },
      isNew: true
    },
    orderBy: { createdAt: 'desc' },
    take: 40,
    include: { category: true },
  });

  return (
    <div className="bg-slate-50 min-h-screen pb-16 pt-6">
      <div className="container mx-auto px-4 md:px-6 max-w-7xl">
        
        {/* Beautiful Header */}
        <div className="mb-6 rounded-3xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-700 p-8 text-white shadow-xl shadow-blue-900/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-sky-300/20 rounded-full blur-2xl"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-white/20 text-white text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-md uppercase tracking-wider flex items-center gap-1.5 shadow-sm border border-white/10">
                  <Flame className="w-3 h-3" /> ล่าสุด
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-3 flex items-center gap-3 drop-shadow-md">
                สินค้าใหม่ล่าสุด <TrendingUp className="w-8 h-8 lg:w-10 lg:h-10 text-sky-200" />
              </h1>
              <p className="text-sky-50 max-w-xl text-sm sm:text-base font-medium opacity-90 leading-relaxed">
                อัปเดตแฟชั่นวินเทจไอเทมใหม่ล่าสุด ส่งตรงจากกระสอบ อัปเดตก่อนใครที่นี่ สินค้ามีอย่างละชิ้นเท่านั้น!
              </p>
            </div>
          </div>
        </div>

        {/* Full-Width Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4 mt-6">
          {products.length > 0 ? (
            products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                price={product.price}
                originalPrice={product.originalPrice || undefined}
                imageUrl={product.imageUrl || ''}
                soldCount={product.soldCount}
                discountBadge={product.discountBadge || undefined}
                isAd={product.isAd}
              />
            ))
          ) : (
            <div className="col-span-full bg-white p-16 text-center text-slate-500 rounded-xl border border-slate-200 flex flex-col items-center justify-center space-y-2 shadow-sm">
              <h3 className="text-base font-semibold text-slate-700">ไม่พบรายการสินค้า</h3>
              <p className="text-xs text-slate-400 max-w-md">
                ยังไม่มีสินค้าเข้ามาใหม่ในตอนนี้ กรุณากลับมาตรวจสอบอีกครั้ง
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
