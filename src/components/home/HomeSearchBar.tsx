'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function HomeSearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const t = useTranslations('Navbar');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    } else {
      router.push('/search');
    }
  };

  return (
    <div className="w-full bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm mt-6">
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full flex items-center">
          <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search_placeholder')}
            className="w-full pl-10 pr-4 py-2.5 text-sm md:text-base text-slate-800 placeholder-slate-400 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition-all"
          />
        </div>
        <button
          type="submit"
          className="w-full sm:w-auto px-8 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm rounded-lg transition-colors shadow-sm cursor-pointer shrink-0"
        >
          ค้นหา
        </button>
      </form>
    </div>
  );
}
