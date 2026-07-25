'use client';

import { useState } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { User, LogOut, Package, ShieldCheck } from 'lucide-react';

export default function UserDropdown({ user }: { user: any }) {
  const [isOpen, setIsOpen] = useState(false);

  const displayName = user.username || (user.email ? user.email.split('@')[0] : user.name) || 'Member';

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 hover:bg-brand-blue-600 px-3 py-1.5 rounded-md transition-colors"
      >
        {user.image ? (
          <img src={user.image} alt="Profile" className="w-6 h-6 rounded-full object-cover border border-white/50" />
        ) : (
          <div className="w-6 h-6 bg-brand-blue-400 rounded-full flex items-center justify-center font-bold text-xs text-white">
            {displayName.charAt(0).toUpperCase()}
          </div>
        )}
        <span className="text-sm font-medium hidden md:block max-w-[120px] truncate">
          {displayName}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-slate-100 py-1 text-slate-800 z-50">
          <Link 
            href="/profile" 
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 transition-colors font-medium"
          >
            <User className="w-4 h-4 text-slate-500" /> My Profile
          </Link>
          {['ADMIN', 'MANAGER', 'STAFF'].includes(user.role) && (
            <Link 
              href="/admin" 
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 transition-colors text-brand-blue-600 font-bold"
            >
              <ShieldCheck className="w-4 h-4 text-brand-blue-600" /> Admin Dashboard
            </Link>
          )}
          <div className="h-px bg-slate-100 my-1"></div>
          <button 
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 transition-colors w-full text-left text-red-600"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      )}
    </div>
  );
}
