import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  soldCount?: number;
  discountBadge?: string;
  isAd?: boolean;
}

export default function ProductCard({
  id,
  name,
  price,
  originalPrice,
  imageUrl,
  soldCount = 0,
  discountBadge,
  isAd
}: ProductCardProps) {
  const t = useTranslations('Product');

  return (
    <div className="group bg-white flex flex-col overflow-hidden hover:-translate-y-1 hover:shadow-md transition-all duration-200 border border-slate-100 hover:border-brand-blue-500 relative">
      
      {/* Image Container */}
      <Link href={`/products/${id}`} className="relative aspect-square overflow-hidden bg-slate-100 block">
        <Image 
          src={imageUrl} 
          alt={name}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 16vw"
          className="object-cover object-center"
        />
        
        {/* Discount Tag */}
        {discountBadge && (
          <div className="absolute top-0 right-0 bg-yellow-400/90 text-orange-600 text-[10px] md:text-xs font-bold px-1 py-1 w-10 text-center flex flex-col items-center">
            <span>{discountBadge}</span>
            <span className="text-[9px] uppercase font-bold text-white bg-orange-500 w-full mt-0.5 px-0.5 rounded-sm">ลด</span>
          </div>
        )}
        
        {/* Mall or Ad Badge */}
        {isAd && (
          <div className="absolute top-0 left-0 bg-brand-blue-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-br-sm shadow-sm">
            Ad
          </div>
        )}
      </Link>

      {/* Content Container */}
      <div className="p-2 md:p-3 flex flex-col flex-1 gap-1 md:gap-2">
        <Link href={`/products/${id}`} className="block">
          <h3 className="text-xs md:text-sm text-slate-800 line-clamp-2 leading-tight min-h-[32px] md:min-h-[40px] group-hover:text-brand-blue-600">
            {name}
          </h3>
        </Link>
        
        <div className="mt-auto flex flex-col pt-1">
          {originalPrice && (
            <span className="text-[10px] md:text-xs text-slate-400 line-through">฿{originalPrice.toLocaleString()}</span>
          )}
          <div className="flex items-center justify-between">
            <span className="text-sm md:text-base font-medium text-orange-500">
              ฿{price.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-500">
              {t('sold')} {soldCount >= 1000 ? `${(soldCount/1000).toFixed(1)}k` : soldCount} {t('pieces')}
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}
