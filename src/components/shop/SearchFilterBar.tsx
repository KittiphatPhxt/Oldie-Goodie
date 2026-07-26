'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X, Filter, ArrowUpDown } from 'lucide-react';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

interface SearchFilterBarProps {
  categories: CategoryItem[];
  totalAllProducts: number;
  currentQuery: string;
  currentCategory: string;
  currentSort: string;
  filteredCount: number;
}

export default function SearchFilterBar({
  categories,
  totalAllProducts,
  currentQuery,
  currentCategory,
  currentSort,
  filteredCount,
}: SearchFilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchInput, setSearchInput] = useState(currentQuery);

  const activeCategoryObj = categories.find((c) => c.slug === currentCategory);

  const updateParams = (newParams: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([key, val]) => {
      if (val === null || val === '') {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    });
    router.push(`/search?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ q: searchInput.trim() || null });
  };

  const handleClearSearch = () => {
    setSearchInput('');
    updateParams({ q: null });
  };

  const handleSelectCategory = (slug: string) => {
    updateParams({ category: slug === currentCategory ? null : slug });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateParams({ sort: e.target.value === 'latest' ? null : e.target.value });
  };

  return (
    <div className="space-y-4 mb-6">
      {/* 1. Professional Search Header Card */}
      <div className="bg-white p-5 md:p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">
              รายการสินค้าทั้งหมด
            </h1>
            <p className="text-xs md:text-sm text-slate-500 mt-1">
              เลือกชมสินค้าหรือค้นหารายการที่ต้องการตามหมวดหมู่และราคา
            </p>
          </div>

          {/* Clean Standard Search Box */}
          <form onSubmit={handleSearchSubmit} className="w-full md:w-96 shrink-0">
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="ค้นหาชื่อสินค้า แบรนด์ หรือรุ่น..."
                className="w-full pl-10 pr-20 py-2.5 text-sm text-slate-800 placeholder-slate-400 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition-all"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute right-14 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200/60 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-medium text-xs rounded-md transition-colors cursor-pointer"
              >
                ค้นหา
              </button>
            </div>
          </form>
        </div>

        {/* 2. Minimalist Category Tabs */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => updateParams({ category: null })}
            className={`shrink-0 px-3.5 py-2 rounded-lg text-xs md:text-sm transition-colors cursor-pointer font-medium ${
              !currentCategory
                ? 'bg-slate-900 text-white font-semibold shadow-sm'
                : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            ทั้งหมด
          </button>

          {categories.map((cat) => {
            const isActive = currentCategory === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => handleSelectCategory(cat.slug)}
                className={`shrink-0 px-3.5 py-2 rounded-lg text-xs md:text-sm transition-colors cursor-pointer font-medium ${
                  isActive
                    ? 'bg-slate-900 text-white font-semibold shadow-sm'
                    : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Standard Sorting & Result Status Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 text-xs md:text-sm text-slate-600">
        <div>
          <span>แสดงผล: </span>
          <span className="font-semibold text-slate-800">
            {activeCategoryObj ? activeCategoryObj.name : currentQuery ? `ผลการค้นหา "${currentQuery}"` : 'รายการสินค้าทั้งหมด'}
          </span>
          <span className="text-slate-500 ml-1.5">(จำนวน {filteredCount} รายการ)</span>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-500">เรียงลำดับ:</span>
          <select
            value={currentSort || 'latest'}
            onChange={handleSortChange}
            className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 font-medium text-slate-800 outline-none focus:border-slate-800 transition-colors cursor-pointer text-xs md:text-sm"
          >
            <option value="latest">รายการล่าสุด</option>
            <option value="sold_desc">สินค้าขายดี</option>
            <option value="price_asc">ราคา: ต่ำไปสูง</option>
            <option value="price_desc">ราคา: สูงไปต่ำ</option>
          </select>
        </div>
      </div>
    </div>
  );
}
