import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';
import BannerSlideshow from '@/components/home/BannerSlideshow';
import { getTranslations } from 'next-intl/server';

export default async function Home() {
  const tHome = await getTranslations('Home');
  const tCat = await getTranslations('Categories');
  const tMock = await getTranslations('MockProducts');

  const MOCK_PRODUCTS = [
    { id: '1', name: tMock('prod1'), price: 450, originalPrice: 600, imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80', soldCount: 120, discountBadge: '-25%', isAd: true },
    { id: '2', name: tMock('prod2'), price: 890, originalPrice: 1200, imageUrl: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80', soldCount: 340 },
    { id: '3', name: tMock('prod3'), price: 650, imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80', soldCount: 89, isAd: false },
    { id: '4', name: tMock('prod4'), price: 1500, originalPrice: 2000, imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80', soldCount: 45, discountBadge: '-25%' },
    { id: '5', name: tMock('prod5'), price: 200, imageUrl: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80', soldCount: 1200 },
    { id: '6', name: tMock('prod6'), price: 790, originalPrice: 990, imageUrl: 'https://images.unsplash.com/photo-1503342394128-c104d54dba01?w=800&q=80', soldCount: 12 },
    { id: '7', name: tMock('prod7'), price: 590, imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80', soldCount: 430 },
    { id: '8', name: tMock('prod8'), price: 290, imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80', soldCount: 560, discountBadge: '-10%' },
    { id: '9', name: tMock('prod9'), price: 1100, originalPrice: 1500, imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80', soldCount: 88 },
    { id: '10', name: tMock('prod10'), price: 350, imageUrl: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80', soldCount: 210 },
    { id: '11', name: tMock('prod11'), price: 690, originalPrice: 890, imageUrl: 'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?w=800&q=80', soldCount: 150, discountBadge: '-20%', isAd: true },
    { id: '12', name: tMock('prod12'), price: 390, imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80', soldCount: 300 }
  ];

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
          {MOCK_PRODUCTS.map((product) => (
            <ProductCard key={product.id} {...product} />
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
