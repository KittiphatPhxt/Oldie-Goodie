import { Skeleton } from '@/components/ui/Skeleton';

export default function AddressesLoading() {
  return (
    <div className="animate-in fade-in duration-300 space-y-4">
      <div className="flex items-center justify-between mb-2">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-9 w-32 rounded-full" />
      </div>

      {/* Address Cards */}
      {[...Array(3)].map((_, i) => (
        <div key={i} className="rounded-2xl border border-stone-100 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between mb-3">
            <div>
              <Skeleton className="h-4 w-32 mb-1.5" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-6 w-14 rounded-full" />
          </div>
          <Skeleton className="h-3.5 w-full mb-1.5" />
          <Skeleton className="h-3.5 w-3/4 mb-1.5" />
          <Skeleton className="h-3.5 w-1/2" />
          <div className="mt-3 flex gap-2">
            <Skeleton className="h-8 w-14 rounded-lg" />
            <Skeleton className="h-8 w-14 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
