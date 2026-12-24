import { ProductCardSkeleton } from "@/components/shared/SkeletonCards";

export default function ProductDetailLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      {/* Back link */}
      <div className="mb-5 h-4 w-36 rounded bg-secondary sm:mb-6" />

      {/* Main 2-Column Product Detail Split */}
      <div className="grid gap-7 lg:grid-cols-12 lg:gap-10">
        {/* Left Gallery */}
        <div className="space-y-3 sm:space-y-4 lg:col-span-6">
          <div className="aspect-square w-full rounded-2xl border border-border bg-secondary sm:aspect-[4/4.3] sm:rounded-3xl" />
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square rounded-xl border border-border bg-secondary"
              />
            ))}
          </div>
        </div>

        {/* Right Info Panel */}
        <div className="flex flex-col space-y-5 lg:col-span-6">
          <div className="flex items-center gap-2">
            <div className="h-5 w-24 rounded-full bg-secondary" />
            <div className="h-5 w-28 rounded-full bg-secondary" />
          </div>

          <div className="space-y-2.5">
            <div className="h-8 w-11/12 rounded-lg bg-secondary sm:h-9" />
            <div className="h-8 w-2/3 rounded-lg bg-secondary sm:h-9" />
          </div>

          <div className="flex items-center gap-3">
            <div className="h-4 w-28 rounded bg-secondary" />
            <div className="h-4 w-20 rounded bg-secondary" />
          </div>

          <div className="flex items-baseline gap-3 pt-1">
            <div className="h-9 w-32 rounded-lg bg-secondary" />
            <div className="h-5 w-20 rounded bg-secondary" />
          </div>

          <div className="space-y-2 border-y border-border py-5">
            <div className="h-3.5 w-full rounded bg-secondary" />
            <div className="h-3.5 w-5/6 rounded bg-secondary" />
            <div className="h-3.5 w-2/3 rounded bg-secondary" />
          </div>

          {/* Quantity + Action Buttons */}
          <div className="space-y-3 pt-1">
            <div className="h-10 w-36 rounded-xl bg-secondary" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-12 rounded-xl bg-secondary" />
              <div className="h-12 rounded-xl bg-secondary" />
            </div>
          </div>

          {/* Shop & Shipping Highlights */}
          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
            <div className="h-16 rounded-2xl border border-border bg-secondary/70" />
            <div className="h-16 rounded-2xl border border-border bg-secondary/70" />
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      <div className="mt-14 border-t border-border pt-10">
        <div className="mb-6 h-7 w-48 rounded-lg bg-secondary" />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
