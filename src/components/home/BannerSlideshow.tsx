"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
}

export default function BannerSlideshow({ banners }: { banners: Banner[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (banners.length < 2) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) return null;

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % banners.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);

  return (
    <div className="relative w-full h-full rounded-sm overflow-hidden group">
      {/* Slides */}
      <div 
        className="flex h-full w-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {banners.map((banner) => (
          <a key={banner.id} href={banner.linkUrl || undefined} className={`w-full h-full flex-shrink-0 relative ${banner.linkUrl ? 'cursor-pointer' : 'cursor-default'}`}>
            <Image 
              src={banner.imageUrl}
              alt={banner.title} 
              fill 
              sizes="100vw"
              className="object-cover"
              priority={banner.id === banners[0].id}
            />
            {/* แสดงข้อความทับภาพเฉพาะเมื่อผู้ดูแลกรอกเอง */}
            {((banner.title && !banner.title.startsWith('แบนเนอร์หน้าแรก')) || banner.subtitle) && (
              <div className="absolute inset-0 bg-gradient-to-r from-brand-blue-900/70 to-transparent flex flex-col justify-center items-start p-8 md:p-12 text-white">
                {banner.title && !banner.title.startsWith('แบนเนอร์หน้าแรก') && <h2 className="text-2xl md:text-4xl lg:text-5xl font-extrabold mb-2 md:mb-4 drop-shadow-lg tracking-tight max-w-[80%]">{banner.title}</h2>}
                {banner.subtitle && <p className="text-sm md:text-lg lg:text-xl font-medium drop-shadow-md text-brand-blue-100">{banner.subtitle}</p>}
              </div>
            )}
          </a>
        ))}
      </div>

      {/* Controls */}
      {banners.length > 1 && <button
        onClick={prevSlide}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 bg-white/30 hover:bg-white text-brand-blue-900 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md"
        aria-label="สไลด์ก่อนหน้า"
      >
        <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
      </button>}
      {banners.length > 1 && <button
        onClick={nextSlide}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 bg-white/30 hover:bg-white text-brand-blue-900 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md"
        aria-label="สไลด์ถัดไป"
      >
        <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
      </button>}

      {/* Indicators */}
      {banners.length > 1 && <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
        {banners.map((_, idx) => (
          <button 
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-2 rounded-full transition-all duration-300 ${idx === currentIndex ? 'bg-white w-6 shadow-sm' : 'bg-white/50 w-2 hover:bg-white/80'}`}
            aria-label={`ไปยังสไลด์ที่ ${idx + 1}`}
          />
        ))}
      </div>}
    </div>
  );
}
