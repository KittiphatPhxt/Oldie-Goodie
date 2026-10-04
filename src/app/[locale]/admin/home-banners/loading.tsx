import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminHomeBannersLoading() {
  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Skeleton className="h-7 w-36 bg-sky-200/60" />
          <Skeleton className="mt-2 h-3.5 w-52 bg-sky-100" />
        </div>
        <Skeleton className="h-10 w-32 rounded-xl bg-sky-100" />
      </div>

      {/* Banner Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-2xl border border-sky-100 bg-white shadow-sm overflow-hidden">
            <Skeleton className="w-full aspect-[16/7] bg-sky-50" />
            <div className="p-4">
              <Skeleton className="h-4 w-36 bg-sky-100" />
              <Skeleton className="mt-2 h-3 w-full bg-sky-50" />
              <div className="mt-3 flex items-center justify-between">
                <Skeleton className="h-6 w-16 rounded-full bg-sky-100" />
                <Skeleton className="h-8 w-8 rounded-lg bg-sky-50" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
