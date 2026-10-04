import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminRevenueLoading() {
  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="rounded-2xl border border-sky-100 bg-gradient-to-r from-emerald-50/80 via-white to-sky-50 p-4 shadow-sm sm:p-6">
        <Skeleton className="h-3 w-24 bg-emerald-200/60" />
        <Skeleton className="mt-2 h-7 w-44 bg-emerald-200/60" />
        <Skeleton className="mt-2 h-3.5 w-72 bg-emerald-100" />
      </div>

      {/* Grand Total Hero */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <Skeleton className="h-12 w-12 rounded-xl bg-white/20" />
          <div>
            <Skeleton className="h-3.5 w-36 bg-white/20" />
            <Skeleton className="mt-1 h-3 w-44 bg-white/10" />
          </div>
        </div>
        <Skeleton className="mt-4 h-12 w-64 bg-white/20 rounded-lg" />
        <div className="mt-4 flex gap-4">
          <Skeleton className="h-4 w-24 bg-white/15" />
          <Skeleton className="h-4 w-28 bg-white/15" />
          <Skeleton className="h-4 w-36 bg-white/15" />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
            <Skeleton className="h-10 w-10 rounded-xl bg-sky-100" />
            <Skeleton className="mt-3 h-3 w-20 bg-sky-100" />
            <Skeleton className="mt-2 h-7 w-28 bg-sky-200/60" />
            <Skeleton className="mt-1.5 h-2.5 w-24 bg-sky-50" />
          </div>
        ))}
      </div>

      {/* Monthly Table */}
      <div className="rounded-2xl border border-sky-100 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-sky-100 p-4 sm:p-5">
          <Skeleton className="h-5 w-40 bg-sky-100" />
          <Skeleton className="mt-1.5 h-3 w-56 bg-sky-50" />
        </div>
        <div className="p-1">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4 px-5 py-3.5 border-t border-slate-100">
              <Skeleton className="h-4 w-28 bg-sky-100" />
              <Skeleton className="h-4 w-20 bg-sky-50 flex-1 text-right" />
              <Skeleton className="h-4 w-16 bg-sky-50 flex-1 text-right" />
              <Skeleton className="h-4 w-24 bg-emerald-100 flex-1 text-right" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
