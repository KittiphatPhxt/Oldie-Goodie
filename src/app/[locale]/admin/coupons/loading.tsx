import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminCouponsLoading() {
  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Skeleton className="h-7 w-28 bg-sky-200/60" />
          <Skeleton className="mt-2 h-3.5 w-48 bg-sky-100" />
        </div>
        <Skeleton className="h-10 w-36 rounded-xl bg-sky-100" />
      </div>

      {/* Coupons Table/Cards */}
      <div className="rounded-2xl border border-sky-100 bg-white shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-100">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-4">
              <Skeleton className="h-12 w-12 rounded-xl bg-sky-50 shrink-0" />
              <div className="flex-1">
                <Skeleton className="h-4 w-24 bg-sky-100 font-mono" />
                <Skeleton className="mt-1.5 h-3 w-48 bg-sky-50" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full bg-sky-100" />
              <Skeleton className="h-3.5 w-28 bg-sky-50" />
              <Skeleton className="h-8 w-8 rounded-lg bg-sky-50" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
