"use client";

import EmptyState from "@/components/shared/EmptyState";
import { ShopCardSkeleton } from "@/components/shared/SkeletonCards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { getPublicShops } from "@/services/shop/shop.services";
import { PaginationMeta, ShopSummary } from "@/types";
import { ArrowUpRight, Search, Store } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

interface ShopsDirectoryClientProps {
  initialShops: ShopSummary[];
  initialMeta: PaginationMeta;
}

export default function ShopsDirectoryClient({
  initialShops,
  initialMeta,
}: ShopsDirectoryClientProps) {
  const [shops, setShops] = useState<ShopSummary[]>(initialShops);
  const [page, setPage] = useState<number>(initialMeta.page);
  const [totalPages, setTotalPages] = useState<number>(initialMeta.totalPages);
  const [totalCount, setTotalCount] = useState<number>(initialMeta.total);
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [searching, setSearching] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const debouncedShopSearch = useDebounce(searchInput, 450);

  const pageSize = initialMeta.limit || 4;
  const hasMore = page < totalPages;

  useEffect(() => {
    const trimmed = debouncedShopSearch.trim();
    if (trimmed === activeSearch) return;

    let cancelled = false;
    setActiveSearch(trimmed);
    setSearching(true);

    getPublicShops(pageSize, 1, trimmed)
      .then((res) => {
        if (cancelled) return;
        setShops(res?.data || []);
        setPage(res?.meta?.page || 1);
        setTotalPages(res?.meta?.totalPages || 1);
        setTotalCount(res?.meta?.total ?? (res?.data?.length || 0));
      })
      .finally(() => {
        if (!cancelled) setSearching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedShopSearch, activeSearch, pageSize]);

  const loadNextPage = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const res = await getPublicShops(pageSize, nextPage, activeSearch);
      const nextShops: ShopSummary[] = res?.data || [];

      if (nextShops.length > 0) {
        setShops((prev) => {
          const seen = new Set(prev.map((s) => s.id));
          const merged = [...prev];
          for (const shop of nextShops) {
            if (!seen.has(shop.id)) {
              seen.add(shop.id);
              merged.push(shop);
            }
          }
          return merged;
        });
      }

      if (res?.meta) {
        setPage(res.meta.page);
        setTotalPages(res.meta.totalPages);
        setTotalCount(res.meta.total);
      } else {
        setPage(nextPage);
      }
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, page, pageSize, activeSearch]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadNextPage();
        }
      },
      { rootMargin: "240px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadNextPage]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    setActiveSearch(trimmed);
    setSearching(true);
    try {
      const res = await getPublicShops(pageSize, 1, trimmed);
      setShops(res?.data || []);
      setPage(res?.meta?.page || 1);
      setTotalPages(res?.meta?.totalPages || 1);
      setTotalCount(res?.meta?.total ?? (res?.data?.length || 0));
    } finally {
      setSearching(false);
    }
  };

  const handleClearSearch = async () => {
    setSearchInput("");
    setActiveSearch("");
    setSearching(true);
    try {
      const res = await getPublicShops(pageSize, 1, "");
      setShops(res?.data || []);
      setPage(res?.meta?.page || 1);
      setTotalPages(res?.meta?.totalPages || 1);
      setTotalCount(res?.meta?.total ?? (res?.data?.length || 0));
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:mb-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Registered Boutiques
          </p>
          <h1 className="font-editorial mt-1 text-2xl font-semibold text-foreground sm:text-3xl lg:text-4xl">
            Independent Clothing Shops
          </h1>
          <p className="mt-1 text-xs text-ink-secondary sm:text-sm">
            Showing {shops.length} of {totalCount} registered wearables shops
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          <form onSubmit={handleSearch} className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search shops..."
              className="w-full pl-10"
            />
          </form>

          <Link href="/open-shop" className="w-full sm:w-auto">
            <Button className="w-full rounded-full sm:w-auto">
              Open Your Shop
            </Button>
          </Link>
        </div>
      </div>

      {searching ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <ShopCardSkeleton key={idx} />
          ))}
        </div>
      ) : shops.length === 0 ? (
        <EmptyState
          icon={Store}
          title={activeSearch ? "No Shops Match Your Search" : "No Shops Registered Yet"}
          description={
            activeSearch
              ? "Try a different shop name or clear the search to see all registered boutiques."
              : "Be the first clothing label to launch a dedicated storefront on Easyness."
          }
          actionLabel={activeSearch ? "Show All Shops" : "Open Your Shop"}
          actionHref={activeSearch ? undefined : "/open-shop"}
          onAction={activeSearch ? handleClearSearch : undefined}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {shops.map((shop) => (
              <Link
                key={shop.id}
                href={`/shop/${shop.shopSlug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[3px] border border-border bg-card transition-all duration-200 hover:border-border-strong hover:shadow-sm"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-dark-surface">
                  <img
                    src={
                      shop.shopBannerUrl ||
                      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80"
                    }
                    alt={shop.shopName || shop.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/80 via-dark-surface/20 to-transparent" />
                  <div className="absolute right-2.5 bottom-2.5 left-2.5 flex items-end justify-between gap-1.5 sm:right-3 sm:bottom-3 sm:left-3">
                    <p className="font-editorial line-clamp-1 text-sm font-semibold text-dark-surface-foreground sm:text-base lg:text-lg">
                      {shop.shopName || shop.name}
                    </p>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] bg-dark-surface-foreground text-dark-surface transition group-hover:bg-primary group-hover:text-primary-foreground sm:h-7 sm:w-7">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
                  <p className="line-clamp-2 min-h-[2rem] text-[11px] leading-snug text-ink-secondary sm:min-h-[2.5rem] sm:text-xs">
                    {shop.shopBio ||
                      "Curated independent clothing studio on Easyness."}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-1 border-t border-border pt-2 text-[10px] text-muted-foreground sm:pt-2.5 sm:text-xs">
                    <span>{shop._count?.categories ?? 0} categories</span>
                    <span className="font-semibold text-primary">
                      {shop._count?.products ?? 0} products
                    </span>
                  </div>
                </div>
              </Link>
            ))}

            {loadingMore &&
              Array.from({ length: 4 }).map((_, idx) => (
                <ShopCardSkeleton key={`shop-skel-${idx}`} />
              ))}
          </div>

          <div ref={sentinelRef} className="mt-8 flex justify-center py-4">
            {hasMore ? (
              !loadingMore && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={loadNextPage}
                  className="rounded-full"
                >
                  Load More Shops
                </Button>
              )
            ) : (
              <p className="text-xs text-muted-foreground">
                Showing all {shops.length} of {totalCount} shops
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
