import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminRefundsLoading() {
  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Skeleton className="h-7 w-40 bg-sky-200/60" />
          <Skeleton className="mt-2 h-3.5 w-52 bg-sky-100" />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-9 w-24 rounded-full bg-sky-100 shrink-0" />
        ))}
      </div>

      {/* Refund Cards */}
      <div className="space-y-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full bg-sky-50" />
                <div>
                  <Skeleton className="h-4 w-28 bg-sky-100" />
                  <Skeleton className="mt-1 h-3 w-36 bg-sky-50" />
                </div>
              </div>
              <Skeleton className="h-6 w-20 rounded-full bg-sky-100" />
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="h-14 w-14 rounded-md bg-sky-50 shrink-0" />
              <div className="flex-1">
                <Skeleton className="h-3.5 w-full bg-sky-50" />
                <Skeleton className="mt-1.5 h-3 w-40 bg-sky-50" />
              </div>
              <Skeleton className="h-5 w-20 bg-sky-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
