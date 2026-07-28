'use client';

import { Download } from 'lucide-react';
import { useState } from 'react';

export default function PrintButton({ orderId }: { orderId: string }) {
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadPdf = async () => {
    const receipt = document.getElementById('receipt-document');
    if (!receipt || isDownloading) return;

    setIsDownloading(true);

    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas-pro'),
        import('jspdf'),
      ]);
      const canvas = await html2canvas(receipt, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const maxWidth = pageWidth - margin * 2;
      const maxHeight = pageHeight - margin * 2;
      const scale = Math.min(maxWidth / canvas.width, maxHeight / canvas.height);
      const imageWidth = canvas.width * scale;
      const imageHeight = canvas.height * scale;
      const imageData = canvas.toDataURL('image/png');

      pdf.addImage(
        imageData,
        'PNG',
        (pageWidth - imageWidth) / 2,
        (pageHeight - imageHeight) / 2,
        imageWidth,
        imageHeight,
      );

      pdf.save(`ใบเสร็จรับเงิน-${orderId.slice(0, 8).toUpperCase()}.pdf`);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={downloadPdf}
      disabled={isDownloading}
      className="print:hidden inline-flex items-center gap-2 px-6 py-3 bg-brand-blue-600 text-white font-bold rounded-xl hover:bg-brand-blue-700 transition-colors shadow-sm"
    >
      <Download className="w-5 h-5" />
      {isDownloading ? 'กำลังสร้างไฟล์ใบเสร็จ...' : 'ดาวน์โหลดใบเสร็จรับเงิน'}
    </button>
  );
}
