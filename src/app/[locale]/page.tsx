import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import BannerSlideshow from '@/components/home/BannerSlideshow';
import HomeSearchBar from '@/components/home/HomeSearchBar';
import HomeQuickMenuBar from '@/components/home/HomeQuickMenuBar';
import { getTranslations } from 'next-intl/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const tCat = await getTranslations('Categories');
  
  // Fetch categories with their top 6 latest available products (stock > 0)
  const categoriesWithProducts = await prisma.category.findMany({
    orderBy: { id: 'asc' },
    include: {
      products: {
        where: { stock: { gt: 0 } },
        take: 6,
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  const banners = await prisma.homeBanner.findMany({
    where: { isActive: true },
    orderBy: { updatedAt: 'desc' },
  });

  const categories = categoriesWithProducts.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
  }));

  return (
    <div className="flex flex-col w-full bg-slate-50 min-h-screen pb-20">
      
      {/* Banner Section */}
      {banners.length > 0 && (
        <div className="container mx-auto px-4 md:px-6 pt-4 md:pt-6">
          <div className="w-full h-40 sm:h-56 md:h-72 lg:h-[400px]">
            <BannerSlideshow banners={banners} />
          </div>
        </div>
      )}

      {/* Quick Action & Categories Navigation Bar */}
      <div className="container mx-auto px-4 md:px-6">
        <HomeQuickMenuBar categories={categories} />
      </div>

      <div className="container mx-auto px-4 md:px-6">
        <div className="block md:hidden">
          <HomeSearchBar />
        </div>
      </div>

      {/* Products by Category Section */}
      <div className="container mx-auto px-4 md:px-6 mt-8 space-y-12">
        {categoriesWithProducts.map((category) => (
          category.products.length > 0 && (
            <section
              key={category.id}
              id={`category-${category.slug}`}
              className="bg-white p-4 md:p-6 rounded-sm shadow-sm border-t-4 border-brand-blue-500 scroll-mt-24"
            >
              <div className="flex justify-between items-end mb-6 border-b border-slate-100 pb-2">
                <h2 className="text-xl md:text-2xl font-bold text-slate-800 uppercase tracking-wide">
                  {category.name}
                </h2>
                <Link href={`/search?category=${category.slug}`} className="text-brand-blue-600 hover:text-brand-blue-800 text-sm font-semibold flex items-center gap-1 group">
                  ดูสินค้าทั้งหมด
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
                {category.products.map((product) => (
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
                ))}
              </div>
            </section>
          )
        ))}
      </div>
    </div>
  );
}
