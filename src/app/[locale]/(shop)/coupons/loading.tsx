import { Skeleton } from '@/components/ui/Skeleton';

export default function CouponsLoading() {
  return (
    <div className="min-h-screen bg-slate-50 pb-20 animate-in fade-in duration-300">
      {/* Hero Header Skeleton */}
      <div className="bg-slate-900 py-10 md:py-14 px-4 sm:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <Skeleton className="h-6 w-48 bg-slate-800 rounded-full" />
              <Skeleton className="h-10 w-72 bg-slate-800 rounded-xl" />
              <Skeleton className="h-4 w-96 max-w-full bg-slate-800 rounded-lg" />
            </div>
            <Skeleton className="h-24 w-52 bg-slate-800 rounded-2xl" />
          </div>
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 -mt-5">
        {/* Filter Tabs Skeleton */}
        <div className="bg-white rounded-2xl p-2 shadow-xs border border-slate-200 flex gap-2 mb-6">
          <Skeleton className="h-10 w-24 rounded-xl" />
          <Skeleton className="h-10 w-28 rounded-xl" />
          <Skeleton className="h-10 w-32 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>

        {/* Coupons Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 h-36 flex overflow-hidden shadow-xs">
              <Skeleton className="w-28 sm:w-32 h-full rounded-none" />
              <div className="flex-1 p-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-5 w-24 rounded-md" />
                    <Skeleton className="h-4 w-16 rounded-full" />
                  </div>
                  <Skeleton className="h-4 w-44 rounded-md" />
                  <Skeleton className="h-3 w-32 rounded-md" />
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                  <Skeleton className="h-3 w-28 rounded-md" />
                  <Skeleton className="h-8 w-20 rounded-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
