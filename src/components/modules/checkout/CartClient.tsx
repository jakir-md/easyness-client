"use client";

import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { formatCurrency } from "@/lib/utils";
import { CartItem } from "@/types";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function CartClient() {
  const { cart, isPending, updateQuantity, removeItem, isRemoving } = useCart();
  const [deletingItem, setDeletingItem] = useState<CartItem | null>(null);

  if (isPending) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-80 animate-pulse rounded-2xl bg-secondary" />
      </div>
    );
  }

  if (!cart.items.length) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={ShoppingBag}
          title="Your Shopping Bag is Empty"
          description="Explore our curated small-business collections and add handcrafted objects to your bag."
          actionLabel="Explore Collection"
          actionHref="/products"
        />
      </div>
    );
  }

  const remainingForFreeShipping = Math.max(
    0,
    cart.summary.freeShippingThreshold - cart.summary.subtotal,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-6 sm:mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-hover">
          Shopping Bag
        </p>
        <h1 className="font-editorial mt-1 text-2xl font-semibold text-foreground sm:text-3xl">
          Review Your Selection ({cart.summary.itemCount})
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="min-w-0 space-y-4 lg:col-span-8">
          {cart.items.map((item) => (
            <div
              key={item.id}
              className="surface-card flex flex-col gap-3.5 rounded-2xl p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
                <Link
                  href={`/products/${item.product.slug}`}
                  className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-secondary sm:h-24 sm:w-24"
                >
                  <img
                    src={
                      item.product.images[0] ||
                      "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=400&q=80"
                    }
                    alt={item.product.title}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-hover">
                    {item.product.category.name}
                  </p>
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="font-editorial mt-0.5 block line-clamp-2 text-base font-semibold text-foreground hover:text-primary sm:text-lg"
                  >
                    {item.product.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatCurrency(item.product.price)} each &middot;{" "}
                    {item.product.stock} in stock
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3 sm:justify-end sm:gap-4 sm:border-t-0 sm:pt-0">
                <div className="flex items-center rounded-xl border border-border-strong bg-background">
                  <button
                    type="button"
                    disabled={item.quantity <= 1}
                    onClick={() =>
                      updateQuantity({
                        itemId: item.id,
                        quantity: item.quantity - 1,
                      })
                    }
                    className="px-2.5 py-2 text-foreground hover:bg-secondary disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={item.quantity >= item.product.stock}
                    onClick={() =>
                      updateQuantity({
                        itemId: item.id,
                        quantity: item.quantity + 1,
                      })
                    }
                    className="px-2.5 py-2 text-foreground hover:bg-secondary disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                  <p className="min-w-[76px] text-right text-sm font-bold text-primary sm:min-w-[84px]">
                    {formatCurrency(item.lineTotal)}
                  </p>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeletingItem(item)}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <div className="min-w-0 lg:col-span-4">
          <div className="surface-card space-y-5 rounded-2xl p-5 sm:p-6 lg:sticky lg:top-28">
            <h2 className="font-editorial text-xl font-semibold text-foreground">
              Order Summary
            </h2>

            {remainingForFreeShipping > 0 ? (
              <div className="rounded-xl bg-accent-soft px-3.5 py-2.5 text-xs text-accent-foreground">
                Add{" "}
                <strong>{formatCurrency(remainingForFreeShipping)}</strong> more
                for complimentary courier delivery.
              </div>
            ) : (
              <div className="rounded-xl bg-success-soft px-3.5 py-2.5 text-xs font-medium text-success">
                Complimentary courier delivery unlocked!
              </div>
            )}

            <div className="space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Subtotal</span>
                <span>{formatCurrency(cart.summary.subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Shipping</span>
                <span>
                  {cart.summary.shippingFee === 0
                    ? "Free"
                    : formatCurrency(cart.summary.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-foreground">
                <span>Total</span>
                <span className="text-primary">
                  {formatCurrency(cart.summary.totalAmount)}
                </span>
              </div>
            </div>

            <Link href="/checkout" className="hidden md:block">
              <Button size="lg" className="w-full rounded-xl">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>

            <Link
              href="/products"
              className="block text-center text-xs font-medium text-ink-secondary hover:text-primary"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>

      {/* Fixed Phone Bottom Action Bar (replaces bottom nav on /cart) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md shadow-[0_-4px_20px_rgba(17,24,39,0.08)] md:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Total ({cart.summary.itemCount} items)
            </p>
            <p className="truncate text-lg font-bold text-primary">
              {formatCurrency(cart.summary.totalAmount)}
            </p>
          </div>
          <Link href="/checkout" className="shrink-0">
            <Button size="lg" className="h-11 rounded-full px-5 text-sm">
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      <DeleteConfirmationDialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => !open && setDeletingItem(null)}
        onConfirm={async () => {
          if (!deletingItem) return;
          await removeItem(deletingItem.id);
          setDeletingItem(null);
        }}
        title="Remove Item from Bag"
        itemName={deletingItem?.product.title}
        isDeleting={isRemoving}
      />
    </div>
  );
}
