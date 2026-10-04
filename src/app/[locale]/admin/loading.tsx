import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminDashboardLoading() {
  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      {/* Header banner skeleton */}
      <div className="rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-100/80 via-white to-cyan-50 p-4 sm:p-6">
        <Skeleton className="h-3 w-24 bg-sky-200/60" />
        <Skeleton className="mt-2 h-7 w-48 bg-sky-200/60" />
        <Skeleton className="mt-2 h-3.5 w-72 bg-sky-200/40" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col gap-3 rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
            <Skeleton className="h-10 w-10 rounded-xl bg-sky-100" />
            <div className="flex-1">
              <Skeleton className="h-3 w-20 bg-sky-100" />
              <Skeleton className="mt-2 h-7 w-16 bg-sky-200/60" />
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Top Products */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between mb-6">
              <Skeleton className="h-5 w-32 bg-sky-100" />
              <Skeleton className="h-5 w-40 bg-sky-100 rounded-full" />
            </div>
            <Skeleton className="h-56 w-full rounded-xl bg-sky-50" />
          </div>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-white shadow-sm">
          <div className="border-b border-sky-100 p-4 sm:p-5">
            <Skeleton className="h-5 w-20 bg-sky-100" />
          </div>
          <div className="space-y-4 p-4 sm:p-5">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-14 w-14 rounded-md bg-sky-100 shrink-0" />
                <div className="flex-1">
                  <Skeleton className="h-3.5 w-full bg-sky-100" />
                  <Skeleton className="mt-1.5 h-3 w-20 bg-sky-50" />
                </div>
                <Skeleton className="h-5 w-16 bg-sky-100" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent orders table */}
      <div className="rounded-2xl border border-sky-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-sky-100 p-4 sm:p-5">
          <Skeleton className="h-5 w-28 bg-sky-100" />
          <Skeleton className="h-4 w-14 bg-sky-100" />
        </div>
        <div className="p-4 sm:p-5 space-y-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-3.5 w-24 bg-sky-50 font-mono" />
              <Skeleton className="h-3.5 w-28 bg-sky-50 flex-1" />
              <Skeleton className="h-6 w-20 rounded-full bg-sky-100" />
              <Skeleton className="h-4 w-16 bg-sky-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
