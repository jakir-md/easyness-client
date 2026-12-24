"use client";

import { useAuthUser } from "@/hooks/use-auth-user";
import { useScrollHide } from "@/hooks/use-scroll-hide";
import { Home, LayoutGrid, Store, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuthUser();

  const isCartOrCheckout =
    pathname.startsWith("/cart") || pathname.startsWith("/checkout");

  const hiddenOnScroll = useScrollHide({
    disabled: isCartOrCheckout,
    resetKey: pathname,
  });

  if (isCartOrCheckout) return null;

  const profileHref = isAuthenticated
    ? "/my-profile"
    : "/login?redirect=%2Fmy-profile";

  const isHome = pathname === "/";
  const isProducts = pathname.startsWith("/products");
  const isShops = pathname.startsWith("/shop");
  const isProfile =
    pathname.startsWith("/my-profile") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/seller") ||
    pathname.startsWith("/admin") ||
    pathname === "/login";

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(17,24,39,0.06)] transition-all duration-300 ease-out md:hidden ${
        hiddenOnScroll
          ? "pointer-events-none translate-y-full opacity-0"
          : "translate-y-0 opacity-100"
      }`}
    >
      <div className="grid h-16 grid-cols-4 items-center px-2 pb-[env(safe-area-inset-bottom)]">
        {/* Home */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
            isHome
              ? "font-semibold text-primary"
              : "text-ink-secondary hover:text-primary"
          }`}
        >
          <Home className={`h-5 w-5 ${isHome ? "stroke-[2.3]" : ""}`} />
          <span>Home</span>
        </Link>

        {/* Products (opens Products page with Search bar + Bottom-sheet Filters) */}
        <Link
          href="/products"
          className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
            isProducts
              ? "font-semibold text-primary"
              : "text-ink-secondary hover:text-primary"
          }`}
        >
          <LayoutGrid
            className={`h-5 w-5 ${isProducts ? "stroke-[2.3]" : ""}`}
          />
          <span>Products</span>
        </Link>

        {/* Shops */}
        <Link
          href="/shop"
          className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
            isShops
              ? "font-semibold text-primary"
              : "text-ink-secondary hover:text-primary"
          }`}
        >
          <Store className={`h-5 w-5 ${isShops ? "stroke-[2.3]" : ""}`} />
          <span>Shops</span>
        </Link>

        {/* My Profile */}
        <Link
          href={profileHref}
          className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
            isProfile
              ? "font-semibold text-primary"
              : "text-ink-secondary hover:text-primary"
          }`}
        >
          <User className={`h-5 w-5 ${isProfile ? "stroke-[2.3]" : ""}`} />
          <span>My Profile</span>
        </Link>
      </div>
    </nav>
  );
}
