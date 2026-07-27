'use client';

import { Printer } from 'lucide-react';

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="print:hidden inline-flex items-center gap-2 px-6 py-3 bg-brand-blue-600 text-white font-bold rounded-xl hover:bg-brand-blue-700 transition-colors shadow-sm"
    >
      <Printer className="w-5 h-5" />
      พิมพ์ / ดาวน์โหลด PDF
    </button>
  );
}
