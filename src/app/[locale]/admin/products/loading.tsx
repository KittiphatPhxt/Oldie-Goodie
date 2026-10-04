import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminProductsLoading() {
  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Skeleton className="h-7 w-24 bg-sky-200/60" />
          <Skeleton className="mt-2 h-3.5 w-48 bg-sky-100" />
        </div>
        <Skeleton className="h-10 w-32 rounded-xl bg-sky-100" />
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Skeleton className="h-10 flex-1 rounded-xl bg-sky-50" />
        <Skeleton className="h-10 w-28 rounded-xl bg-sky-50" />
        <Skeleton className="h-10 w-28 rounded-xl bg-sky-50" />
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-sky-100 bg-white shadow-sm overflow-hidden">
        <div className="bg-slate-50 px-5 py-3 flex gap-6">
          {['w-10', 'w-56', 'w-20', 'w-16', 'w-20', 'w-16'].map((w, i) => (
            <Skeleton key={i} className={`h-3.5 ${w} bg-sky-100`} />
          ))}
        </div>
        <div className="divide-y divide-slate-100">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-4">
              <Skeleton className="h-12 w-12 rounded-lg bg-sky-50 shrink-0" />
              <div className="flex-1 min-w-0">
                <Skeleton className="h-4 w-48 bg-sky-100" />
                <Skeleton className="mt-1.5 h-3 w-24 bg-sky-50" />
              </div>
              <Skeleton className="h-4 w-16 bg-sky-50" />
              <Skeleton className="h-4 w-12 bg-sky-50" />
              <Skeleton className="h-6 w-16 rounded-full bg-sky-100" />
              <Skeleton className="h-8 w-8 rounded-lg bg-sky-50" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
