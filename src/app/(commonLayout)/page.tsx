import HeroBannerSlider from "@/components/modules/storefront/HeroBannerSlider";
import ProductCard from "@/components/modules/storefront/ProductCard";
import { Button } from "@/components/ui/button";
import { getBanners } from "@/services/banner/banner.services";
import { getCategories } from "@/services/category/category.services";
import { getProducts } from "@/services/product/product.services";
import { getPublicShops } from "@/services/shop/shop.services";
import { Banner, Category, Product, ShopSummary } from "@/types";
import { ArrowUpRight, Store } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

const FALLBACK_CATEGORIES = [
  {
    name: "Outerwear & Jackets",
    slug: "outerwear-jackets",
    imageUrl:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Streetwear & Tees",
    slug: "streetwear-tees",
    imageUrl:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Summer Linen",
    slug: "summer-linen",
    imageUrl:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Trending Now — Independent Clothing Ateliers",
    slug: "",
    imageUrl:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80",
  },
];

export default async function HomePage() {
  const [bannersRes, shopsRes, categoriesRes, newestRes, seasonalRes] =
    await Promise.all([
      getBanners(false),
      getPublicShops(6),
      getCategories(false),
      getProducts("limit=8&sortBy=createdAt&sortOrder=desc"),
      getProducts("limit=8&sortBy=soldCount&sortOrder=desc"),
    ]);

  const allBanners: Banner[] = bannersRes?.data || [];
  const heroBanners = allBanners.filter((b) => b.position === "HERO");
  const bottomPromoBanner = allBanners.find(
    (b) => b.position === "PROMO_BOTTOM",
  );

  const shops: ShopSummary[] = shopsRes?.data || [];
  const categories: Category[] = categoriesRes?.data || [];
  const newestProducts: Product[] = newestRes?.data || [];
  const seasonalProducts: Product[] = seasonalRes?.data || [];

  const spotlightShops = shops.slice(0, 2);
  const bentoCategories = [
    categories[0] || FALLBACK_CATEGORIES[0],
    categories[1] || FALLBACK_CATEGORIES[1],
    categories[2] || FALLBACK_CATEGORIES[2],
    categories[3] || FALLBACK_CATEGORIES[3],
  ];

  return (
    <div className="bg-background">
      {/* ============================================================
          1. ADMIN-UPLOADED HERO BANNER SLIDER (with attached linkUrl)
         ============================================================ */}
      <HeroBannerSlider banners={heroBanners} />

      {/* ============================================================
          1B. BRIGHT CATEGORY BUBBLES
         ============================================================ */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
          <div className="flex gap-3.5 overflow-x-auto pb-2 scrollbar-hide sm:grid sm:grid-cols-4 sm:gap-4 lg:grid-cols-8">
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="group flex min-w-[78px] flex-col items-center gap-2 text-center sm:min-w-0"
              >
                <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-primary/15 bg-primary-soft p-1 shadow-xs transition-all duration-300 group-hover:scale-105 group-hover:border-primary sm:h-20 sm:w-20">
                  <img
                    src={
                      cat.imageUrl ||
                      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=80"
                    }
                    alt={cat.name}
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
                <span className="line-clamp-2 text-[11px] font-semibold text-foreground transition-colors group-hover:text-primary">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ============================================================
          2. 3-COLUMN REGISTERED SHOP SPOTLIGHT CARDS (below Hero)
         ============================================================ */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {spotlightShops.length > 0 ? (
            spotlightShops.map((shop, idx) => (
              <Link
                key={shop.id}
                href={`/shop/${shop.shopSlug}`}
                className="group relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl bg-dark-surface p-5 text-dark-surface-foreground shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:min-h-[310px] sm:p-6 lg:min-h-[340px]"
              >
                <img
                  src={
                    shop.shopBannerUrl ||
                    (idx === 0
                      ? "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80"
                      : "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80")
                  }
                  alt={shop.shopName || shop.name}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/85 via-dark-surface/35 to-dark-surface/25" />

                <div className="relative flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-dark-surface/65 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-dark-surface-foreground backdrop-blur-sm">
                    <Store className="h-3 w-3 text-accent" />
                    {shop.shopName || shop.name}
                  </span>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-medium backdrop-blur-sm">
                    {shop._count?.products ?? 0} Pieces
                  </span>
                </div>

                <div className="relative mt-auto">
                  <p className="font-editorial text-xl font-semibold leading-snug">
                    {shop.shopBannerTitle ||
                      `${shop.shopName || shop.name} — Signature Garments Made to Move With You.`}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-dark-surface/90 px-4 py-2 text-xs font-semibold text-dark-surface-foreground transition group-hover:bg-primary">
                    Visit Shop
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))
          ) : (
            <>
              <Link
                href="/products"
                className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-2xl bg-dark-surface p-6 text-dark-surface-foreground"
              >
                <img
                  src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80"
                  alt="Everyday silhouettes"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/85 via-dark-surface/30 to-transparent" />
                <div className="relative">
                  <p className="font-editorial text-xl font-semibold">
                    Apparel That Moves With You — Comfortable, Refined &amp; Always in Style.
                  </p>
                  <span className="mt-4 inline-flex rounded-lg bg-dark-surface/90 px-4 py-2 text-xs font-semibold">
                    Shop Now
                  </span>
                </div>
              </Link>
              <Link
                href="/products"
                className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-2xl bg-dark-surface p-6 text-dark-surface-foreground"
              >
                <img
                  src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80"
                  alt="Tailored staples"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/85 via-dark-surface/30 to-transparent" />
                <div className="relative">
                  <p className="font-editorial text-xl font-semibold">
                    Breathable Fabrics &amp; Clean Lines Built for Every Season.
                  </p>
                  <span className="mt-4 inline-flex rounded-lg bg-dark-surface/90 px-4 py-2 text-xs font-semibold">
                    Shop Now
                  </span>
                </div>
              </Link>
            </>
          )}

          {/* Third Editorial Card: "STYLE STACK" Directory CTA (exact reference feel) */}
          <Link
            href="/shop"
            className="group relative flex min-h-[240px] flex-col items-center justify-center overflow-hidden rounded-2xl bg-dark-surface p-6 text-center text-dark-surface-foreground shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:col-span-2 sm:min-h-[280px] lg:col-span-1 lg:min-h-[340px]"
          >
            <img
              src={
                shops[2]?.shopBannerUrl ||
                "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=900&q=80"
              }
              alt="All Clothing Shops"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-dark-surface/45 transition-colors group-hover:bg-dark-surface/55" />

            <div className="relative space-y-3">
              <p className="font-editorial text-3xl font-bold uppercase tracking-[0.14em]">
                STYLE STACK
              </p>
              <p className="mx-auto max-w-[210px] text-xs text-dark-surface-foreground/85">
                Discover {shops.length || "all"} registered independent clothing
                shops
              </p>
              <span className="inline-flex rounded-full bg-dark-surface-foreground px-5 py-2 text-xs font-semibold text-dark-surface shadow-sm transition group-hover:bg-accent group-hover:text-accent-foreground">
                View All Shops
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* ============================================================
          3. NEWLY DROPPED COLLECTIONS (3-col Studio Product Grid)
         ============================================================ */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pt-18">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-editorial text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            Newly Dropped Collections
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Fresh arrivals from every registered clothing studio — crafted for
            daily comfort, crisp silhouettes, and lasting wear.
          </p>
        </div>

        {newestProducts.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-6 sm:mt-10 sm:gap-x-5 sm:gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {newestProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="surface-card mt-8 rounded-2xl p-8 text-center text-sm text-muted-foreground sm:mt-10 sm:p-12">
            New collections are arriving soon. Explore registered shops or check
            back shortly for our latest drops.
          </div>
        )}

        <div className="mt-8 text-center sm:mt-10">
          <Link href="/products">
            <Button variant="secondary" className="rounded-lg px-7 text-xs font-semibold uppercase tracking-wider">
              View All Collections
            </Button>
          </Link>
        </div>
      </section>

      {/* ============================================================
          4. MOST RECOMMENDED COLLECTIONS FOR YOU (Asymmetric Bento)
         ============================================================ */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-18 lg:px-8 lg:pt-20">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-editorial text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            Most Recommended Collections For You
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Browse clothing categories curated by independent sellers across the
            Easyness platform.
          </p>
        </div>

        {/* Top 2-column asymmetric bento: 1 tall left + 2 stacked right */}
        <div className="mt-8 grid gap-4 sm:mt-10 sm:gap-5 md:grid-cols-12">
          {/* Tall Left Category Card */}
          <Link
            href={
              bentoCategories[0]?.slug
                ? `/products?category=${encodeURIComponent(bentoCategories[0].slug)}`
                : "/products"
            }
            className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-2xl bg-dark-surface p-5 text-dark-surface-foreground sm:min-h-[340px] sm:p-7 md:col-span-6 md:min-h-[460px]"
          >
            <img
              src={bentoCategories[0]?.imageUrl || FALLBACK_CATEGORIES[0].imageUrl}
              alt={bentoCategories[0]?.name}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/75 via-dark-surface/20 to-transparent" />
            <div className="relative">
              <h3 className="font-editorial text-xl font-semibold sm:text-2xl">
                {bentoCategories[0]?.name}
              </h3>
              <span className="mt-3 inline-flex rounded-lg bg-dark-surface-foreground px-4 py-2 text-xs font-semibold text-dark-surface transition group-hover:bg-primary group-hover:text-primary-foreground">
                View Collection
              </span>
            </div>
          </Link>

          {/* Right Stacked 2 Category Cards */}
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 md:col-span-6 md:grid-cols-1">
            {[bentoCategories[1], bentoCategories[2]].map((cat, idx) => (
              <Link
                key={cat.slug || idx}
                href={
                  cat.slug
                    ? `/products?category=${encodeURIComponent(cat.slug)}`
                    : "/products"
                }
                className="group relative flex min-h-[200px] flex-col justify-end overflow-hidden rounded-2xl bg-dark-surface p-5 text-dark-surface-foreground sm:min-h-[220px] sm:p-6"
              >
                <img
                  src={cat.imageUrl || FALLBACK_CATEGORIES[idx + 1].imageUrl}
                  alt={cat.name}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-surface/75 via-dark-surface/20 to-transparent" />
                <div className="relative">
                  <h3 className="font-editorial text-xl font-semibold sm:text-2xl">
                    {cat.name}
                  </h3>
                  <span className="mt-2.5 inline-flex rounded-lg bg-dark-surface-foreground px-4 py-1.5 text-xs font-semibold text-dark-surface transition group-hover:bg-primary group-hover:text-primary-foreground">
                    View Collection
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Full-Width Panoramic Category / Trending Card below bento */}
          <Link
            href={
              bentoCategories[3]?.slug
                ? `/products?category=${encodeURIComponent(bentoCategories[3].slug)}`
                : "/products?sortBy=soldCount&sortOrder=desc"
            }
            className="group relative flex min-h-[210px] flex-col justify-end overflow-hidden rounded-2xl bg-dark-surface p-5 text-dark-surface-foreground sm:min-h-[260px] sm:p-7 md:col-span-12 lg:min-h-[300px]"
          >
            <img
              src={bentoCategories[3]?.imageUrl || FALLBACK_CATEGORIES[3].imageUrl}
              alt={bentoCategories[3]?.name || "Trending Now"}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-dark-surface/75 via-dark-surface/35 to-transparent" />
            <div className="relative max-w-md">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
                Trending Now
              </p>
              <h3 className="font-editorial mt-1 text-2xl font-semibold sm:text-3xl">
                {bentoCategories[3]?.name || "Seasonal Editorial Picks"}
              </h3>
              <span className="mt-3 inline-flex rounded-lg bg-dark-surface-foreground px-5 py-2 text-xs font-semibold text-dark-surface transition group-hover:bg-primary group-hover:text-primary-foreground">
                Explore Now
              </span>
            </div>
          </Link>
        </div>

        {/* Extra Shop Categories Strip if more than 4 exist */}
        {categories.length > 4 && (
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {categories.slice(4).map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground transition hover:border-primary hover:text-primary"
              >
                {cat.name}
                {cat.seller?.shopName && (
                  <span className="ml-1.5 text-muted-foreground">
                    · {cat.seller.shopName}
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ============================================================
          5. SEASONAL COLLECTIONS (3-col Best Sellers Grid)
         ============================================================ */}
      {seasonalProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-18 lg:px-8 lg:pt-20">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-editorial text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              Seasonal Collections
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Most-loved staples from across our registered clothing shops —
              ready for immediate dispatch.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-6 sm:mt-10 sm:gap-x-5 sm:gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {seasonalProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-8 text-center sm:mt-10">
            <Link href="/products?sortBy=soldCount&sortOrder=desc">
              <Button variant="secondary" className="rounded-lg px-7 text-xs font-semibold uppercase tracking-wider">
                View All Collections
              </Button>
            </Link>
          </div>
        </section>
      )}

      {/* ============================================================
          6. BOTTOM BRIGHT PROMO CTA BANNER (Admin-editable via PROMO_BOTTOM)
         ============================================================ */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-18 lg:px-8 lg:pt-20">
        <div className="relative overflow-hidden rounded-2xl border border-primary/15 bg-primary-soft px-5 py-10 text-center text-foreground shadow-sm sm:rounded-3xl sm:px-8 sm:py-16">
          <div className="relative mx-auto max-w-2xl">
            <span className="inline-block rounded-full bg-primary/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
              Launch Your Wearables Brand
            </span>
            <h2 className="font-editorial mt-3 text-2xl font-bold leading-tight text-foreground sm:text-3xl lg:text-4xl">
              {bottomPromoBanner?.title ||
                "Build Your Style With Confidence — Or Launch Your Own Wearables Shop Today."}
            </h2>
            <p className="mt-3 text-xs text-ink-secondary sm:text-sm">
              {bottomPromoBanner?.subtitle ||
                "Register as a Seller to claim your dedicated shop storefront, upload banners & category cards, and manage orders from one dashboard."}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {bottomPromoBanner?.linkUrl?.startsWith("http") ? (
                <a
                  href={bottomPromoBanner.linkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center rounded-xl bg-primary px-7 text-xs font-semibold uppercase tracking-wider text-primary-foreground shadow-sm transition hover:bg-primary-hover"
                >
                  {bottomPromoBanner.ctaLabel || "Shop Now"}
                </a>
              ) : (
                <Link
                  href={bottomPromoBanner?.linkUrl || "/products"}
                  className="inline-flex h-11 items-center rounded-xl bg-primary px-7 text-xs font-semibold uppercase tracking-wider text-primary-foreground shadow-sm transition hover:bg-primary-hover"
                >
                  {bottomPromoBanner?.ctaLabel || "Shop Now"}
                </Link>
              )}
              <Link
                href="/open-shop"
                className="inline-flex h-11 items-center rounded-xl border border-primary/25 bg-card px-6 text-xs font-semibold uppercase tracking-wider text-primary shadow-xs transition hover:bg-primary/5"
              >
                Register Your Shop
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
