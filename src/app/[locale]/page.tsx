import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import BannerSlideshow from '@/components/home/BannerSlideshow';
import { getTranslations } from 'next-intl/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const tHome = await getTranslations('Home');
  const tCat = await getTranslations('Categories');
  
  // Fetch categories with their top 6 latest products
  const categoriesWithProducts = await prisma.category.findMany({
    orderBy: { id: 'asc' },
    include: {
      products: {
        take: 6,
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  const CATEGORIES = [
    { name: tCat('tshirts'), icon: '👕', link: '/search?category=tshirts' },
    { name: tCat('sweaters'), icon: '🧥', link: '/search?category=sweaters' },
    { name: tCat('jackets'), icon: '🧥', link: '/search?category=jackets' },
    { name: tCat('vintage'), icon: '🧥', link: '/search?category=vintage' }
  ];

  return (
    <div className="flex flex-col w-full bg-slate-50 min-h-screen pb-20">
      
      {/* Banner Section */}
      <div className="container mx-auto px-4 md:px-6 pt-4 md:pt-6">
        <div className="grid grid-cols-3 gap-2 md:gap-4 h-32 sm:h-48 md:h-64 lg:h-80">
          <BannerSlideshow />
          <div className="col-span-1 flex flex-col gap-2 md:gap-4">
            <Link href="/promotions/free-shipping" className="flex-1 relative rounded-sm shadow-sm overflow-hidden group">
              <Image 
                src="/images/banners/banner99bath.png" 
                alt="Free Shipping" 
                fill 
                sizes="(max-width: 768px) 33vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-300" 
              />
            </Link>
            <Link href="/promotions/new-vintage" className="flex-1 relative rounded-sm shadow-sm overflow-hidden group">
              <Image 
                src="/images/banners/newvintage.png" 
                alt="New Vintage" 
                fill 
                sizes="(max-width: 768px) 33vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-300" 
              />
            </Link>
          </div>
        </div>
      </div>

      {/* Categories Section Removed as per user request */}

      {/* Products by Category Section */}
      <div className="container mx-auto px-4 md:px-6 mt-8 space-y-12">
        {categoriesWithProducts.map((category) => (
          category.products.length > 0 && (
            <section key={category.id} className="bg-white p-4 md:p-6 rounded-sm shadow-sm border-t-4 border-brand-blue-500">
              <div className="flex justify-between items-end mb-6 border-b border-slate-100 pb-2">
                <h2 className="text-xl md:text-2xl font-bold text-slate-800 uppercase tracking-wide">
                  {category.name}
                </h2>
                <Link href={`/search?category=${category.slug}`} className="text-brand-blue-600 hover:text-brand-blue-800 text-sm font-semibold flex items-center gap-1 group">
                  See All 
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
