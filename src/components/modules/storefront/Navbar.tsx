"use client";

import { Button } from "@/components/ui/button";
import { useAuthUser } from "@/hooks/use-auth-user";
import { useCart } from "@/hooks/use-cart";
import { useDebounce } from "@/hooks/use-debounce";
import { getDefaultDashboardRoute } from "@/lib/auth-utils";
import { formatCurrency } from "@/lib/utils";
import { logoutUser } from "@/services/auth/logoutUser";
import { getProducts } from "@/services/product/product.services";
import { Product } from "@/types";
import {
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthUser();
  const { cart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [mobileSearchTerm, setMobileSearchTerm] = useState("");
  const [mobileResults, setMobileResults] = useState<Product[]>([]);
  const [mobileSearching, setMobileSearching] = useState(false);
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState(false);
  const [compactMobileHeader, setCompactMobileHeader] = useState(false);
  const mobileSearchWrapRef = useRef<HTMLDivElement | null>(null);
  const lastScrollY = useRef(0);

  const debouncedMobileSearch = useDebounce(mobileSearchTerm, 450);

  const dashboardHref = user ? getDefaultDashboardRoute(user.roles) : "/login";

  const showMobileSearchBar =
    !pathname.startsWith("/products") &&
    !pathname.startsWith("/cart") &&
    !pathname.startsWith("/checkout") &&
    !pathname.startsWith("/login") &&
    !pathname.startsWith("/register") &&
    !pathname.startsWith("/open-shop");

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    setCompactMobileHeader(false);

    const handleScroll = () => {
      if (!showMobileSearchBar || mobileOpen) {
        setCompactMobileHeader(false);
        return;
      }

      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;

      if (currentY <= 44) {
        setCompactMobileHeader(false);
      } else if (delta > 6) {
        // Swiping up / scrolling down the page -> fade out top navbar, keep only search bar
        setCompactMobileHeader(true);
      } else if (delta < -6) {
        // Swiping down / scrolling back toward top -> bring top navbar back
        setCompactMobileHeader(false);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [showMobileSearchBar, mobileOpen]);

  useEffect(() => {
    const trimmed = debouncedMobileSearch.trim();
    if (!trimmed) {
      setMobileResults([]);
      setMobileSearching(false);
      return;
    }

    let cancelled = false;
    setMobileSearching(true);

    getProducts(`searchTerm=${encodeURIComponent(trimmed)}&limit=5`)
      .then((res) => {
        if (cancelled) return;
        setMobileResults(res?.data || []);
        setMobileDropdownOpen(true);
      })
      .finally(() => {
        if (!cancelled) setMobileSearching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedMobileSearch]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        mobileSearchWrapRef.current &&
        !mobileSearchWrapRef.current.contains(e.target as Node)
      ) {
        setMobileDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    router.push(
      q ? `/products?searchTerm=${encodeURIComponent(q)}` : "/products",
    );
    setMobileOpen(false);
  };

  const handleMobileSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = mobileSearchTerm.trim();
    setMobileDropdownOpen(false);
    router.push(
      q ? `/products?searchTerm=${encodeURIComponent(q)}` : "/products",
    );
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shops" },
    { href: "/products", label: "All Wearables" },
    { href: "/products?category=sneakers-casual-shoes", label: "Footwear" },
    { href: "/products?category=belts-leather-accessories", label: "Belts & Bags" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-md shadow-[0_1px_8px_rgba(17,24,39,0.03)]">
      {/* Main Top Bar: Brand + Prominent Light Search Bar + Actions (smoothly fades on phone scroll) */}
      <div
        className={`transition-all duration-300 ease-out md:max-h-24 md:overflow-visible md:opacity-100 md:pointer-events-auto ${
          compactMobileHeader && showMobileSearchBar
            ? "pointer-events-none max-h-0 overflow-hidden opacity-0"
            : "max-h-20 overflow-hidden opacity-100"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2.5 px-3.5 sm:h-17 sm:gap-4 sm:px-6 lg:px-8">
        {/* Brand Mark */}
        <Link href="/" className="group flex shrink-0 items-center gap-2 sm:gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105 sm:h-9 sm:w-9">
            <span className="font-editorial text-base font-bold sm:text-lg">E</span>
          </div>
          <span className="font-editorial text-xl font-bold tracking-tight text-primary sm:text-2xl">
            Easyness
          </span>
        </Link>

        {/* Prominent Bright Center Search Bar (Govaly-style) */}
        <form
          onSubmit={handleSearch}
          className="hidden min-w-0 max-w-xl flex-1 items-center md:flex"
        >
          <div className="flex w-full overflow-hidden rounded-xl border border-border bg-secondary/70 transition focus-within:border-primary focus-within:bg-card focus-within:ring-2 focus-within:ring-primary/15">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder='Search "Sneakers", "Linen Shirts", "Belts"...'
              className="h-10 min-w-0 flex-1 bg-transparent px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none lg:px-4"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="flex h-10 shrink-0 items-center justify-center bg-primary px-3.5 text-primary-foreground transition hover:bg-primary-hover cursor-pointer lg:px-4"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Right Utility Actions */}
        <div className="hidden shrink-0 items-center gap-1.5 md:flex lg:gap-2.5">
          <Link
            href="/cart"
            className="relative flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-primary-soft hover:text-primary lg:px-3"
            aria-label="Shopping bag"
          >
            <ShoppingBag className="h-4.5 w-4.5" />
            <span className="hidden lg:inline">Cart</span>
            {(cart?.summary?.itemCount ?? 0) > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                {cart.summary.itemCount}
              </span>
            )}
          </Link>

          {isAuthenticated && user ? (
            <div className="flex items-center gap-1.5">
              {user.role === "CUSTOMER" && (
                <Link href="/open-shop">
                  <Button size="sm" className="rounded-xl px-3 lg:px-3.5">
                    Open Shop
                  </Button>
                </Link>
              )}
              <Link href={dashboardHref}>
                <Button variant="outline" size="sm" className="rounded-xl px-2.5 lg:px-3">
                  <LayoutDashboard className="h-3.5 w-3.5 text-primary" />
                  <span className="hidden lg:inline">Dashboard</span>
                </Button>
              </Link>
              <form action={logoutUser}>
                <Button
                  type="submit"
                  variant="ghost"
                  size="icon"
                  className="rounded-xl text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 lg:gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="rounded-xl px-2.5 lg:px-3">
                  <User className="h-4 w-4" />
                  Sign In
                </Button>
              </Link>
              <Link href="/open-shop">
                <Button size="sm" className="rounded-xl px-3 lg:px-4">
                  Open Shop
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl text-foreground hover:bg-primary-soft"
            aria-label="Shopping bag"
          >
            <ShoppingBag className="h-4.5 w-4.5" />
            {(cart?.summary?.itemCount ?? 0) > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {cart.summary.itemCount}
              </span>
            )}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
        </div>
      </div>

      {/* Phone Search Bar directly below Navbar (Debounced live search, md:hidden) */}
      {showMobileSearchBar && (
        <div
          ref={mobileSearchWrapRef}
          className={`relative bg-card px-3.5 py-2.5 transition-colors duration-300 md:hidden ${
            compactMobileHeader ? "border-t-0" : "border-t border-border/60"
          }`}
        >
          <form onSubmit={handleMobileSearchSubmit}>
            <div className="flex w-full overflow-hidden rounded-xl border border-border bg-secondary/70 transition focus-within:border-primary focus-within:bg-card focus-within:ring-2 focus-within:ring-primary/15">
              <input
                type="search"
                value={mobileSearchTerm}
                onFocus={() => {
                  if (mobileSearchTerm.trim()) setMobileDropdownOpen(true);
                }}
                onChange={(e) => {
                  setMobileSearchTerm(e.target.value);
                  if (!e.target.value.trim()) {
                    setMobileDropdownOpen(false);
                    setMobileResults([]);
                  }
                }}
                placeholder='Search "Sneakers", "Shirts", "Belts"...'
                className="h-10 min-w-0 flex-1 bg-transparent px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {mobileSearchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileSearchTerm("");
                    setMobileResults([]);
                    setMobileDropdownOpen(false);
                  }}
                  aria-label="Clear search"
                  className="flex h-10 w-8 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Search products"
                className="flex h-10 shrink-0 items-center justify-center bg-primary px-3.5 text-primary-foreground transition hover:bg-primary-hover cursor-pointer"
              >
                {mobileSearching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </button>
            </div>
          </form>

          {/* Debounced Live Search Results Dropdown */}
          {mobileDropdownOpen && debouncedMobileSearch.trim() && (
            <div className="absolute right-3.5 left-3.5 top-full z-50 mt-1 overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
              {mobileSearching ? (
                <div className="flex items-center justify-center gap-2 px-4 py-5 text-xs text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  Searching wearables...
                </div>
              ) : mobileResults.length === 0 ? (
                <div className="px-4 py-5 text-center text-xs text-muted-foreground">
                  No products found for &ldquo;{debouncedMobileSearch.trim()}&rdquo;
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {mobileResults.map((item) => (
                    <Link
                      key={item.id}
                      href={`/products/${item.slug}`}
                      onClick={() => setMobileDropdownOpen(false)}
                      className="flex items-center gap-3 px-3.5 py-2.5 transition hover:bg-secondary/60"
                    >
                      <img
                        src={
                          item.images?.[0] ||
                          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=160&q=80"
                        }
                        alt={item.title}
                        className="h-10 w-10 shrink-0 rounded-lg bg-secondary object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {item.title}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {item.seller?.shopName || item.category?.name}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-primary">
                        {formatCurrency(item.price)}
                      </span>
                    </Link>
                  ))}
                  <Link
                    href={`/products?searchTerm=${encodeURIComponent(
                      debouncedMobileSearch.trim(),
                    )}`}
                    onClick={() => setMobileDropdownOpen(false)}
                    className="block bg-primary-soft/60 px-4 py-2.5 text-center text-xs font-semibold text-primary"
                  >
                    View all results for &ldquo;{debouncedMobileSearch.trim()}&rdquo;
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Crisp Light Sub-Navigation Row */}
      <div className="hidden border-t border-border/70 bg-card md:block">
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-5 overflow-x-auto scrollbar-hide whitespace-nowrap lg:gap-6">
            {navLinks.map((link) => {
              const base = link.href.split("?")[0];
              const active =
                link.href === "/" ? pathname === "/" : pathname === base && !link.href.includes("?");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs transition-colors ${
                    active
                      ? "font-semibold text-primary"
                      : "font-medium text-ink-secondary hover:text-primary"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Mobile Drawer (Categories & Account Actions — Home/Search/Shops/Profile are in Bottom Nav) */}
      {mobileOpen && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-card px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Browse Categories
            </p>
            {navLinks
              .filter((l) => l.href !== "/" && l.href !== "/shop")
              .map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-primary-soft hover:text-primary"
                >
                  {link.label}
                </Link>
              ))}

            <div className="my-2 border-t border-border" />

            {isAuthenticated && user ? (
              <>
                {user.role === "CUSTOMER" && (
                  <Link
                    href="/open-shop"
                    onClick={() => setMobileOpen(false)}
                    className="mb-1.5 block"
                  >
                    <Button className="w-full">Open Your Shop</Button>
                  </Link>
                )}
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-primary hover:bg-primary-soft"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  My Dashboard
                </Link>
                <form action={logoutUser} className="mt-2">
                  <Button
                    type="submit"
                    variant="outline"
                    className="w-full justify-center text-destructive"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </Button>
                </form>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link href="/open-shop" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Open Shop</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
