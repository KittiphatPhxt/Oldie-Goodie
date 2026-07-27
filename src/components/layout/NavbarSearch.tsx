'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function NavbarSearch() {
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
    <div className="flex-1 flex flex-col hidden md:flex max-w-2xl mx-4">
      <form onSubmit={handleSearch} className="flex w-full bg-white rounded-xl overflow-hidden shadow-sm p-1.5 focus-within:ring-2 focus-within:ring-white/50 transition-all">
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('search_placeholder')}
          className="flex-1 px-4 py-2 text-slate-800 text-sm outline-none bg-transparent placeholder-slate-400"
        />
        <button 
          type="submit"
          className="bg-brand-blue-600 text-white px-7 py-2 rounded-lg hover:bg-brand-blue-700 transition-colors shadow-sm flex items-center justify-center cursor-pointer shrink-0"
          aria-label="Search"
        >
          <Search className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
