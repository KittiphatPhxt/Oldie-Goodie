"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

export default function BannerSlideshow() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const t = useTranslations('Home');

  const BANNERS = [
    {
      id: 1,
      imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=80",
      title: t('sale_banner'),
      subtitle: "Vintage & Classic Collection"
    },
    {
      id: 2,
      imageUrl: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=1200&q=80",
      title: "New Arrivals",
      subtitle: t('new_drops')
    },
    {
      id: 3,
      imageUrl: "https://images.unsplash.com/photo-1489987707023-afc31e66bf45?w=1200&q=80",
      title: "Special Delivery",
      subtitle: t('free_shipping')
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % BANNERS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [BANNERS.length]);

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % BANNERS.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + BANNERS.length) % BANNERS.length);

  return (
    <div className="relative w-full h-full rounded-sm overflow-hidden group col-span-2">
      {/* Slides */}
      <div 
        className="flex h-full w-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {BANNERS.map((banner) => (
          <div key={banner.id} className="w-full h-full flex-shrink-0 relative">
            <Image 
              src={banner.imageUrl} 
              alt={banner.title} 
              fill 
              sizes="(max-width: 768px) 100vw, 66vw"
              className="object-cover"
              priority={banner.id === 1}
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-brand-blue-900/70 to-transparent flex flex-col justify-center items-start p-8 md:p-12 text-white">
              <h2 className="text-2xl md:text-4xl lg:text-5xl font-extrabold mb-2 md:mb-4 drop-shadow-lg tracking-tight max-w-[80%]">
                {banner.title}
              </h2>
              <p className="text-sm md:text-lg lg:text-xl font-medium drop-shadow-md text-brand-blue-100">
                {banner.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <button 
        onClick={prevSlide}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 bg-white/30 hover:bg-white text-brand-blue-900 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
      </button>
      <button 
        onClick={nextSlide}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 bg-white/30 hover:bg-white text-brand-blue-900 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
      </button>

      {/* Indicators */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
        {BANNERS.map((_, idx) => (
          <button 
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-2 rounded-full transition-all duration-300 ${idx === currentIndex ? 'bg-white w-6 shadow-sm' : 'bg-white/50 w-2 hover:bg-white/80'}`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
