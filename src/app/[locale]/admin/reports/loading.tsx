import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminReportsLoading() {
  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      {/* Header banner */}
      <div className="rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-100/90 via-white to-cyan-50 p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <Skeleton className="h-3 w-32 bg-sky-200/60" />
            <Skeleton className="mt-2 h-7 w-40 bg-sky-200/60" />
            <Skeleton className="mt-2 h-3.5 w-80 bg-sky-200/40" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 rounded-xl bg-sky-200/60" />
            <Skeleton className="h-10 w-36 rounded-xl bg-sky-200/60" />
            <Skeleton className="h-10 w-24 rounded-xl bg-sky-200/60" />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
            <Skeleton className="h-10 w-10 rounded-xl bg-sky-100" />
            <Skeleton className="mt-3 h-3 w-24 bg-sky-100" />
            <Skeleton className="mt-2 h-7 w-28 bg-sky-200/60" />
          </div>
        ))}
      </div>

      {/* Secondary stats */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4">
            <Skeleton className="h-3 w-32 bg-sky-100" />
            <Skeleton className="mt-2 h-5 w-28 bg-sky-200/60" />
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-sky-100 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-sky-100 p-4 sm:p-5">
          <Skeleton className="h-5 w-32 bg-sky-100" />
          <Skeleton className="mt-1.5 h-3 w-44 bg-sky-50" />
        </div>
        <div className="p-1">
          <div className="bg-slate-50 px-5 py-3 flex gap-4">
            {[...Array(7)].map((_, i) => (
              <Skeleton key={i} className="h-3 w-16 bg-sky-100 flex-1" />
            ))}
          </div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4 px-5 py-3.5 border-t border-slate-100">
              {[...Array(7)].map((_, j) => (
                <Skeleton key={j} className="h-3.5 w-16 bg-sky-50 flex-1" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
