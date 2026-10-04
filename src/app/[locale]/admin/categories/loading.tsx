import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminCategoriesLoading() {
  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Skeleton className="h-7 w-32 bg-sky-200/60" />
          <Skeleton className="mt-2 h-3.5 w-48 bg-sky-100" />
        </div>
        <Skeleton className="h-10 w-36 rounded-xl bg-sky-100" />
      </div>

      {/* Categories grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <Skeleton className="h-14 w-14 rounded-xl bg-sky-50 shrink-0" />
              <div className="flex-1">
                <Skeleton className="h-5 w-32 bg-sky-100" />
                <Skeleton className="mt-1.5 h-3 w-20 bg-sky-50" />
              </div>
              <Skeleton className="h-8 w-8 rounded-lg bg-sky-50" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
