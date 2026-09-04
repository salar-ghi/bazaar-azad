import { Skeleton } from '@/components/ui/skeleton';

/**
 * Full-page skeleton shown while the product detail endpoint
 * (`products/{id}/detail`) is still resolving, so the user never stares
 * at a blank/stale screen during the multi-second fetch.
 */
const ProductDetailsSkeleton = () => {
  return (
    <div className="container mx-auto px-3 sm:px-4 max-w-7xl animate-pulse" dir="rtl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 py-4">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-4 w-4 rounded-full" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-4 rounded-full" />
        <Skeleton className="h-4 w-40" />
      </div>

      {/* Hero card */}
      <div className="relative mb-8">
        <div className="bg-white/90 rounded-[28px] shadow-[0_20px_60px_-24px_rgba(15,23,42,0.28)] ring-1 ring-black/5 border border-gray-200/80 overflow-hidden">
          <Skeleton className="h-1 w-full rounded-none" />
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Gallery */}
            <div className="lg:col-span-5 p-4 md:p-5 space-y-4">
              <Skeleton className="aspect-square w-full rounded-2xl" />
              <div className="flex gap-2 justify-center">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-16 rounded-xl" />
                ))}
              </div>
            </div>

            {/* Info */}
            <div className="lg:col-span-4 p-5 md:p-6 space-y-4">
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-10 w-44 rounded-xl" />
              <div className="rounded-2xl border border-gray-200 p-3.5 space-y-2.5">
                <Skeleton className="h-4 w-32" />
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Skeleton className="h-1.5 w-1.5 rounded-full" />
                    <Skeleton className="h-3.5 w-20" />
                    <Skeleton className="h-3.5 w-28" />
                  </div>
                ))}
              </div>
              <Skeleton className="h-11 w-full rounded-xl" />
              <div className="space-y-2 pt-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-11/12" />
                <Skeleton className="h-3.5 w-2/3" />
              </div>
            </div>

            {/* Purchase box */}
            <div className="lg:col-span-3 p-4 md:p-5 space-y-4">
              <div className="rounded-2xl border border-gray-200 bg-white p-4 space-y-3">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-7 w-36" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-11 w-full rounded-xl" />
                <Skeleton className="h-10 w-full rounded-xl" />
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-2/3" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trust badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm space-y-2">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-3xl shadow-xl ring-1 ring-black/5 border border-gray-200 overflow-hidden mb-8">
        <div className="flex gap-2 border-b border-gray-100 bg-gray-50/50 p-2">
          <Skeleton className="h-9 w-28 rounded-xl" />
          <Skeleton className="h-9 w-28 rounded-xl" />
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>
        <div className="p-4 md:p-8 space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsSkeleton;
