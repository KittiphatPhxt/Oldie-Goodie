import { Skeleton } from '@/components/ui/Skeleton';

export default function CheckoutLoading() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-in fade-in duration-300">
      <Skeleton className="h-8 w-40 mb-8" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Shipping + Payment */}
        <div className="space-y-6">
          {/* Address */}
          <div className="rounded-2xl border border-stone-100 bg-white p-5 shadow-sm">
            <Skeleton className="h-5 w-28 mb-4" />
            <div className="space-y-3">
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-10 rounded-lg" />
                <Skeleton className="h-10 rounded-lg" />
              </div>
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          </div>

          {/* Payment */}
          <div className="rounded-2xl border border-stone-100 bg-white p-5 shadow-sm">
            <Skeleton className="h-5 w-32 mb-4" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="rounded-2xl border border-stone-100 bg-white p-5 shadow-sm h-fit">
          <Skeleton className="h-5 w-28 mb-4" />
          <div className="space-y-3 mb-4">
            {[0, 1].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-16 w-16 rounded-lg shrink-0" />
                <div className="flex-1">
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="mt-1.5 h-3 w-16" />
                </div>
                <Skeleton className="h-4 w-14" />
              </div>
            ))}
          </div>
          <div className="border-t border-stone-100 pt-3 space-y-2 mb-4">
            <div className="flex justify-between">
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-3.5 w-20" />
            </div>
            <div className="flex justify-between">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-3.5 w-16" />
            </div>
            <div className="flex justify-between pt-2 border-t border-stone-100">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-24" />
            </div>
          </div>
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
