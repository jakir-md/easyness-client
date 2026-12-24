import { ProductCardSkeleton } from "@/components/shared/SkeletonCards";

export default function ShopStorefrontLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      {/* Shop Hero Banner Skeleton */}
      <div className="mb-8 h-52 w-full rounded-2xl border border-border bg-secondary sm:h-64 md:h-72" />

      {/* Category & Filter Bar Skeleton */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <div className="h-9 w-24 rounded-full bg-secondary" />
          <div className="h-9 w-28 rounded-full bg-secondary" />
          <div className="hidden h-9 w-24 rounded-full bg-secondary sm:block" />
        </div>
        <div className="h-9 w-36 rounded-lg bg-secondary" />
      </div>

      {/* Products Grid Skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
