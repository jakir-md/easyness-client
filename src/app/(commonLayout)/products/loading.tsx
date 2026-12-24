import { ProductCardSkeleton } from "@/components/shared/SkeletonCards";

export default function ProductsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-8 lg:px-8">
      {/* Search + Filter/Sort Bar Skeleton */}
      <div className="mb-5 flex flex-col gap-2.5 sm:mb-7 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="h-10 w-full animate-pulse rounded-lg bg-secondary sm:max-w-md sm:flex-1" />
        <div className="flex items-center gap-2.5">
          <div className="h-10 flex-1 animate-pulse rounded-lg bg-secondary sm:w-28 sm:flex-initial lg:hidden" />
          <div className="h-10 flex-1 animate-pulse rounded-lg bg-secondary sm:w-40 sm:flex-initial" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="hidden h-[460px] animate-pulse rounded-2xl bg-secondary lg:col-span-3 lg:block" />
        <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-7 md:grid-cols-3 lg:col-span-9 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
