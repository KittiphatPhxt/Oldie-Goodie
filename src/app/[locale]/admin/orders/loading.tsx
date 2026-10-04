import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminOrdersLoading() {
  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Skeleton className="h-7 w-28 bg-sky-200/60" />
          <Skeleton className="mt-2 h-3.5 w-52 bg-sky-100" />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-9 w-24 rounded-full bg-sky-100 shrink-0" />
        ))}
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl border border-sky-100 bg-white shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-100">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="px-5 py-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-4 w-28 bg-sky-50 font-mono" />
                  <Skeleton className="h-6 w-24 rounded-full bg-sky-100" />
                </div>
                <Skeleton className="h-5 w-20 bg-sky-100" />
              </div>
              <div className="flex items-center gap-4">
                <Skeleton className="h-3.5 w-32 bg-sky-50" />
                <Skeleton className="h-3.5 w-36 bg-sky-50" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
