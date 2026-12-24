"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuthUser } from "@/hooks/use-auth-user";
import { useCart } from "@/hooks/use-cart";
import { formatCurrency, formatDate } from "@/lib/utils";
import { submitProductReview } from "@/services/review/review.services";
import { Product } from "@/types";
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import ProductCard from "./ProductCard";

interface ProductDetailClientProps {
  product: Product;
}

export default function ProductDetailClient({
  product,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuthUser();
  const { addToCart } = useCart();

  const images =
    product.images?.length > 0
      ? product.images
      : [
          "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1000&q=80",
        ];

  const [selectedImage, setSelectedImage] = useState(images[0]);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const handleAddToCart = async (goToCheckout = false) => {
    setAdding(true);
    try {
      const res = await addToCart({
        productId: product.id,
        quantity,
        silent: goToCheckout,
      });
      if (goToCheckout && res?.success) {
        router.push("/checkout");
      }
    } finally {
      setAdding(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push(`/login?redirect=/products/${product.slug}`);
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await submitProductReview({
        productId: product.id,
        rating,
        comment,
      });
      if (!res.success) {
        toast.error(res.message || "Could not publish review");
        return;
      }
      toast.success("Thank you for reviewing this piece!");
      setComment("");
      router.refresh();
    } finally {
      setSubmittingReview(false);
    }
  };

  const hasDiscount =
    product.compareAtPrice && product.compareAtPrice > product.price;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/products"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-primary sm:mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Collections
      </Link>

      {/* Main Split */}
      <div className="grid gap-7 lg:grid-cols-12 lg:gap-10">
        {/* Gallery */}
        <div className="space-y-3 sm:space-y-4 lg:col-span-6">
          <div className="surface-card aspect-square overflow-hidden rounded-2xl bg-secondary sm:aspect-[4/4.3] sm:rounded-3xl">
            <img
              src={selectedImage}
              alt={product.title}
              className="h-full w-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`aspect-square overflow-hidden rounded-xl border-2 transition cursor-pointer ${
                    selectedImage === img
                      ? "border-primary"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.title} view ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/products?category=${product.category?.slug}`}
              className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-foreground"
            >
              {product.category?.name}
            </Link>
            {product.sku && (
              <span className="font-mono text-xs text-muted-foreground">
                SKU: {product.sku}
              </span>
            )}
          </div>

          <h1 className="font-editorial mt-3 text-2xl font-semibold leading-tight text-foreground sm:text-3xl lg:text-4xl">
            {product.title}
          </h1>

          {/* Rating & Sold */}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <Star className="h-4 w-4 fill-accent text-accent" />
              {product.avgRating > 0 ? product.avgRating.toFixed(1) : "New"}
              <span className="font-normal text-muted-foreground">
                ({product.reviewCount} reviews)
              </span>
            </span>
            <span className="text-muted-foreground">&middot;</span>
            <span className="text-ink-secondary">
              {product.soldCount} sold
            </span>
          </div>

          {/* Price */}
          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-editorial text-3xl font-bold text-primary">
              {formatCurrency(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-lg text-muted-foreground line-through">
                {formatCurrency(product.compareAtPrice!)}
              </span>
            )}
          </div>

          {/* Stock badge */}
          <div className="mt-4">
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                In Stock ({product.stock} units available)
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-destructive-soft px-3 py-1 text-xs font-semibold text-destructive">
                Currently Out of Stock
              </span>
            )}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-ink-secondary">
            {product.description}
          </p>

          {/* Quantity & Actions */}
          <div className="mt-6 space-y-3 border-y border-border py-5 sm:mt-8 sm:space-y-4 sm:py-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex w-fit items-center rounded-xl border border-border-strong bg-card">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2.5 text-foreground hover:bg-secondary cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                  }
                  className="px-3.5 py-2.5 text-foreground hover:bg-secondary cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="grid flex-1 grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
                <Button
                  size="lg"
                  className="w-full rounded-xl sm:flex-1"
                  disabled={product.stock < 1 || adding}
                  onClick={() => handleAddToCart(false)}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {adding ? "Adding..." : "Add to Bag"}
                </Button>

                <Button
                  size="lg"
                  variant="accent"
                  className="w-full rounded-xl sm:w-auto sm:px-6"
                  disabled={product.stock < 1 || adding}
                  onClick={() => handleAddToCart(true)}
                >
                  Buy Now
                </Button>
              </div>
            </div>
          </div>

          {/* Trust & Seller Card */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl bg-secondary/60 p-3.5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Secure Online Checkout
                </p>
                <p className="text-xs text-muted-foreground">
                  Protected payments &amp; guaranteed inventory reservation.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl bg-secondary/60 p-3.5">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Tracked Courier Delivery
                </p>
                <p className="text-xs text-muted-foreground">
                  Free shipping on orders above ৳3,000.
                </p>
              </div>
            </div>
          </div>

          {/* Clothing Shop Attribution Card */}
          <div className="surface-card mt-5 flex flex-col items-start justify-between gap-3.5 rounded-2xl p-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Store className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Official Shop
                </p>
                <p className="font-editorial text-base font-semibold text-foreground">
                  {product.seller?.shopName || product.seller?.name}
                </p>
                {product.seller?.shopBio && (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                    {product.seller.shopBio}
                  </p>
                )}
              </div>
            </div>
            {product.seller?.shopSlug && (
              <Link
                href={`/shop/${product.seller.shopSlug}`}
                className="w-full sm:w-auto"
              >
                <Button variant="outline" size="sm" className="w-full shrink-0 sm:w-auto">
                  Visit Shop
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 border-t border-border pt-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-editorial text-2xl font-semibold text-foreground">
              Verified Buyer Reviews
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Only customers whose order has been delivered can publish a review
              for this item.
            </p>

            <form
              onSubmit={handleReviewSubmit}
              className="surface-card mt-5 space-y-4 rounded-2xl p-5"
            >
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Your Rating
                </label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`h-6 w-6 transition ${
                          star <= rating
                            ? "fill-accent text-accent"
                            : "text-border-strong"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Review Comment
                </label>
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share craftsmanship details, packaging, or delivery experience..."
                  required
                  minLength={5}
                />
              </div>

              <Button type="submit" disabled={submittingReview}>
                {submittingReview ? "Publishing..." : "Publish Review"}
              </Button>
            </form>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((rev) => (
                <div key={rev.id} className="surface-card rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {rev.user.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(rev.createdAt)}
                      </p>
                    </div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${
                            idx < rev.rating
                              ? "fill-accent text-accent"
                              : "text-border"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                    {rev.comment}
                  </p>
                </div>
              ))
            ) : (
              <div className="surface-card rounded-2xl p-8 text-center text-sm text-muted-foreground">
                No reviews yet. Be the first verified buyer to review this piece.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {product.relatedProducts && product.relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-border pt-12">
          <h2 className="font-editorial text-2xl font-semibold text-foreground">
            You May Also Appreciate
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {product.relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
