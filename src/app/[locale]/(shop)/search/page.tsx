import ProductCard from '@/components/product/ProductCard';
import prisma from '@/lib/prisma';
import SearchFilterBar from '@/components/shop/SearchFilterBar';
import type { Prisma } from '@prisma/client';

export const dynamic = 'force-dynamic';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string; onSale?: string }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams.q || '';
  const selectedCategorySlug = resolvedParams.category || '';
  const sort = resolvedParams.sort || 'latest';
  const onSale = resolvedParams.onSale === 'true';

  // 1. Fetch total active products in store
  const totalAllProducts = await prisma.product.count({
    where: { stock: { gt: 0 } },
  });

  // 2. Fetch categories with counts of active products
  const categoriesRaw = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: {
          products: {
            where: { stock: { gt: 0 } },
          },
        },
      },
    },
  });

  const categories = categoriesRaw.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    count: c._count.products,
  }));

  // 3. Build Prisma where clause (hide out-of-stock items from storefront)
  const where: Prisma.ProductWhereInput = {
    stock: { gt: 0 },
  };

  if (query) {
    where.name = { contains: query, mode: 'insensitive' };
  }

  if (selectedCategorySlug) {
    where.category = {
      slug: selectedCategorySlug,
    };
  }

  if (onSale) {
    where.isSale = true;
  }

  // 4. Build sorting logic
  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
  if (sort === 'price_asc') {
    orderBy = { price: 'asc' };
  } else if (sort === 'price_desc') {
    orderBy = { price: 'desc' };
  } else if (sort === 'sold_desc') {
    orderBy = { soldCount: 'desc' };
  }

  const products = await prisma.product.findMany({
    where,
    orderBy,
    include: {
      category: true,
    },
  });

  return (
    <div className="bg-slate-50 min-h-screen pb-16 pt-6">
      <div className="container mx-auto px-4 md:px-6 max-w-7xl">
        {/* New Breathtaking Search Filter Bar */}
        <SearchFilterBar
          categories={categories}
          totalAllProducts={totalAllProducts}
          currentQuery={query}
          currentCategory={selectedCategorySlug}
          currentSort={sort}
          filteredCount={products.length}
        />

        {/* Full-Width Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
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
            <div className="col-span-full bg-white p-16 text-center text-slate-500 rounded-xl border border-slate-200 flex flex-col items-center justify-center space-y-2">
              <h3 className="text-base font-semibold text-slate-700">ไม่พบรายการสินค้า</h3>
              <p className="text-xs text-slate-400 max-w-md">
                โปรดตรวจสอบคำค้นหาอีกครั้ง หรือเลือกชมสินค้าในหมวดหมู่อื่น
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
