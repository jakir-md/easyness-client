import { ProductCardSkeleton } from "@/components/shared/SkeletonCards";

export default function ProductsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-8 space-y-2 border-b border-border pb-6">
        <div className="h-3 w-36 animate-pulse rounded bg-secondary" />
        <div className="h-9 w-64 animate-pulse rounded-lg bg-secondary" />
        <div className="h-4 w-48 animate-pulse rounded bg-secondary" />
      </div>
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="hidden h-[460px] animate-pulse rounded-2xl bg-secondary lg:col-span-3 lg:block" />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:col-span-9 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
