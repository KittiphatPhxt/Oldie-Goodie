import { Skeleton } from '@/components/ui/Skeleton';

export default function OrderDetailLoading() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-in fade-in duration-300">
      {/* Back + Title */}
      <div className="flex items-center gap-3 mb-8">
        <Skeleton className="h-9 w-9 rounded-full" />
        <Skeleton className="h-7 w-48" />
      </div>

      {/* Order Status */}
      <div className="rounded-2xl border border-stone-100 bg-white p-5 shadow-sm mb-5">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <Skeleton className="h-2 w-full rounded-full mb-3" />
        <div className="flex justify-between">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-3 w-16" />
          ))}
        </div>
      </div>

      {/* Order Items */}
      <div className="rounded-2xl border border-stone-100 bg-white p-5 shadow-sm mb-5">
        <Skeleton className="h-5 w-24 mb-4" />
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="h-20 w-20 rounded-xl shrink-0" />
              <div className="flex-1">
                <Skeleton className="h-4 w-48 mb-2" />
                <Skeleton className="h-3 w-24 mb-1" />
                <Skeleton className="h-3 w-16" />
              </div>
              <Skeleton className="h-5 w-16" />
            </div>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="rounded-2xl border border-stone-100 bg-white p-5 shadow-sm">
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex justify-between">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3.5 w-20" />
            </div>
          ))}
          <div className="border-t border-stone-100 pt-3 flex justify-between">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-24" />
          </div>
        </div>
      </div>
    </div>
  );
}
