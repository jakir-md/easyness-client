"use client";

import BottomSheet from "@/components/shared/elements/BottomSheet";
import EmptyState from "@/components/shared/EmptyState";
import { ProductCardSkeleton } from "@/components/shared/SkeletonCards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { getProducts } from "@/services/product/product.services";
import { Category, PaginationMeta, Product } from "@/types";
import {
  Check,
  PackageSearch,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import ProductCard from "./ProductCard";

interface ShopCatalogClientProps {
  products: Product[];
  meta: PaginationMeta;
  categories: Category[];
  initialFilters: {
    searchTerm: string;
    category: string;
    minPrice: string;
    maxPrice: string;
    inStock: string;
    sort: string;
  };
}

const parseCategoryList = (raw: string) =>
  raw
    ? raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

export default function ShopCatalogClient({
  products,
  meta,
  categories,
  initialFilters,
}: ShopCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [searchTerm, setSearchTerm] = useState(initialFilters.searchTerm);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  // Draft multi-select filter state (applied only when user clicks Apply)
  const [draftCategories, setDraftCategories] = useState<string[]>(() =>
    parseCategoryList(initialFilters.category),
  );
  const [draftMinPrice, setDraftMinPrice] = useState(initialFilters.minPrice);
  const [draftMaxPrice, setDraftMaxPrice] = useState(initialFilters.maxPrice);
  const [draftInStock, setDraftInStock] = useState(
    initialFilters.inStock === "true",
  );

  const debouncedSearchTerm = useDebounce(searchTerm, 450);

  // Trigger debounced search automatically without firing on every keystroke
  useEffect(() => {
    const trimmed = debouncedSearchTerm.trim();
    if (trimmed === initialFilters.searchTerm.trim()) return;

    const params = new URLSearchParams(searchParams.toString());
    if (trimmed) params.set("searchTerm", trimmed);
    else params.delete("searchTerm");
    params.set("page", "1");

    startTransition(() => {
      router.push(`/products?${params.toString()}`);
    });
  }, [debouncedSearchTerm, initialFilters.searchTerm, router, searchParams]);

  // Infinite scroll state
  const [items, setItems] = useState<Product[]>(products);
  const [page, setPage] = useState<number>(meta.page);
  const [totalPages, setTotalPages] = useState<number>(meta.totalPages);
  const [totalCount, setTotalCount] = useState<number>(meta.total);
  const [loadingMore, setLoadingMore] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const filterSignature = `${initialFilters.searchTerm}|${initialFilters.category}|${initialFilters.minPrice}|${initialFilters.maxPrice}|${initialFilters.inStock}|${initialFilters.sort}|${searchParams.get("shopSlug") || ""}|${searchParams.get("featured") || ""}`;

  useEffect(() => {
    setItems(products);
    setPage(meta.page);
    setTotalPages(meta.totalPages);
    setTotalCount(meta.total);
    setSearchTerm(initialFilters.searchTerm);
    setDraftCategories(parseCategoryList(initialFilters.category));
    setDraftMinPrice(initialFilters.minPrice);
    setDraftMaxPrice(initialFilters.maxPrice);
    setDraftInStock(initialFilters.inStock === "true");
  }, [
    filterSignature,
    products,
    meta.page,
    meta.totalPages,
    meta.total,
    initialFilters.searchTerm,
    initialFilters.category,
    initialFilters.minPrice,
    initialFilters.maxPrice,
    initialFilters.inStock,
  ]);

  const hasMore = page < totalPages;

  const loadNextPage = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const params = new URLSearchParams(searchParams.toString());
      params.set("page", String(nextPage));
      if (!params.get("limit")) params.set("limit", String(meta.limit || 12));

      const res = await getProducts(params.toString());
      const nextProducts: Product[] = res?.data || [];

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
  }, [loadingMore, hasMore, page, searchParams, meta.limit]);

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

  const pushParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (val === null || val === "") {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    });
    params.set("page", "1");
    startTransition(() => {
      router.push(`/products?${params.toString()}`);
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    pushParams({ searchTerm: searchTerm.trim() || null });
  };

  const toggleDraftCategory = (slug: string) => {
    setDraftCategories((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug],
    );
  };

  const handleApplyFilters = () => {
    // Close sheet smoothly first, then apply filters
    setFilterSheetOpen(false);
    pushParams({
      category: draftCategories.length > 0 ? draftCategories.join(",") : null,
      minPrice: draftMinPrice.trim() || null,
      maxPrice: draftMaxPrice.trim() || null,
      inStock: draftInStock ? "true" : null,
    });
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setDraftCategories([]);
    setDraftMinPrice("");
    setDraftMaxPrice("");
    setDraftInStock(false);
    setFilterSheetOpen(false);
    startTransition(() => {
      router.push("/products");
    });
  };

  const handleSortChange = (value: string) => {
    switch (value) {
      case "price_asc":
        pushParams({ sortBy: "price", sortOrder: "asc" });
        break;
      case "price_desc":
        pushParams({ sortBy: "price", sortOrder: "desc" });
        break;
      case "popular":
        pushParams({ sortBy: "soldCount", sortOrder: "desc" });
        break;
      case "rating":
        pushParams({ sortBy: "avgRating", sortOrder: "desc" });
        break;
      default:
        pushParams({ sortBy: "createdAt", sortOrder: "desc" });
    }
  };

  const appliedCategories = parseCategoryList(initialFilters.category);

  const hasActiveFilters = Boolean(
    initialFilters.searchTerm ||
      appliedCategories.length > 0 ||
      initialFilters.minPrice ||
      initialFilters.maxPrice ||
      initialFilters.inStock === "true",
  );

  const activeFilterCount =
    appliedCategories.length +
    (initialFilters.minPrice || initialFilters.maxPrice ? 1 : 0) +
    (initialFilters.inStock === "true" ? 1 : 0);

  const draftFilterCount =
    draftCategories.length +
    (draftMinPrice.trim() || draftMaxPrice.trim() ? 1 : 0) +
    (draftInStock ? 1 : 0);

  const openFilterSheet = () => {
    setDraftCategories(parseCategoryList(initialFilters.category));
    setDraftMinPrice(initialFilters.minPrice);
    setDraftMaxPrice(initialFilters.maxPrice);
    setDraftInStock(initialFilters.inStock === "true");
    setFilterSheetOpen(true);
  };

  const renderFilterFields = () => (
    <div className="space-y-6">
      {/* Multi-Select Categories */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Categories
          </p>
          {draftCategories.length > 0 && (
            <button
              type="button"
              onClick={() => setDraftCategories([])}
              className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
            >
              Clear ({draftCategories.length})
            </button>
          )}
        </div>
        <div className="space-y-1">
          {categories.map((cat) => {
            const selected = draftCategories.includes(cat.slug);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleDraftCategory(cat.slug)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition cursor-pointer ${
                  selected
                    ? "bg-primary-soft font-semibold text-primary ring-1 ring-primary/30"
                    : "text-ink-secondary hover:bg-secondary"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border-strong bg-card"
                    }`}
                  >
                    {selected && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                  <span className="truncate">{cat.name}</span>
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {cat._count?.products ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-3 border-t border-border pt-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Price Range (৳)
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <Input
            type="number"
            min={0}
            value={draftMinPrice}
            onChange={(e) => setDraftMinPrice(e.target.value)}
            placeholder="Min"
          />
          <Input
            type="number"
            min={0}
            value={draftMaxPrice}
            onChange={(e) => setDraftMaxPrice(e.target.value)}
            placeholder="Max"
          />
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-border pt-5">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={draftInStock}
            onChange={(e) => setDraftInStock(e.target.checked)}
            className="h-4 w-4 rounded accent-primary"
          />
          <span>In-stock pieces only</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-8 lg:px-8">
      {/* Compact Controls Only: Search Field + Filter + Sort */}
      <div className="mb-5 flex flex-col gap-2.5 sm:mb-7 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <form
          onSubmit={handleSearchSubmit}
          className="relative w-full sm:max-w-md sm:flex-1"
        >
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products, SKU..."
            className="w-full pl-10"
          />
        </form>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={openFilterSheet}
            className="flex-1 justify-center sm:flex-initial lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-primary" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </Button>

          <select
            value={initialFilters.sort}
            onChange={(e) => handleSortChange(e.target.value)}
            aria-label="Sort products"
            className="h-10 flex-1 rounded-lg border border-input bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 sm:flex-initial sm:px-3.5"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="popular">Best Selling</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Smoothly Animated Multi-Select Filter Bottom Sheet */}
      <BottomSheet
        open={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        title="Filter Products"
        description="Select one or more options, then tap Apply"
        footer={
          <div className="flex gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={handleResetFilters}
              className="flex-1"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
            <Button
              type="button"
              onClick={handleApplyFilters}
              className="flex-1"
            >
              Apply{draftFilterCount > 0 ? ` (${draftFilterCount})` : ""}
            </Button>
          </div>
        }
      >
        {renderFilterFields()}
      </BottomSheet>

      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Desktop Sidebar Filters (independently scrollable with pinned header & Apply button) */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="surface-card sticky top-28 flex max-h-[calc(100vh-8rem)] flex-col overflow-hidden rounded-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                Filters
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
              {renderFilterFields()}
            </div>

            <div className="shrink-0 border-t border-border bg-card px-5 py-3.5">
              <Button
                type="button"
                onClick={handleApplyFilters}
                className="w-full"
              >
                Apply Filters
                {draftFilterCount > 0 ? ` (${draftFilterCount})` : ""}
              </Button>
            </div>
          </div>
        </aside>

        {/* Product Grid with Skeleton Loaders + Infinite Scroll */}
        <div className="lg:col-span-9">
          {isPending ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-7 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No Matching Pieces Found"
              description="Try adjusting your search keywords, price range, or category filter to explore more wearables."
              actionLabel="Clear All Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-7 md:grid-cols-3 lg:grid-cols-4">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}

                {loadingMore &&
                  Array.from({ length: 4 }).map((_, idx) => (
                    <ProductCardSkeleton key={`skel-${idx}`} />
                  ))}
              </div>

              {/* Infinite Scroll Sentinel */}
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
                      Load More Products
                    </Button>
                  )
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Showing all {items.length} of {totalCount} pieces
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
