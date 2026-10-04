'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Ticket,
  LayoutGrid,
  Shirt,
  Tag,
  Compass,
  TrendingUp,
  Flame,
  BadgePercent,
  Layers,
  ChevronRight,
  Crown,
  Briefcase,
  Scissors,
  Anchor,
  Glasses
} from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface QuickMenuBarProps {
  categories: Category[];
}

export default function HomeQuickMenuBar({ categories }: QuickMenuBarProps) {
  // Curated, stylish icon matching with thoughtful Lucide choices
  const getCategoryDetails = (name: string, slug: string) => {
    const lower = (name + ' ' + slug).toLowerCase();


    // Sweaters & Hoodies
    if (lower.includes('สเวตเตอร์') || lower.includes('sweater') || lower.includes('hood') || lower.includes('ฮู้ด')) {
      return { imagePath: '/images/categories/hood.png', subtext: 'Sweaters', accentBg: 'group-hover:bg-brand-blue-50 group-hover:text-brand-blue-600', borderHover: 'hover:border-brand-blue-300' };
    }

    // Outerwear
    if (lower.includes('แจ็คเก็ต') || lower.includes('กันหนาว') || lower.includes('jacket') || lower.includes('หนัง')) {
      return { imagePath: '/images/categories/jacket.png', subtext: 'Outerwear', accentBg: 'group-hover:bg-brand-blue-50 group-hover:text-brand-blue-600', borderHover: 'hover:border-brand-blue-300' };
    }

    // Denim / Jeans
    if (lower.includes('ยีนส์') || lower.includes('jeans') || lower.includes('denim')) {
      return { imagePath: '/images/categories/jeans.png', subtext: 'Denim', accentBg: 'group-hover:bg-brand-blue-50 group-hover:text-brand-blue-600', borderHover: 'hover:border-brand-blue-300' };
    }

    // T-Shirts (Must be before Shirts)
    if (lower.includes('เสื้อยืด') || lower.includes('t-shirt') || lower.includes('tee')) {
      return { imagePath: '/images/categories/t-shirts.png', subtext: 'T-Shirts', accentBg: 'group-hover:bg-brand-blue-50 group-hover:text-brand-blue-600', borderHover: 'hover:border-brand-blue-300' };
    }

    // Polo (Must be before Shirts)
    if (lower.includes('โปโล') || lower.includes('polo')) {
      return { imagePath: '/images/categories/polo.png', subtext: 'Polo', accentBg: 'group-hover:bg-brand-blue-50 group-hover:text-brand-blue-600', borderHover: 'hover:border-brand-blue-300' };
    }

    // Shirts
    if (lower.includes('เชิ้ต') || lower.includes('shirt') || lower.includes('ฮาวาย')) {
      return { imagePath: '/images/categories/shirt.png', subtext: 'Shirts', accentBg: 'group-hover:bg-brand-blue-50 group-hover:text-brand-blue-600', borderHover: 'hover:border-brand-blue-300' };
    }

    // Bottoms
    if (lower.includes('กางเกง') || lower.includes('pant') || lower.includes('ขาสั้น') || lower.includes('shorts') || lower.includes('cargo')) {
      return { imagePath: '/images/categories/pants.png', subtext: 'Bottoms', accentBg: 'group-hover:bg-brand-blue-50 group-hover:text-brand-blue-600', borderHover: 'hover:border-brand-blue-300' };
    }



    return {
      imagePath: '/images/categories/t-shirts.png',
      subtext: 'Collection',
      accentBg: 'group-hover:bg-amber-100 group-hover:text-amber-900',
      borderHover: 'hover:border-amber-300'
    };
  };

  const handleCategoryClick = (slug: string, e: React.MouseEvent) => {
    const el = document.getElementById(`category-${slug}`);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="w-full mt-4 sm:mt-6">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-xs p-3.5 sm:p-5">
        <div className="flex flex-wrap 2xl:flex-nowrap items-start 2xl:items-center gap-y-4 gap-x-2 sm:gap-4 pt-2 pb-2 sm:pb-1 justify-center">
          {/* Action Cards Wrapper */}
          <div className="flex items-center justify-center gap-2 sm:gap-4 shrink-0">

          {/* Prominent High-End Voucher Card (Handcrafted look with framer-motion) */}
          <Link href="/coupons" className="shrink-0 select-none">
            <motion.div
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className="relative flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-2xl bg-gradient-to-b from-amber-500/10 via-orange-500/5 to-transparent border border-amber-300/80 hover:border-amber-400 group cursor-pointer min-w-[84px] sm:min-w-[100px] shadow-2xs hover:shadow-sm"
            >
              {/* Floating notification pill */}
              <div className="absolute -top-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-xs tracking-wider uppercase flex items-center gap-1">
                <BadgePercent className="w-2.5 h-2.5" />
                <span>โค้ดลด</span>
              </div>

              <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-xs group-hover:shadow-md transition-shadow">
                <Ticket className="w-6 h-6 -rotate-6 transition-transform group-hover:rotate-0" strokeWidth={2} />
              </div>

              <div className="mt-2 text-center">
                <span className="block text-xs sm:text-sm font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                  เก็บคูปอง
                </span>
                <span className="block text-[10px] text-amber-700 font-semibold tracking-tight">
                  ส่งฟรี & ลดเพิ่ม
                </span>
              </div>
            </motion.div>
          </Link>

          {/* New Arrivals Action Card */}
          <Link href="/new-arrivals" className="shrink-0 select-none">
            <motion.div
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className="relative flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-2xl bg-gradient-to-b from-sky-500/10 via-blue-500/5 to-transparent border border-sky-300/80 hover:border-sky-400 group cursor-pointer min-w-[84px] sm:min-w-[100px] shadow-2xs hover:shadow-sm"
            >
              {/* Floating notification pill */}
              <div className="absolute -top-2 bg-gradient-to-r from-sky-600 to-blue-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-xs tracking-wider uppercase flex items-center gap-1">
                <Flame className="w-2.5 h-2.5" />
                <span>มาใหม่</span>
              </div>

              <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-xs group-hover:shadow-md transition-shadow">
                <TrendingUp className="w-6 h-6 -rotate-6 transition-transform group-hover:rotate-0" strokeWidth={2} />
              </div>

              <div className="mt-2 text-center">
                <span className="block text-xs sm:text-sm font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
                  สินค้าใหม่
                </span>
                <span className="block text-[10px] text-sky-700 font-semibold tracking-tight">
                  อัปเดตล่าสุด
                </span>
              </div>
            </motion.div>
          </Link>

          {/* Special Sale Action Card */}
          <Link href="/sale" className="shrink-0 select-none">
            <motion.div
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className="relative flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-2xl bg-gradient-to-b from-rose-500/10 via-red-500/5 to-transparent border border-rose-300/80 hover:border-rose-400 group cursor-pointer min-w-[84px] sm:min-w-[100px] shadow-2xs hover:shadow-sm"
            >
              {/* Floating notification pill */}
              <div className="absolute -top-2 bg-gradient-to-r from-rose-600 to-red-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-xs tracking-wider uppercase flex items-center gap-1">
                <Tag className="w-2.5 h-2.5" />
                <span>SALE</span>
              </div>

              <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-xl bg-gradient-to-tr from-rose-500 to-red-600 text-white flex items-center justify-center shadow-xs group-hover:shadow-md transition-shadow">
                <BadgePercent className="w-6 h-6 -rotate-6 transition-transform group-hover:rotate-0" strokeWidth={2} />
              </div>

              <div className="mt-2 text-center">
                <span className="block text-xs sm:text-sm font-bold text-slate-900 group-hover:text-rose-700 transition-colors">
                  ลดพิเศษ
                </span>
                <span className="block text-[10px] text-rose-700 font-semibold tracking-tight">
                  ดีลคุ้มสุดๆ
                </span>
              </div>
            </motion.div>
          </Link>

          </div> {/* End Action Cards Wrapper */}

          {/* Responsive Divider */}
          {/* Mobile & Tablet Divider (Horizontal line with text, forcing new line) */}
          <div className="w-full h-px bg-slate-200/80 shrink-0 2xl:hidden my-3 relative flex items-center justify-center">
             <span className="bg-white px-3 text-[10px] text-slate-400 font-semibold tracking-wider uppercase">หมวดหมู่สินค้า</span>
          </div>

          {/* Desktop Divider (Vertical line) */}
          <div className="h-12 w-px bg-slate-200/80 shrink-0 hidden 2xl:block self-center mx-2" />

          {/* Categories Container (5 Columns Grid below 2xl, Flex nowrap on 2xl+) */}
          <div className="grid grid-cols-5 2xl:flex 2xl:flex-nowrap gap-2 sm:gap-4 w-full 2xl:w-auto justify-items-center">

          {/* Categories with Framer Motion Micro-interactions */}
          {categories.map((cat, idx) => {
            const { imagePath, subtext, accentBg } = getCategoryDetails(cat.name, cat.slug);
            const cleanName = cat.name.replace(/\s*\(.*?\)\s*/g, '');

            return (
              <Link
                key={cat.id}
                href={`/search?category=${cat.slug}`}
                onClick={(e) => handleCategoryClick(cat.slug, e)}
                className="shrink-0 select-none"
              >
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.3 }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex flex-col items-center justify-start p-1 sm:p-2 rounded-xl group cursor-pointer w-full max-w-[90px] h-full"
                >
                  <div
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-[18px] bg-white border border-slate-200 text-slate-700 flex items-center justify-center transition-all duration-300 shadow-xs group-hover:shadow-md ${accentBg}`}
                  >
                    <Image
                      src={imagePath}
                      alt={cleanName}
                      width={36}
                      height={36}
                      className="w-8 h-8 sm:w-10 sm:h-10 object-contain transition-transform duration-300 group-hover:scale-110 drop-shadow-xs"
                      unoptimized
                    />
                  </div>

                  <span className="mt-2 text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-brand-blue-600 transition-colors truncate max-w-[85px]">
                    {cleanName}
                  </span>
                  <span className="text-[10px] text-slate-400 group-hover:text-slate-600 font-medium">
                    {subtext}
                  </span>
                </motion.div>
              </Link>
            );
          })}

          {/* Browse All Products */}
          <Link href="/search" className="shrink-0 select-none">
            <motion.div
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.95 }}
              className="flex flex-col items-center justify-start p-1 sm:p-2 rounded-xl group cursor-pointer w-full max-w-[90px] h-full"
            >
              <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-xl bg-slate-900 text-white flex items-center justify-center transition-all duration-200 shadow-xs group-hover:bg-brand-blue-600 group-hover:shadow-md">
                <LayoutGrid className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:scale-110" strokeWidth={1.8} />
              </div>

              <span className="mt-2 text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-brand-blue-600 transition-colors">
                ทั้งหมด
              </span>
              <span className="text-[10px] text-slate-400 group-hover:text-slate-600 font-medium">
                Catalog
              </span>
            </motion.div>
          </Link>
          </div> {/* End Categories Container */}

        </div>
      </div>
    </div>
  );
}
