import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import BannerSlideshow from '@/components/home/BannerSlideshow';
import { getTranslations } from 'next-intl/server';
import prisma from '@/lib/prisma';

export default async function Home() {
  const tHome = await getTranslations('Home');
  const tCat = await getTranslations('Categories');
  const products = await prisma.product.findMany({
    take: 12,
    orderBy: { createdAt: 'desc' }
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

      {/* Categories Section */}
      <section className="container mx-auto px-4 md:px-6 mt-6">
        <div className="bg-white rounded-sm shadow-sm p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm md:text-base font-bold text-slate-800 uppercase">{tCat('title')}</h2>
          </div>
          <div className="grid grid-cols-5 md:grid-cols-10 gap-y-6">
            {CATEGORIES.map((cat, idx) => (
              <Link key={idx} href={cat.link} className="flex flex-col items-center justify-center gap-2 group hover:-translate-y-1 transition-transform">
                <div className="w-10 h-10 md:w-14 md:h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-xl md:text-2xl border border-slate-100 group-hover:border-brand-blue-300">
                  {cat.icon}
                </div>
                <span className="text-[10px] md:text-xs text-slate-700 text-center leading-tight w-16 truncate">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Daily Discover Section */}
      <section className="container mx-auto px-4 md:px-6 mt-6">
        
        {/* Header Tab */}
        <div className="bg-white sticky top-[104px] md:top-[72px] z-40 border-b-4 border-brand-blue-500">
          <div className="py-4 flex justify-center uppercase font-bold text-brand-blue-500 tracking-wider">
            {tHome('daily_discover')}
          </div>
        </div>

        {/* Dense Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 md:gap-3 mt-4">
          {products.map((product) => (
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

        {/* Load More Button */}
        <div className="mt-8 flex justify-center">
          <button className="bg-white border border-slate-300 text-slate-700 px-24 py-2 text-sm hover:bg-slate-50 transition-colors shadow-sm rounded-sm">
            {tHome('see_more')}
          </button>
        </div>

      </section>
    </div>
  );
}
