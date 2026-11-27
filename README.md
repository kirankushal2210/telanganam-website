# Telanganam · D2C Storefront & Cultural Experiences

**Everything Telangana, in one place (`తెలంగాణం`).**

Built with **Next.js (App Router, TypeScript, Tailwind CSS v4)** for **Phase 1 (Complete Frontend & D2C Content)**, ready for **Phase 2 (Supabase Database/Auth/Storage + Razorpay)** and **Vercel deployment**.

## What's Inside

- **D2C Storefront (`/shop` & `/shop/[slug]`)**:
  - **Home-Style Telangana Masalas (4 + Combo)**: Mutton Masala, Chicken Masala, Boti Masala, Talakaya Masala, and All-4 Dawath Masala Box.
  - **Telangana Pindi Vantalu (8 + Festival Box)**: Sakinalu, Chekkalu, Murukulu, Ariselu, Garijalu, Bellam Gavvalu, Nuvvula Undalu, Sunnundalu, and Sankranti & Wedding Pindi Box.
  - **Pochampally Handlooms (4 + Utsav Trunk)**: Pochampally Ikat Silk Saree, Pochampally Ikat Cotton Saree, Ikat Dupatta, Ikat Fabric (by the metre), and The Telanganam Utsav Trunk.
- **Bookable Services & Experiences**:
  - **`/catering`**: Telangana Catering, Dawath at Home (25+ guests), and interactive signature dish shortlist configurator.
  - **`/events`**: Maisamma & Yellamma Pandugas, Folk Artists & Dappu Nights (backed by Telangana Dhaba's ~300 artists), Bathukamma/Bonalu/Sankranti celebrations, and Live Neera & Padi Stations.
  - **`/book`**: Unified occasion & bulk order planner.
  - **`/about` & `/faq`**: Story of Pakka Telangana (SR Nagar & Kompally, est. 31 Oct 2025), Telangana Dhaba, and freshness/handloom care guides.
- **Persistent Cart, Drawer & Checkout (`/cart`, `/checkout`)**:
  - Variant-level pack/metre selection persisted in `localStorage`.
  - Live WhatsApp order/enquiry formatting (`src/lib/whatsapp.ts`), plus an interactive preview dialog when `SITE_CONFIG.whatsapp` is empty.
- **Archived v1 Static Site**: Original plain HTML/CSS/JS files are preserved in `_v1-legacy/`.

## Configuration Before Going Live (`src/data/config.ts`)

- `SITE_CONFIG.whatsapp`: Business WhatsApp number (digits only with country code, e.g. `"919876543210"`).
- `SITE_CONFIG.phone` & `SITE_CONFIG.instagram`: Footer phone and Instagram links.
- `SITE_CONFIG.illustrativePhotos`: Currently `true` (renders `"Illustrative photo"` tags on placeholder photography in `public/images/`). Flip to `false` once studio photography replaces placeholders.
- `SITE_CONFIG.showStarterPrices`: Currently `true` using starter pack INR prices in `src/data/catalog.ts`; set to `false` to show `"Price on WhatsApp"`.

## Local Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Phase 2 Roadmap (Next)

1. Connect **Supabase** via Vercel Marketplace (`vercel integration add supabase`).
2. Persist products, inventory, orders, and event bookings in PostgreSQL with Row Level Security.
3. Add **Razorpay (UPI/Cards)** checkout verification via Next.js Route Handlers and deploy to **Vercel**.
