# HATTRICK — Project Architecture (Context Index)

## Overview
Full-stack Arabic (`dir="rtl"`) athletic streetwear e-commerce platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **Supabase (PostgreSQL + Storage)**. Supports Dark/Light themes, guest Cash-on-Delivery (COD) checkout, dynamic governorate shipping, promo codes, live countdown offers, phone-gated order tracking, and an obscure PIN-protected Admin Dashboard.

## Directory & File Map
- `supabase/schema.sql` — PostgreSQL schema, RLS policies, atomic `create_cod_order` RPC, and initial seed data.
- `public/images/` — Brand logo (`logo.jpg`) and hero visual (`hero-drop.jpg`).
- `src/app/`
  - `layout.tsx` — Root RTL Arabic layout, Google Fonts (`Cairo`, `Tajawal`, `Source Code Pro`), `ThemeProvider`, `CartProvider`, `ToastProvider`.
  - `globals.css` — HATTRICK semantic design tokens (`--surface`, `--brand-lime`, etc.) for Dark & Light mode, typography utilities, and motion keyframes.
  - `loading.tsx` — Storefront skeleton loading state.
  - `not-found.tsx` — Custom Arabic 404 page.
  - `page.tsx` — Home storefront (Marquee, Hero + Countdown, Collection Tabs + Search/Category Filters, Pants Grid, Flash Offer Banner).
  - `products/[slug]/page.tsx` — Product Detail Page with gallery, color/size variant stock matrix, and Add-to-Cart.
  - `checkout/page.tsx` — Guest COD checkout with Egyptian governorate shipping & promo code validation.
  - `track/page.tsx` — Order tracking lookup page (Order Code + Phone verification).
  - `track/[token]/page.tsx` — Order tracking page (public status timeline + phone-gated private details).
  - `ht-vault-9x4k/page.tsx` — Obscure Admin Dashboard route protected by PIN-only authentication.
  - `api/`
    - `orders/route.ts` — `POST` atomic COD order creation.
    - `orders/lookup/route.ts` — `POST` lookup tracking token by order code + phone.
    - `orders/track/route.ts` — `POST` phone verification to unlock private order details.
    - `promos/validate/route.ts` — `POST` promo code validation against cart subtotal.
    - `shipping/bosta-quote/route.ts` — `POST` live Bosta shipping fee quote from Gharbia.
    - `admin/auth/route.ts` — `POST` PIN login, `DELETE` logout, `GET` session check.
    - `admin/products/route.ts` — `GET`, `POST`, `PATCH` (stock & add variant), `DELETE` product & variant CRUD.
    - `admin/orders/route.ts` — `GET`, `PATCH` order listing and status updates.
    - `admin/promos/route.ts` — `GET`, `POST`, `DELETE` promo code CRUD.
    - `admin/shipping/route.ts` — `GET`, `PATCH` governorate shipping rates CRUD.
    - `admin/offers/route.ts` — `GET`, `POST` flash offer & countdown management.
    - `admin/upload/route.ts` — `POST` image upload to Supabase Storage.
    - `admin/bosta/ship/route.ts` — `POST` create Bosta shipment for an order.
    - `webhooks/bosta/route.ts` — `POST` Bosta webhook receiver updating order status automatically.
- `src/types/` — Domain interfaces (`product.ts`, `order.ts`, `store.ts`).
- `src/lib/`
  - `bosta/client.ts` — Bosta API v2 client, governorate city-code mapping, and state mapping.
  - `supabase/client.ts`, `server.ts` — Public & Service-Role Supabase clients.
  - `auth/admin-session.ts` — HMAC-SHA256 signed HTTP-only cookie helpers.
  - `constants/order-status.ts`, `mock-data.ts` — Order status metadata & fallback seed data when DB env is unconfigured.
  - `utils/format.ts` — EGP currency formatting, Egyptian phone normalization/validation, slug helpers.
- `src/services/` — Server-side business logic (`catalog.service.ts`, `order.service.ts`).
- `src/context/` — `ThemeContext.tsx`, `CartContext.tsx`, `ToastContext.tsx`.
- `src/components/`
  - `ui/` — `Button.tsx`, `Badge.tsx`, `Skeleton.tsx`, `ThemeToggle.tsx`, `ToastContainer.tsx`.
  - `layout/` — `MarqueeTicker.tsx`, `Navbar.tsx`, `Footer.tsx`, `CartDrawer.tsx`.
  - `store/` — `HeroSection.tsx`, `CountdownTimer.tsx`, `CollectionTabs.tsx`, `ProductCard.tsx`, `FlashBanner.tsx`, `ProductDetailView.tsx`.
  - `checkout/` — `CheckoutClient.tsx`.
  - `tracking/` — `OrderTimeline.tsx`, `TrackingClientView.tsx`.
  - `admin/` — `PinGate.tsx`, `AdminDashboard.tsx`, `OrdersTab.tsx`, `ProductsTab.tsx`, `StorefrontTab.tsx`, `PromosShippingTab.tsx`.
