import { PackageSearch } from 'lucide-react';

export default function AdminProductDetailsPage() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-100/80 via-white to-cyan-50 p-4 shadow-sm sm:p-6">
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 sm:text-2xl"><PackageSearch className="h-6 w-6 text-sky-600" />รายละเอียดสินค้า</h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">ตรวจสอบและจัดการข้อมูลสินค้าแต่ละรายการ</p>
      </div>
      <div className="rounded-2xl border border-dashed border-sky-200 bg-white p-8 text-center shadow-sm sm:p-14">
        <PackageSearch className="mx-auto h-10 w-10 text-sky-300" />
        <h2 className="mt-3 font-bold text-slate-800">กรุณาจัดการสินค้าจากหน้ารายการสินค้า</h2>
        <p className="mt-1 text-sm text-slate-500">สามารถเพิ่ม แก้ไข หรือลบสินค้าได้จากหน้าจัดการสินค้า</p>
      </div>
    </div>
  );
}
