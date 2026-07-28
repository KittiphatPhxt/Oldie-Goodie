'use client';

import { useState } from 'react';
import Image from 'next/image';

interface ProductGalleryProps {
  images: string[];
  name: string;
}

export default function ProductGallery({ images, name }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="w-full aspect-square relative rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 font-medium">
        ยังไม่มีรูปภาพสินค้า
      </div>
    );
  }

  const currentImage = images[selectedIndex] || images[0];

  return (
    <div className="space-y-4">
      {/* Main Big Image */}
      <div className="w-full aspect-square relative rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shadow-sm group">
        <Image
          src={currentImage}
          alt={`${name} รูปที่ ${selectedIndex + 1}`}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          priority
        />
      </div>

      {/* Thumbnails Row (only show if more than 1 image) */}
      {images.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
          {images.map((imgUrl, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIndex(idx)}
              className={`w-20 h-20 shrink-0 relative rounded-lg overflow-hidden border-2 transition-all cursor-pointer bg-slate-100 ${
                selectedIndex === idx
                  ? 'border-brand-blue-600 shadow-md scale-95 opacity-100 ring-2 ring-brand-blue-500/20'
                  : 'border-slate-200 opacity-60 hover:opacity-100 hover:border-slate-300'
              }`}
            >
              <Image
                src={imgUrl}
                alt={`ภาพขนาดย่อ ${name} รูปที่ ${idx + 1}`}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
