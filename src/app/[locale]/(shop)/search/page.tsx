import ProductCard from '@/components/product/ProductCard';
import { Filter, Check } from 'lucide-react';
import prisma from '@/lib/prisma';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams.q || '';
  const selectedCategorySlug = resolvedParams.category || '';

  // 1. Fetch categories for sidebar filter
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' }
  });

  const activeCategory = categories.find(c => c.slug === selectedCategorySlug);

  // 2. Build Prisma where clause
  const where: any = {};
  
  if (query) {
    where.name = { contains: query, mode: 'insensitive' };
  }

  if (selectedCategorySlug) {
    where.category = {
      slug: selectedCategorySlug
    };
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      category: true
    }
  });

  return (
    <div className="bg-slate-50 min-h-screen pb-12 pt-6">
      <div className="container mx-auto px-4 md:px-6">
        
        <div className="flex flex-col md:flex-row gap-6">
          
          {/* Sidebar Filter */}
          <aside className="w-full md:w-64 shrink-0 bg-white p-4 rounded-sm shadow-sm h-fit">
            <div className="flex items-center justify-between font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 uppercase text-sm">
              <span className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-brand-blue-600" />
                Search Filter
              </span>
              {selectedCategorySlug && (
                <Link href={query ? `/search?q=${encodeURIComponent(query)}` : '/search'} className="text-xs text-red-500 font-normal hover:underline">
                  Clear filter
                </Link>
              )}
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-slate-700 mb-3 text-sm">Categories</h3>
              <div className="space-y-1.5 text-sm text-slate-600">
                <Link
                  href={query ? `/search?q=${encodeURIComponent(query)}` : '/search'}
                  className={`flex items-center justify-between p-2 rounded-sm transition-colors ${!selectedCategorySlug ? 'bg-brand-blue-50 font-bold text-brand-blue-600' : 'hover:bg-slate-50 text-slate-700'}`}
                >
                  <span>All Categories</span>
                  {!selectedCategorySlug && <Check className="w-4 h-4 text-brand-blue-600" />}
                </Link>

                {categories.map((cat) => {
                  const isActive = selectedCategorySlug === cat.slug;
                  const href = query 
                    ? `/search?q=${encodeURIComponent(query)}&category=${cat.slug}` 
                    : `/search?category=${cat.slug}`;

                  return (
                    <Link
                      key={cat.id}
                      href={href}
                      className={`flex items-center justify-between p-2 rounded-sm transition-colors ${isActive ? 'bg-brand-blue-50 font-bold text-brand-blue-600' : 'hover:bg-slate-50 text-slate-700'}`}
                    >
                      <span>{cat.name}</span>
                      {isActive && <Check className="w-4 h-4 text-brand-blue-600" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <main className="flex-1">
            <div className="bg-white p-4 mb-4 rounded-sm shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
              <div className="text-slate-600">
                {activeCategory ? (
                  <div>
                    Category: <span className="font-bold text-brand-blue-600 text-base">{activeCategory.name}</span>
                    {query && <span> (Matching "{query}")</span>}
                  </div>
                ) : query ? (
                  <>Search result for <span className="font-semibold text-brand-blue-600">"{query}"</span></>
                ) : (
                  <span className="font-bold text-slate-800 text-base">All Products</span>
                )}
                <div className="text-xs text-slate-400 mt-0.5">Found {products.length} products</div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-slate-500">Sort by</span>
                <select className="border border-slate-300 rounded-sm px-2 py-1 outline-none text-slate-700 focus:border-brand-blue-500 text-xs md:text-sm">
                  <option>Latest</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-3">
              {products.length > 0 ? (
                products.map(product => (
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
                <div className="col-span-full bg-white p-12 text-center text-slate-500 rounded-sm shadow-sm">
                  No products found in this category.
                </div>
              )}
            </div>
          </main>
          
        </div>

      </div>
    </div>
  );
}
