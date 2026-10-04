import { Skeleton } from '@/components/ui/Skeleton';

export default function PurchasesLoading() {
  return (
    <div className="animate-in fade-in duration-300 space-y-4">
      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto mb-4">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-9 w-24 rounded-full shrink-0" />
        ))}
      </div>

      {/* Order Cards */}
      {[...Array(3)].map((_, i) => (
        <div key={i} className="rounded-2xl border border-stone-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <Skeleton className="h-4 w-32 mb-1.5" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <div className="space-y-3">
            {[0, 1].map((j) => (
              <div key={j} className="flex gap-3">
                <Skeleton className="h-16 w-16 rounded-lg shrink-0" />
                <div className="flex-1">
                  <Skeleton className="h-3.5 w-48" />
                  <Skeleton className="mt-1.5 h-3 w-24" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-stone-100 flex justify-between items-center">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-5 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}
