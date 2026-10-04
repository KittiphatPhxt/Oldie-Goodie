import { Skeleton } from '@/components/ui/Skeleton';

export default function ProfileLoading() {
  return (
    <div className="animate-in fade-in duration-300">
      <div className="space-y-6">
        {/* Profile Card */}
        <div className="rounded-2xl border border-stone-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <Skeleton className="h-16 w-16 rounded-full shrink-0" />
            <div>
              <Skeleton className="h-5 w-36 mb-2" />
              <Skeleton className="h-3.5 w-48" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Skeleton className="h-3 w-16 mb-1.5" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
            <div>
              <Skeleton className="h-3 w-20 mb-1.5" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
            <div>
              <Skeleton className="h-3 w-24 mb-1.5" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
            <div>
              <Skeleton className="h-3 w-20 mb-1.5" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          </div>
        </div>

        <Skeleton className="h-11 w-28 rounded-full" />
      </div>
    </div>
  );
}
