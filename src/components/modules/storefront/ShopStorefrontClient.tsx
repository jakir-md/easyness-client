"use client";

import BottomSheet from "@/components/shared/elements/BottomSheet";
import EmptyState from "@/components/shared/EmptyState";
import { ProductCardSkeleton } from "@/components/shared/SkeletonCards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getShopBySlug } from "@/services/shop/shop.services";
import { Category, PaginationMeta, Product, ShopSummary } from "@/types";
import {
  ArrowLeft,
  PackageSearch,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Store,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import ProductCard from "./ProductCard";

interface ShopStorefrontClientProps {
  shop: ShopSummary;
  categories: Category[];
  products: Product[];
  meta: PaginationMeta;
  initialFilters: {
    category: string;
    searchTerm: string;
    sort: string;
  };
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Best Selling" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export default function ShopStorefrontClient({
  shop,
  categories,
  products,
  meta,
  initialFilters,
}: ShopStorefrontClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [searchTerm, setSearchTerm] = useState(initialFilters.searchTerm);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [draftCategories, setDraftCategories] = useState<string[]>(() =>
    initialFilters.category
      ? initialFilters.category
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [],
  );
  const [draftSort, setDraftSort] = useState(initialFilters.sort);

  // Infinite scroll state
  const [items, setItems] = useState<Product[]>(products);
  const [page, setPage] = useState<number>(meta.page);
  const [totalPages, setTotalPages] = useState<number>(meta.totalPages);
  const [totalCount, setTotalCount] = useState<number>(meta.total);
  const [loadingMore, setLoadingMore] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const shopBaseUrl = `/shop/${shop.shopSlug}`;
  const filterSignature = `${shop.shopSlug}|${initialFilters.category}|${initialFilters.searchTerm}|${initialFilters.sort}`;

  useEffect(() => {
    setItems(products);
    setPage(meta.page);
    setTotalPages(meta.totalPages);
    setTotalCount(meta.total);
    setSearchTerm(initialFilters.searchTerm);
  }, [
    filterSignature,
    products,
    meta.page,
    meta.totalPages,
    meta.total,
    initialFilters.searchTerm,
  ]);

  const hasMore = page < totalPages;

  const loadNextPage = useCallback(async () => {
    if (loadingMore || !hasMore || !shop.shopSlug) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const params = new URLSearchParams(searchParams.toString());
      params.set("page", String(nextPage));
      if (!params.get("limit")) params.set("limit", String(meta.limit || 12));

      const res = await getShopBySlug(shop.shopSlug, params.toString());
      const nextProducts: Product[] = res?.data?.products || [];

      if (nextProducts.length > 0) {
        setItems((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          const merged = [...prev];
          for (const prod of nextProducts) {
            if (!seen.has(prod.id)) {
              seen.add(prod.id);
              merged.push(prod);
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
  }, [loadingMore, hasMore, page, searchParams, meta.limit, shop.shopSlug]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadNextPage();
        }
      },
      { rootMargin: "260px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadNextPage]);

  const pushFilter = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (!v) params.delete(k);
      else params.set(k, v);
    });
    params.set("page", "1");
    startTransition(() => {
      router.push(`${shopBaseUrl}?${params.toString()}#shop-products`);
    });
  };

  const handleSort = (value: string) => {
    switch (value) {
      case "price_asc":
        pushFilter({ sortBy: "price", sortOrder: "asc" });
        break;
      case "price_desc":
        pushFilter({ sortBy: "price", sortOrder: "desc" });
        break;
      case "popular":
        pushFilter({ sortBy: "soldCount", sortOrder: "desc" });
        break;
      default:
        pushFilter({ sortBy: "createdAt", sortOrder: "desc" });
    }
  };

  const openShopFilterSheet = () => {
    setDraftCategories(
      initialFilters.category
        ? initialFilters.category
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    );
    setDraftSort(initialFilters.sort);
    setFilterSheetOpen(true);
  };

  const handleApplyShopFilters = () => {
    setFilterSheetOpen(false);
    const sortMap: Record<string, { sortBy: string; sortOrder: string }> = {
      price_asc: { sortBy: "price", sortOrder: "asc" },
      price_desc: { sortBy: "price", sortOrder: "desc" },
      popular: { sortBy: "soldCount", sortOrder: "desc" },
      newest: { sortBy: "createdAt", sortOrder: "desc" },
    };
    const sortChoice = sortMap[draftSort] || sortMap.newest;
    pushFilter({
      category: draftCategories.length > 0 ? draftCategories.join(",") : null,
      sortBy: sortChoice.sortBy,
      sortOrder: sortChoice.sortOrder,
    });
  };

  const activeFilterCount =
    (initialFilters.category
      ? initialFilters.category.split(",").filter(Boolean).length
      : 0) + (initialFilters.sort !== "newest" ? 1 : 0);

  const bannerImg =
    shop.shopBannerUrl ||
    "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1800&q=85";

  return (
    <div className="bg-background">
      {/* ============================================================
          1. SELLER-UPLOADED SHOP HERO BANNER (/shop/<shop_slug>)
         ============================================================ */}
      <section className="relative mx-auto max-w-[1440px] overflow-hidden">
        <div className="relative min-h-[320px] w-full sm:min-h-[420px] lg:min-h-[460px]">
          <img
            src={bannerImg}
            alt={shop.shopName || shop.name}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/88 via-dark-surface/55 to-dark-surface/25 sm:bg-gradient-to-r sm:from-dark-surface/85 sm:via-dark-surface/55 sm:to-dark-surface/20" />

          <div className="relative mx-auto flex min-h-[320px] max-w-7xl flex-col justify-between px-4 py-6 sm:min-h-[420px] sm:px-6 sm:py-8 lg:min-h-[460px] lg:px-8">
            <Link
              href="/shop"
              className="inline-flex w-fit items-center gap-1.5 rounded-full bg-dark-surface/60 px-3.5 py-1.5 text-xs font-medium text-dark-surface-foreground backdrop-blur-sm transition hover:bg-dark-surface/80"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Shops
            </Link>

            <div className="my-auto max-w-2xl py-6 sm:py-8">
              <div className="mb-3 flex items-center gap-3 sm:mb-4">
                {shop.shopLogoUrl ? (
                  <img
                    src={shop.shopLogoUrl}
                    alt={shop.shopName || shop.name}
                    className="h-11 w-11 rounded-full border-2 border-white/40 object-cover sm:h-12 sm:w-12"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-dark-surface/70 text-accent backdrop-blur-sm sm:h-12 sm:w-12">
                    <Store className="h-5 w-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent sm:text-[11px]">
                    Official Storefront
                  </span>
                  <p className="font-editorial truncate text-lg font-semibold text-dark-surface-foreground sm:text-xl">
                    {shop.shopName || shop.name}
                  </p>
                </div>
              </div>

              <h1 className="font-editorial text-2xl font-semibold leading-tight text-dark-surface-foreground sm:text-4xl lg:text-5xl">
                {shop.shopBannerTitle ||
                  `${shop.shopName || shop.name} — Signature Collection`}
              </h1>

              {(shop.shopBannerSubtitle || shop.shopBio) && (
                <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-dark-surface-foreground/85 sm:mt-3 sm:text-sm">
                  {shop.shopBannerSubtitle || shop.shopBio}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
                <a
                  href="#shop-products"
                  className="inline-flex h-10 items-center rounded-lg bg-dark-surface-foreground px-5 text-xs font-semibold uppercase tracking-wider text-dark-surface transition hover:opacity-90 sm:px-6"
                >
                  Shop Collection
                </a>
                <span className="rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-medium text-dark-surface-foreground backdrop-blur-sm sm:px-4">
                  {totalCount} Products &middot; {categories.length} Categories
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          2. SELLER-UPLOADED CATEGORY CARDS (directly below Banner)
         ============================================================ */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              Browse by Category
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-semibold text-foreground sm:text-3xl">
              {shop.shopName || shop.name} Collections
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-4">
            {categories.map((cat) => {
              const isSelected = initialFilters.category === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    pushFilter({ category: isSelected ? null : cat.slug })
                  }
                  className={`group relative flex min-h-[160px] flex-col justify-end overflow-hidden rounded-2xl bg-dark-surface p-3.5 text-left text-dark-surface-foreground transition-all duration-300 hover:-translate-y-1 cursor-pointer sm:min-h-[210px] sm:p-5 ${
                    isSelected
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                      : ""
                  }`}
                >
                  <img
                    src={
                      cat.imageUrl ||
                      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80"
                    }
                    alt={cat.name}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/85 via-dark-surface/30 to-transparent" />
                  <div className="relative">
                    <h3 className="font-editorial text-base font-semibold leading-snug sm:text-xl">
                      {cat.name}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                      <span className="rounded-md bg-dark-surface-foreground px-2.5 py-1 text-[10px] font-semibold text-dark-surface sm:px-3 sm:text-[11px]">
                        {isSelected ? "Selected ✓" : "View Category"}
                      </span>
                      <span className="text-[10px] text-dark-surface-foreground/80 sm:text-[11px]">
                        {cat._count?.products ?? 0} items
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ============================================================
          3. SELLER'S PRODUCT CARDS (Skeleton Loader + Infinite Scroll)
         ============================================================ */}
      <section
        id="shop-products"
        className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8"
      >
        <div className="mb-6 flex flex-col gap-4 border-b border-border pb-5 sm:mb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-foreground sm:text-3xl">
              {initialFilters.category
                ? categories.find((c) => c.slug === initialFilters.category)
                    ?.name || "Filtered Collection"
                : `All Pieces from ${shop.shopName || shop.name}`}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Showing {items.length} of {totalCount} garments
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  pushFilter({ searchTerm: searchTerm.trim() || null });
                }}
                className="relative flex-1 sm:w-56 sm:flex-initial"
              >
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search in this shop..."
                  className="w-full pl-9"
                />
              </form>

              <Button
                type="button"
                variant="outline"
                onClick={openShopFilterSheet}
                className="shrink-0 sm:hidden"
              >
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                Filter
                {activeFilterCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </div>

            <select
              value={initialFilters.sort}
              onChange={(e) => handleSort(e.target.value)}
              className="hidden h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground sm:block"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {(initialFilters.category || initialFilters.searchTerm) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  startTransition(() => router.push(shopBaseUrl));
                }}
                className="hidden sm:inline-flex"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Shop Mobile Filter Bottom Sheet (Multi-select + Explicit Apply) */}
        <BottomSheet
          open={filterSheetOpen}
          onClose={() => setFilterSheetOpen(false)}
          title={`Filter ${shop.shopName || shop.name}`}
          description="Select categories or sort order, then tap Apply"
          footer={
            <div className="flex gap-2.5">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setSearchTerm("");
                  setDraftCategories([]);
                  setDraftSort("newest");
                  setFilterSheetOpen(false);
                  startTransition(() => router.push(shopBaseUrl));
                }}
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
              <Button
                type="button"
                className="flex-1"
                onClick={handleApplyShopFilters}
              >
                Apply
                {draftCategories.length > 0
                  ? ` (${draftCategories.length})`
                  : ""}
              </Button>
            </div>
          }
        >
          <div className="space-y-5">
            {categories.length > 0 && (
              <div>
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Shop Categories
                </p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const selected = draftCategories.includes(cat.slug);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() =>
                          setDraftCategories((prev) =>
                            prev.includes(cat.slug)
                              ? prev.filter((c) => c !== cat.slug)
                              : [...prev, cat.slug],
                          )
                        }
                        className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground hover:bg-secondary"
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Sort By
              </p>
              <div className="grid grid-cols-2 gap-2">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDraftSort(opt.value)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                      draftSort === opt.value
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-secondary"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </BottomSheet>

        {isPending ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="No Products Found in This Selection"
            description="Try clearing your category or search filter to explore every piece in this shop."
            actionLabel="Show All Shop Items"
            onAction={() => {
              setSearchTerm("");
              router.push(shopBaseUrl);
            }}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 md:grid-cols-3 lg:grid-cols-4">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}

              {loadingMore &&
                Array.from({ length: 4 }).map((_, idx) => (
                  <ProductCardSkeleton key={`shop-prod-skel-${idx}`} />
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
                    Load More Items
                  </Button>
                )
              ) : (
                <p className="text-xs text-muted-foreground">
                  Showing all {items.length} of {totalCount} garments
                </p>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
