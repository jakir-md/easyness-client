# Easyness — Curated Wearables & Small Business Store (Frontend)

**Topic:** Small business store (`Customer`, `Seller`, `Admin`) — Dedicated seller storefronts, shopping cart, dual checkout (SSLCommerz Online Payment + Cash on Delivery), and live order tracking.

---

## Problem Statement
Independent clothing studios and small wearables businesses often struggle with generic marketplaces that lack brand identity, clear order tracking, and reliable inventory control. **Easyness** gives every registered clothing shop its own dedicated `/shop/[slug]` storefront and dashboard, gives customers a smooth mobile-first shopping, checkout, and order-tracking experience with printable receipts, and gives administrators full control over banners, categories, users, roles, orders, and payments.

---

## Roles & Dashboards
| Role | Landing Route | Capabilities |
|---|---|---|
| **Customer** | `/dashboard` | Browse & filter wearables across shops, manage shopping cart & saved addresses, checkout via **SSLCommerz Sandbox** or **Cash on Delivery**, track live order timelines, print/save PDF receipts, cancel pending orders, submit verified-buyer reviews |
| **Seller** | `/seller/dashboard` | Revenue & low-stock analytics chart, dedicated `/shop/[slug]` storefront & banner management, shop category CRUD, full product CRUD (image upload + URL fallback, strict ownership enforced), incoming order fulfillment (`PENDING -> CONFIRMED -> SHIPPED -> DELIVERED` / `CANCELLED`) with courier notes |
| **Admin** | `/admin/dashboard` | Platform-wide revenue & order analytics, homepage hero banner management with custom links, User Management (role changes, block/unblock accounts), global category CRUD, full order oversight, and payment ledger |

---

## Key Features
- **Authentication & Security:** Email/Password login, **6-digit Email OTP verification**, and **Google OAuth** (`@react-oauth/google`), with separate Customer (`/register`) and Seller (`/open-shop`) onboarding flows.
- **Dedicated Seller Storefronts:** Each seller owns `/shop/[shopSlug]` with a custom hero banner, shop categories, multi-select filtering, and infinite-scroll product catalog.
- **TanStack Query State Sync:** Real-time shopping cart (`["cart"]`) and user session (`["auth-user"]`) caching with instant `setQueryData` updates and automatic cross-query invalidation on account switches.
- **Dual Payment Flow:** Supports both **SSLCommerz Sandbox** (with official bKash, Nagad, Rocket, VISA, Mastercard branding and server-side verification) and **Cash on Delivery (COD)**.
- **Responsive Mobile-First UX:** 2 / 3 / 4 column adaptive grids, skeleton loaders with infinite scrolling, scroll-synced mobile bottom navigation, debounced search, animated bottom-sheet filters, and responsive card views on mobile / sortable tables on tablet & desktop.

---

## Tech Stack
- **Framework:** Next.js 16 (App Router, Server Components, Server Actions) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 with a **centralized CSS-variable theme palette** (`src/styles/theme.css`)
- **State & Data:** TanStack Query v5 (`useAuthUser`, `useCart`), `"use server"` BFF layer (`src/services/*`) powered by `serverFetch` & `publicServerFetch`
- **Validation & Charts:** Zod v4 (client + server), Recharts, Lucide Icons, Sonner
- **Auth:** JWT (`accessToken` + `refreshToken`) verified in `src/proxy.ts`, Google OAuth, Nodemailer Email OTP

---

## Live Links & Demo Credentials
- **Live Client:** `https://your-easyness-client-url.vercel.app` *(update after deploy)*
- **Live Server:** `https://your-easyness-server-url.onrender.com` *(update after deploy)*

Seeded demo accounts (after running `pnpm run seed` in `easyness-server`):
- **Admin:** `admin@easyness.store` / `Password123!`
- **Seller:** `seller@easyness.store` / `Password123!` *(plus 4 additional seeded shop owners)*
- **Customer:** `customer@easyness.store` / `Password123!`

---

## Where We Store Tokens & Why
We store `accessToken` (30-minute TTL) and `refreshToken` (7-day TTL) in **HTTP-only cookies** (`httpOnly: true`, `sameSite`, `secure` in production) rather than `localStorage`:
1. **XSS Protection:** Client-side JavaScript cannot access `httpOnly` cookies, reducing token-theft risk from cross-site scripting.
2. **SSR & Route Protection:** Next.js `src/proxy.ts` and Server Components verify JWTs server-side before rendering protected pages, so reloading any private route works seamlessly without client flicker.
3. **Automatic Token Rotation:** `serverFetch` and `src/proxy.ts` automatically refresh expired access tokens using the refresh token cookie.

---

## Key Design Decisions
1. **Centralized Single-File Theme Palette (`src/styles/theme.css`):** Every semantic color token (bright white cards, soft off-white canvas, Rose Berry primary accent, semantic status badges, sidebar theme, and chart palette) lives in a single `:root` file mapped into Tailwind v4 via `@theme inline`. Re-theming the entire storefront and all three dashboards requires editing only `src/styles/theme.css`.
2. **TanStack Query + Server Actions Hybrid (`src/hooks/use-cart.ts`):** Combining typed `"use server"` actions with TanStack Query's central cache keeps the Navbar cart badge, Cart page, Checkout total, and Product cards instantly synchronized via `queryClient.setQueryData` with zero extra GET calls after mutations.

---

## Getting Started Locally
```bash
pnpm install
cp .env.example .env.local
# Configure NEXT_PUBLIC_BASE_API_URL, JWT_SECRET (matching backend), and NEXT_PUBLIC_GOOGLE_CLIENT_ID
pnpm dev
```
