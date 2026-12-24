import PaymentLogos from "@/components/shared/PaymentLogos";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-14 border-t border-border bg-card text-foreground sm:mt-20">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:gap-10 md:grid-cols-12">
          {/* Bright Light Brand Column (Govaly-inspired clean light footer) */}
          <div className="col-span-2 md:col-span-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <span className="font-editorial text-lg font-bold">E</span>
              </div>
              <div>
                <span className="font-editorial block text-2xl font-bold tracking-tight text-foreground leading-none">
                  Easyness
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Online Wearables &amp; Fashion Mall
                </span>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-ink-secondary">
              Discover clothing, sneakers, belts, bags, and accessories from
              independent local fashion boutiques — with dedicated shop pages,
              secure online checkout, and doorstep delivery tracking.
            </p>
          </div>

          <div className="col-span-1 md:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-ink-secondary">
              <li>
                <Link href="/products" className="hover:text-primary transition-colors">
                  All Wearables
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=t-shirts-polos"
                  className="hover:text-primary transition-colors"
                >
                  Clothing &amp; Tops
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=sneakers-casual-shoes"
                  className="hover:text-primary transition-colors"
                >
                  Shoes &amp; Sneakers
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=belts-leather-accessories"
                  className="hover:text-primary transition-colors"
                >
                  Belts &amp; Accessories
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-1 md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-ink-secondary">
              <li>
                <Link href="/dashboard/orders" className="hover:text-primary transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-primary transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/dashboard/addresses" className="hover:text-primary transition-colors">
                  Delivery Addresses
                </Link>
              </li>
              <li>
                <Link href="/my-profile" className="hover:text-primary transition-colors">
                  Account Settings
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1 md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Sell on Easyness
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-ink-secondary">
              <li>
                <Link href="/open-shop" className="hover:text-primary transition-colors">
                  Open Your Wearables Shop
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-primary transition-colors">
                  Browse All Shops
                </Link>
              </li>
              <li>
                <Link href="/seller/dashboard" className="hover:text-primary transition-colors">
                  Seller Dashboard
                </Link>
              </li>
              <li>
                <Link href="/admin/dashboard" className="hover:text-primary transition-colors">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Light Payment Badges + Official SSLCommerz Logo & Banner */}
        <div className="mt-8 space-y-4 border-y border-border py-5 sm:mt-10 sm:space-y-5 sm:py-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:gap-3">
              <span className="font-semibold text-foreground">Pay With:</span>
              <PaymentLogos showCod />
            </div>

            <div className="flex shrink-0 items-center gap-2.5 text-xs">
              <span className="font-medium text-muted-foreground">
                Verified By
              </span>
              <img
                src="/images/payments/sslcommerz-logo.png"
                alt="SSLCommerz Verified"
                className="h-6 w-auto object-contain sm:h-7"
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-border/80 bg-card px-2 py-2 sm:px-3 sm:py-2.5">
            <img
              src="/images/payments/sslcommerz-banner.png"
              alt="Pay With SSLCommerz — Supported Cards, Mobile Banking, and Internet Banking"
              className="mx-auto h-auto max-h-10 w-full object-contain sm:max-h-14"
            />
          </div>
        </div>

        <div className="pt-6 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Easyness. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
