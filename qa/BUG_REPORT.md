# Bug report **Fixed locally (shared safeNext)** | **Fixed locally (div slides)** | **Fixed locally (24 px breadcrumb links)** | **Fixed locally (Products h2)** | **Fixed locally** | **Fixed (npm audit: 0)** | **Deferred by design until stock tracking** |

Every bug below was found by a test that actually ran. Evidence paths are relative to the repository root. Severity scale:
- **Critical:** data loss, money or security breach now.
- **High:** must fix before launch or before the database goes live.
- **Medium:** real user or business impact.
- **Low:** polish, or risk only in edge cases.

| ID | Severity | Module | Title | Status |
|---|---|---|---|---|
| BUG-001 | High | Security / Admin | Staff admin pages open without any sign-in | Fixed (staff key sign-in at `/staff`, guard in `src/proxy.ts`), not yet deployed |
| BUG-002 | Medium | Security / Auth | Open redirect through the `next` address after sign-in | Fixed (shared `src/lib/safe-next.ts`), not yet deployed |
| BUG-003 | Medium | Accessibility | Banner carousel list markup breaks screen readers on 5 pages | Fixed, not yet deployed |
| BUG-004 | Medium | Content / Legal | "To be confirmed" placeholders on contact and policy pages | Placeholders removed, not yet deployed. The facts themselves (FSSAI number, legal name, address, GSTIN and more) are still missing and needed by law: see `src/data/missing-details.ts` |
| BUG-008 | Medium | Performance | Slow largest paint on phones from banner images | Fixed and deployed (e70c3bd) |
| BUG-005 | Low | SEO | Titles and descriptions too long or too short on 8 pages | Open: wording |
| BUG-006 | Low | SEO | Product structured data has no stock availability | Deferred by design until stock tracking is live |
| BUG-007 | Low | Security | CSP allows inline scripts | Open |
| BUG-009 | Low | Accessibility / Mobile | Breadcrumb links under 24×24 px on phones | Fixed, not yet deployed |
| BUG-010 | Low | Accessibility | Heading levels skip on /food, /handlooms, /gifts | Fixed, not yet deployed |
| BUG-011 | Low | Content | External link to pakkatelangana.in redirects (301) | Fixed, not yet deployed |
| BUG-012 | Low | Dependencies | Dev-only cross-spawn advisory in `npm audit` | Fixed (`npm audit`: 0 vulnerabilities) |

---

## BUG-001: Staff admin pages open without any sign-in
- **Module:** Security / Admin. **Severity:** High.
- **Steps:**
  1. Open a private browser window.
  2. Go to https://telanganam-website.vercel.app/admin.
  3. Open each admin page: Orders, Products & prices, Stock, Enquiries, Reviews, Coupons, Reports.
- **Expected:** a visitor who is not staff is sent to a staff sign-in page.
- **Actual:** every admin screen loads, including tools to change prices, stock and coupons.
- **Evidence:**
  - `qa/evidence/security/admin--admin.png`, plus the 7 other `admin--admin-*.png` files.
  - Test: `qa/tests/security.spec.ts` › "Admin access".
- **Impact today:** limited. The screens are labelled "demo mode" and read only the data in the visitor's own browser. Review moderation still needs the staff key on the server. **Impact once orders move to Supabase:** every customer's details would be visible to anyone.
- **Root cause:** nothing guards `/admin/*`. `src/proxy.ts` handles `/shop/*` and `/account/*` only, and `src/app/admin/layout.tsx` renders `AdminShell` with no check.
- **Files:** `src/proxy.ts`, `src/app/admin/layout.tsx`, `src/components/admin/AdminShell.tsx`.
- **Fix:**
  - Add `/admin/:path*` to the proxy matcher. Redirect to `/account/login?next=/admin` when there is no session, or when the user's Supabase role is not staff.
  - Check the same role in every admin API.
  - Until then, consider hiding `/admin` on production with an environment flag.

## BUG-002: Open redirect through the `next` address after sign-in
- **Module:** Security / Auth. **Severity:** Medium.
- **Steps:** open `/account/login?next=//evil.example` (or `next=/\evil.example`) and sign in with the emailed code.
- **Expected:** after sign-in the visitor lands on a page of this site.
- **Actual:**
  - The sign-in page sends the visitor to `https://evil.example/`.
  - The email-link route `/auth/confirm` also lets `/\evil.example` through.
- **Evidence:**
  - `qa/evidence/security/open-redirect-proof.txt`.
  - Test: `qa/tests/security.spec.ts:107`, which fails on both the live site and the local copy.
- **Root cause:**
  - `src/components/account/LoginClient.tsx:88` only checks `next.startsWith("/")`.
  - `src/app/auth/confirm/route.ts:16` blocks `//` but not `/\`, which browsers read as `//`.
- **Files:** the two above.
- **Fix:** add a shared `safeNext(next, origin)` that resolves with `new URL(next, origin)` and returns `/account` unless the origin matches. Use it in both files.

## BUG-003: Banner carousel list markup breaks screen readers
- **Module:** Accessibility. **Severity:** Medium (axe rates it "serious").
- **Steps:** run axe on `/`, `/food`, `/handlooms`, `/gifts` or `/shop`, on desktop or phone.
- **Expected:** no serious or critical axe violations.
- **Actual:** rule `list`: a `<ul>` must only contain `<li>` elements. The banner `<ul class="aspect-[16/9]">` holds `<li role="group">`, so it no longer counts as a list item. Lighthouse also flags `aria-allowed-role`.
- **Evidence:**
  - `qa/reports/a11y-desktop-edge-prod.json` and `qa/reports/a11y-mobile-edge-prod.json`.
  - 10 failed tests on live (5 pages × 2 devices) and 5 on local.
- **Root cause:** `src/components/home/HeroBanners.tsx:73-77`.
- **Fix:** either drop `role="group"` from the `<li>`, or change the `<ul>`/`<li>` to `<div role="region" aria-roledescription="carousel">` with `<div role="group" aria-roledescription="slide">` children.

## BUG-004: "To be confirmed" placeholders on contact and policy pages
- **Module:** Content / Legal. **Severity:** Medium (blocks a public launch).
- **Steps:** open `/contact`, `/privacy`, `/terms`, `/refund-policy`, `/shipping-policy`.
- **Expected:** real business details (address, phone, GSTIN, grievance officer and so on).
- **Actual:** placeholders still show on 5 pages, 23 in total:

  | Page | Placeholders |
  |---|---:|
  | /contact | 8 |
  | /privacy | 6 |
  | /terms | 4 |
  | /refund-policy | 3 |
  | /shipping-policy | 2 |

- **Evidence:** `qa/tests/uiux.spec.ts:41` fails on live and local. Screenshots are in `qa/evidence/uiux-desktop-edge/`.
- **Root cause:** business facts have not been supplied yet. By project rule they are never guessed.
- **Files:** `src/data/` (business details), `src/components/legal/PolicyPage.tsx`.
- **Fix:** the owner supplies the facts and they replace the placeholders. Indian e-commerce rules expect the seller's name, address and a grievance contact to be shown.

## BUG-008: Slow largest paint on phones (FIXED, deployed in e70c3bd)

**Status:** fixed in the working tree on 2026-12-04. With real slow-4G throttling, phone LCP went from 3.0–4.1 s to 1.8–2.1 s. See `qa/PERFORMANCE_REPORT.md` section 1. Deployed on 2026-12-04 in commit e70c3bd; live real-throttled phone LCP is 2.3–2.7 s.

- **Module:** Performance. **Severity:** Medium.
- **Steps:** Lighthouse mobile (throttled 4G, mid-range phone) on `/`, `/food`, `/handlooms`, `/gifts`.
- **Expected:** LCP under 2.5 s (Google's "good" mark).
- **Actual:** see `qa/PERFORMANCE_REPORT.md` for the table. Mobile LCP is around 4–5 s on the banner pages.
- **Evidence:** `qa/reports/lighthouse/*.report.html` and `qa/reports/lighthouse/summary.json`.
- **Root cause:** the first banner image is the LCP element. It is large, and the `sizes` hint does not match the phone layout, so phones download desktop-sized files (about 515 KiB of possible savings on home). About 105 KiB of the JavaScript is unused on first load.
- **Files:** `src/components/home/HeroBanners.tsx`, the banner images in `public/`.
- **Fix:**
  - Set `sizes="100vw"` with phone-cropped sources.
  - Put `priority`/`fetchPriority="high"` only on the first slide.
  - Compress the banners to AVIF/WebP at about 1600 px wide.
  - Lazy-load the rest.

## BUG-005: Title and description lengths
- **Module:** SEO. **Severity:** Low.
- **Actual:**
  - **Descriptions:** `/` 239 characters, `/about` 177, `/events` 171 (all over 170), `/shop/sakinalu` 49 (under 50).
  - **Titles:** `/shop` 77 characters, `/events/pandugas` 74, `/events/artists` 74, `/about` 72 (all over 70).
- **Expected:** title 10–70 characters, description 50–170, so search results don't cut them off.
- **Evidence:** `qa/tests/seo.spec.ts:22` fails on live and local.
- **Files:** the `metadata` exports in `src/app/page.tsx`, `src/app/about/page.tsx`, `src/app/events/page.tsx`, `src/app/events/pandugas/page.tsx`, `src/app/events/artists/page.tsx`, `src/app/shop/page.tsx`, and the sakinalu entry in `src/data/catalog.ts`.
- **Fix:** shorten or lengthen the wording. No code change is needed.

## BUG-006: Product structured data has no stock availability
- **Module:** SEO. **Severity:** Low.
- **Actual:** the `AggregateOffer` in the Product JSON-LD has price and currency but no `availability`, so Google cannot show "In stock" in results.
- **Evidence:** `qa/tests/seo.spec.ts:52` fails on live and local.
- **Root cause and file:** `src/app/shop/[slug]/page.tsx:72-77`.
- **Fix:** add `availability: "https://schema.org/InStock"`, or `OutOfStock` from the stock data.

## BUG-007: CSP allows inline scripts
- **Module:** Security. **Severity:** Low.
- **Actual:** `script-src 'self' 'unsafe-inline' …`.
- **Evidence:** `qa/tests/security.spec.ts:24` and the live response header.
- **File:** `next.config.ts:13`.
- **Fix:** use nonce-based CSP from `src/proxy.ts`, as the Next.js docs describe, then remove `'unsafe-inline'`.

## BUG-009: Breadcrumb links under 24×24 px on phones
- **Module:** Accessibility / Mobile. **Severity:** Low.
- **Actual:** on a Pixel 7 the breadcrumb "Home" link, and on some pages "Telanganam Kitchen" and "Telangana masalas", have a tap area under 24 px tall. This happens on `/food`, `/handlooms`, `/gifts`, `/shop`, `/shop/mutton-masala`, `/cart`, `/contact` and `/wishlist`.
- **Evidence:** `qa/tests/uiux.spec.ts:35`, mobile project, in `qa/reports/run-a11y-uiux.log`.
- **Note:** WCAG 2.5.8 allows small targets when there is enough space around them, so this is a borderline failure. A larger tap area is still easier to use.
- **Files:** `src/components/shop/CollectionHeader.tsx`, `src/components/legal/PolicyPage.tsx`, `src/app/shop/[slug]/page.tsx`, `src/app/cart/page.tsx`, `src/app/wishlist/page.tsx`.
- **Fix:** add `py-1.5 inline-block` (or `min-h-6`) to the breadcrumb links.

## BUG-010: Heading levels skip on /food
- **Module:** Accessibility. **Severity:** Low.
- **Actual:** Lighthouse `heading-order`: an `h3` comes straight after the `h1` on `/food`.
- **Evidence:** Lighthouse accessibility audit, `qa/reports/lighthouse/mobile_food.report.html`.
- **Fix:** make the product-card title an `h2`, or add an `h2` section heading above the grid.

## BUG-011: External link redirects
- **Module:** Content. **Severity:** Low.
- **Actual:** `https://www.pakkatelangana.in` returns 301.
- **Evidence:** `qa/reports/links.json`.
- **File:** `src/data/services.ts:366`.
- **Fix:** use the address it redirects to.

## BUG-012: Dev-only cross-spawn advisory
- **Module:** Dependencies. **Severity:** Low.
- **Actual:** `npm audit` reports cross-spawn 7.0.6 as critical (GHSA-ghv9-86vm-4v8m), reached through eslint. `npm audit --omit=dev` finds 0, so nothing shipped to visitors is affected.
- **Fix:** run `npm audit fix`, then `npm run check`.
