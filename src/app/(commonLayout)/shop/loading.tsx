import { ShopCardSkeleton } from "@/components/shared/SkeletonCards";

export default function ShopLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-10 space-y-2 border-b border-border pb-6">
        <div className="h-3 w-36 animate-pulse rounded bg-secondary" />
        <div className="h-9 w-72 animate-pulse rounded-lg bg-secondary" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-secondary" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <ShopCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
