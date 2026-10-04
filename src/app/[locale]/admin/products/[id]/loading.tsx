import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminProductEditLoading() {
  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      {/* Back button + title */}
      <div className="flex items-center gap-3">
        <Skeleton className="h-9 w-9 rounded-xl bg-sky-100" />
        <Skeleton className="h-7 w-40 bg-sky-200/60" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Main form area */}
        <div className="xl:col-span-2 space-y-5">
          <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm space-y-4">
            <Skeleton className="h-5 w-28 bg-sky-100" />
            <Skeleton className="h-10 w-full rounded-xl bg-sky-50" />
            <Skeleton className="h-24 w-full rounded-xl bg-sky-50" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-10 w-full rounded-xl bg-sky-50" />
              <Skeleton className="h-10 w-full rounded-xl bg-sky-50" />
            </div>
          </div>
          {/* Images */}
          <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
            <Skeleton className="h-5 w-20 bg-sky-100 mb-4" />
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="aspect-square rounded-xl bg-sky-50" />
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm space-y-4">
            <Skeleton className="h-5 w-24 bg-sky-100" />
            <Skeleton className="h-10 w-full rounded-xl bg-sky-50" />
            <Skeleton className="h-10 w-full rounded-xl bg-sky-50" />
          </div>
          <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm space-y-4">
            <Skeleton className="h-5 w-20 bg-sky-100" />
            <Skeleton className="h-10 w-full rounded-xl bg-sky-50" />
          </div>
        </div>
      </div>
    </div>
  );
}
