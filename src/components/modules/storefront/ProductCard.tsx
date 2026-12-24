"use client";

import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { formatCurrency } from "@/lib/utils";
import { Product } from "@/types";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const [busyMode, setBusyMode] = useState<"cart" | "buy" | null>(null);

  const coverImage =
    product.images?.[0] ||
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80";

  const handleAction = async (mode: "cart" | "buy") => {
    if (product.stock < 1) return;
    setBusyMode(mode);
    try {
      const res = await addToCart({
        productId: product.id,
        quantity: 1,
        silent: mode === "buy",
      });
      if (mode === "buy" && res?.success) {
        router.push("/checkout");
      }
    } finally {
      setBusyMode(null);
    }
  };

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-[3px] border border-border bg-card transition-all duration-200 hover:border-border-strong hover:shadow-sm">
      {/* Tall Portrait Image Frame */}
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-secondary"
      >
        <img
          src={coverImage}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.stock < 1 && (
          <div className="absolute inset-0 flex items-center justify-center bg-dark-surface/45 backdrop-blur-[1px]">
            <span className="rounded-[2px] bg-card px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-foreground">
              Sold Out
            </span>
          </div>
        )}
      </Link>

      {/* Compact, Uniform-Height Boxy Body */}
      <div className="flex flex-1 flex-col p-2 sm:p-2.5">
        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 min-h-[1.85rem] text-[11px] font-semibold leading-tight text-foreground transition-colors hover:text-primary sm:min-h-[2.25rem] sm:text-[13px]"
        >
          {product.title}
        </Link>

        {/* Single-Row Price */}
        <div className="mt-1 flex items-baseline gap-1.5 overflow-hidden whitespace-nowrap">
          <span className="text-[13px] font-bold tracking-tight text-primary sm:text-[15px]">
            {formatCurrency(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="truncate text-[10px] text-muted-foreground line-through sm:text-xs">
              {formatCurrency(product.compareAtPrice)}
            </span>
          )}
        </div>

        {/* Pinned Bottom Action Row */}
        <div className="mt-auto grid grid-cols-2 gap-1 pt-2 sm:gap-1.5 sm:pt-2.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={product.stock < 1 || busyMode !== null}
            onClick={() => handleAction("cart")}
            className="h-7 gap-1 rounded-[2px] border border-border bg-secondary px-1.5 text-[11px] font-medium text-foreground hover:bg-muted sm:h-8 sm:px-2 sm:text-xs"
          >
            <ShoppingBag className="h-3 w-3 shrink-0 sm:hidden" />
            <span className="sm:hidden">
              {busyMode === "cart" ? "..." : "Cart"}
            </span>
            <span className="hidden sm:inline">
              {busyMode === "cart" ? "Adding..." : "Add to Cart"}
            </span>
          </Button>

          <Button
            type="button"
            variant="default"
            size="sm"
            disabled={product.stock < 1 || busyMode !== null}
            onClick={() => handleAction("buy")}
            className="h-7 rounded-[2px] px-1.5 text-[11px] font-medium sm:h-8 sm:px-2 sm:text-xs"
          >
            {busyMode === "buy" ? "..." : "Buy Now"}
          </Button>
        </div>
      </div>
    </div>
  );
}
