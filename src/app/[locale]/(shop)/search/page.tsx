import ProductCard from '@/components/product/ProductCard';
import { Filter } from 'lucide-react';
import prisma from '@/lib/prisma';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams.q || '';
  
  // Build Prisma where clause
  const where: any = {};
  if (query) {
    where.name = { contains: query };
  }
  
  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });

  return (
    <div className="bg-slate-50 min-h-screen pb-12 pt-6">
      <div className="container mx-auto px-4 md:px-6">
        
        <div className="flex flex-col md:flex-row gap-6">
          
          {/* Sidebar Filter */}
          <aside className="w-full md:w-56 shrink-0 bg-white p-4 rounded-sm shadow-sm h-fit">
            <div className="flex items-center gap-2 font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 uppercase text-sm">
              <Filter className="w-4 h-4" />
              Search Filter
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-slate-700 mb-3 text-sm">Category</h3>
              <div className="space-y-2 text-sm text-slate-600">
                <label className="flex items-center gap-2 cursor-pointer hover:text-brand-blue-600">
                  <input type="checkbox" className="rounded text-brand-blue-600 focus:ring-brand-blue-500" />
                  T-Shirts
                </label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-brand-blue-600">
                  <input type="checkbox" className="rounded text-brand-blue-600 focus:ring-brand-blue-500" />
                  Jackets
                </label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-brand-blue-600">
                  <input type="checkbox" className="rounded text-brand-blue-600 focus:ring-brand-blue-500" />
                  Sweaters
                </label>
              </div>
            </div>

            <div className="mb-6 border-t border-slate-100 pt-4">
              <h3 className="font-semibold text-slate-700 mb-3 text-sm">Price Range</h3>
              <div className="flex items-center gap-2">
                <input type="number" placeholder="Min" className="w-full px-2 py-1 border border-slate-300 rounded-sm text-sm" />
                <span className="text-slate-400">-</span>
                <input type="number" placeholder="Max" className="w-full px-2 py-1 border border-slate-300 rounded-sm text-sm" />
              </div>
              <button className="w-full bg-brand-blue-600 text-white text-sm py-1.5 rounded-sm mt-3 hover:bg-brand-blue-700">
                Apply
              </button>
            </div>

            <div className="mb-6 border-t border-slate-100 pt-4">
              <h3 className="font-semibold text-slate-700 mb-3 text-sm">Size</h3>
              <div className="flex flex-wrap gap-2">
                {['S', 'M', 'L', 'XL', 'XXL'].map(size => (
                  <button key={size} className="w-8 h-8 flex items-center justify-center border border-slate-300 text-sm rounded-sm hover:border-brand-blue-500 hover:text-brand-blue-600">
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <main className="flex-1">
            <div className="bg-white p-3 mb-4 rounded-sm shadow-sm flex items-center justify-between text-sm">
              <div className="text-slate-600">
                {query ? (
                  <>Search result for <span className="font-semibold text-brand-blue-600">"{query}"</span></>
                ) : (
                  <>All Products</>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-slate-500">Sort by</span>
                <select className="border border-slate-300 rounded-sm px-2 py-1 outline-none text-slate-700 focus:border-brand-blue-500">
                  <option>Top Sales</option>
                  <option>Latest</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-3">
              {products.length > 0 ? products.map(product => (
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
              )) : (
                <div className="col-span-full text-center py-12 text-slate-500">
                  No products found.
                </div>
              )}
            </div>

            <div className="mt-8 flex justify-center">
              <div className="flex gap-1">
                <button className="w-8 h-8 flex items-center justify-center bg-brand-blue-600 text-white rounded-sm shadow-sm">1</button>
                <button className="w-8 h-8 flex items-center justify-center bg-white text-slate-600 hover:bg-slate-50 rounded-sm shadow-sm border border-slate-200">2</button>
                <button className="w-8 h-8 flex items-center justify-center bg-white text-slate-600 hover:bg-slate-50 rounded-sm shadow-sm border border-slate-200">3</button>
                <span className="w-8 h-8 flex items-center justify-center text-slate-400">...</span>
                <button className="w-8 h-8 flex items-center justify-center bg-white text-slate-600 hover:bg-slate-50 rounded-sm shadow-sm border border-slate-200">10</button>
              </div>
            </div>
          </main>
          
        </div>

      </div>
    </div>
  );
}
