# Jalan Overseas — Next.js App Router Upgrade Pack

Drop these files directly into your `ardhitosen/travel-website` repository root. **Zero Prisma schema changes or database migrations are required.**

## Included Files
- `app/globals.css` — Logo palette (`#1478b0`, `#f0582c`, `#1c5c30`, `#0d2f45`), `Mondstadt` primary font stack, floating mascot keyframes, reveal-safe scroll animations, and `prefers-reduced-motion` support.
- `app/components/Header.tsx` — Sticky single-row navigation with `/img/JOS.png`, scroll progress bar, mobile menu, and WhatsApp CTA.
- `app/components/Footer.tsx` — Official `/img/JOS.png` lockup, contact links, and quick nav.
- `app/page.tsx` — Rotating Hero Banner Carousel (`/api/banners`), Quick Search, 3 Core Services + Hotel Concierge modal, Special Promotions with full-size Poster Lightbox (`/api/promotions`), and Popular Destinations (`/api/destinations`).
- `app/admin/page.tsx` — Redesigned sidebar Admin Dashboard connected to `/api/auth/me`, `/api/banners`, `/api/destinations`, `/api/visa`, `/api/itineraries`, `/api/promotions`, and `/api/upload`.
- `app/login/page.tsx` — Branded Admin Login connected to `/api/auth/login`.
- `public/img/*.png` — Official logo & Jojo mascot assets (`JOS.png`, `icon.png`, `jojo_holiday.png`, `jojo_smiling.png`, `jojo_surprised.png`).

## Quick Install & Push
1. Extract the contents of `jalan-overseas-nextjs/` into the root of your local `travel-website` repo (overwriting the matching files).
2. Test locally:
   ```bash
   npm run dev
   ```
3. Commit and push to GitHub:
   ```bash
   git status
   git add .
   git commit -m "Redesign Jalan Overseas storefront and admin dashboard"
   git push
   ```
