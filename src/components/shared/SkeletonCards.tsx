export function ProductCardSkeleton() {
  return (
    <div className="flex h-full animate-pulse flex-col overflow-hidden rounded-[3px] border border-border bg-card">
      <div className="aspect-[4/5] w-full bg-secondary" />
      <div className="flex flex-1 flex-col p-2 sm:p-2.5">
        <div className="h-3 w-full rounded-[2px] bg-secondary sm:h-3.5" />
        <div className="mt-1 h-3 w-2/3 rounded-[2px] bg-secondary sm:h-3.5" />
        <div className="mt-2 h-3.5 w-16 rounded-[2px] bg-secondary sm:h-4 sm:w-20" />
        <div className="mt-auto grid grid-cols-2 gap-1 pt-2 sm:gap-1.5 sm:pt-2.5">
          <div className="h-7 rounded-[2px] bg-secondary sm:h-8" />
          <div className="h-7 rounded-[2px] bg-secondary sm:h-8" />
        </div>
      </div>
    </div>
  );
}

export function ShopCardSkeleton() {
  return (
    <div className="flex h-full animate-pulse flex-col overflow-hidden rounded-[3px] border border-border bg-card">
      <div className="aspect-[4/3] w-full bg-secondary" />
      <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
        <div className="h-3 w-full rounded-[2px] bg-secondary sm:h-3.5" />
        <div className="mt-1.5 h-3 w-3/4 rounded-[2px] bg-secondary sm:h-3.5" />
        <div className="mt-auto flex items-center justify-between border-t border-border pt-2 sm:pt-2.5">
          <div className="h-2.5 w-16 rounded-[2px] bg-secondary sm:h-3 sm:w-20" />
          <div className="h-2.5 w-16 rounded-[2px] bg-secondary sm:h-3 sm:w-20" />
        </div>
      </div>
    </div>
  );
}
