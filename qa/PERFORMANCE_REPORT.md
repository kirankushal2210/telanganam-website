# Performance report

**Tools:** Lighthouse 12 (`qa/scripts/lighthouse.mjs`, Edge, headless) and k6 2.4.0 (`qa/scripts/load.mjs`).
**Date:** 2026-12-04.

## 1. Phone LCP fix (deployed 2026-12-04, commit e70c3bd)

### What was slow
- On phones, the first banner picture is the largest thing on screen, so it sets the LCP.
- That picture was downloading at **Low** priority.
- The four hidden banners behind it were downloading at **High** priority, about 270 KB, at quality 90.
- Five fonts, about 255 KB, were also preloaded ahead of it, plus two category-tile photos.
- On /events, the largest element (the first service photo) was lazy-loaded, and its `sizes` said "a third of the screen" while it is full width on phones.

### What changed (5 files)

| File | Change |
|---|---|
| `src/components/home/HeroBanners.tsx` | First picture: `fetchPriority="high"`, plus a `<head>` preload for each screen size (React 19 `preload` with `media`). Phones get quality 75; 640 px and up keep quality 90. The other banners are added only after the page has loaded, and the loop starts once they are on their way. |
| `src/app/layout.tsx` | Cinzel, Inter and Noto Serif Telugu are no longer preloaded (`preload: false`). They still swap in, and DM Sans stays preloaded. |
| `src/app/page.tsx` | The two category tiles behind the banner load at once but with low priority, so React adds no head preload for them. |
| `src/components/home/EventTiles.tsx` | Correct phone `sizes` (100vw); the first tile loads first where it is on screen. |
| `src/app/events/page.tsx` | Turns that on for the Events page. |

### Result
Same machine, same build settings, Lighthouse mobile with **real slow-4G throttling** (`--throttling-method=devtools`). The old code was measured by stashing the changes.

| Page | LCP before (3 runs) | LCP after (3 runs) |
|---|---|---|
| Home `/` | 3.4 s, 3.4 s, 3.4 s | **2.0 s, 1.9 s, 1.9 s** |
| `/shop` | 3.0 s, 3.1 s, 3.1 s | **2.1 s, 2.1 s, 2.0 s** |
| `/food` | 3.1 s, 3.1 s, 3.2 s | **2.0 s, 2.1 s, 2.0 s** |
| `/events` | 4.1 s (full audit run) | **1.8 s, 1.8 s** |

All of these are now under Google's 2.5 s "good" mark. Raw reports: `qa/reports/lh-real-before-*`, `qa/reports/lh-real-after-*`, `qa/reports/lh-real-events-*`.

### Checks after the change
- `npm run check` passes: 65 unit tests, build, lint and 132/132 e2e checks.
- The new cross-browser test "banner loop: other pictures load after the first and the slides advance" passes in Firefox, Safari desktop, iPhone 13, iPad and Android Chrome.
- No new failures in the full local audit.

### Why the default Lighthouse score moves less
- Lighthouse's default mode (*simulated* throttling) still reports phone LCP of about 4.2–6.0 s.
- On a local server every file arrives within half a second. The simulation then assumes all of them, including about 270 KB of JavaScript, must finish before the banner paints. In Lighthouse's own trace the banner actually paints at 0.25–0.47 s.
- The real-throttling numbers above are the fair comparison. The live Vercel numbers will update after the next deploy (`npm run qa:perf`).

## 1b. Live site after the deploy

Same day, Lighthouse mobile on https://telanganam-website.vercel.app.

| Page | Simulated LCP before (1 run) | Simulated LCP after (3 runs) | Real-throttled LCP after |
|---|---|---|---|
| / | 5.7 s | 4.0 s, 5.1 s, 4.0 s | 2.3 s |
| /food | 5.2 s | 4.1 s, 4.7 s, 4.2 s | 2.6 s |
| /events | 4.3 s | 4.2 s, 3.9 s, 3.6 s | 2.4 s |
| /shop | not measured | 4.0 s, 4.8 s, 4.7 s | 2.7 s |

**How to read this:**
- The live real-throttled LCP is 0.3–0.6 s higher than on the local build, because the network trip to Vercel is included.
- The phone *performance score* swung between 52 and 84 across runs on this laptop. The swings came from total blocking time: one run had 4.8 s of "unattributable" CPU time while the machine was busy.
- That noise comes from this laptop's CPU, not the site. Expect steadier scores from PageSpeed Insights or the GitHub workflow.
- Older Vercel deployments are behind Vercel login, so the old live version could not be remeasured under real throttling.
- After the deploy, the banner loop test passed on the live site in Firefox, Safari, iPhone 13, iPad and Android Chrome (25/25 cross-browser checks).

## 2. Live site, before the fix (Lighthouse simulated, 2026-12-04)

| Page | Phone perf | Phone LCP | Desktop perf | Desktop LCP | Accessibility | Best practices | SEO |
|---|---:|---|---:|---|---:|---:|---:|
| / | 78 | 5.7 s | 93 | 1.8 s | 96 | 100 | 100 |
| /food | 79 | 5.2 s | 98 | 1.2 s | 95 | 100 | 100 |
| /handlooms | 84 | 4.4 s | 99 | 0.9 s | 95 | 100 | 100 |
| /gifts | 83 | 4.5 s | 99 | 0.9 s | 95 | 100 | 100 |
| /events | 82 | 4.3 s | 100 | 0.7 s | 100 | 100 | 100 |
| /shop/mutton-masala | 86 | 4.1 s | 100 | 0.8 s | 100 | 100 | 100 |
| /book | 88 | 3.8 s | 100 | 0.7 s | 100 | 100 | 100 |
| /checkout | 88 | 3.8 s | 100 | 0.7 s | 100 | 100 | 63 |

- CLS is 0 on every page, and total blocking time is 50–200 ms on phones.
- `/checkout` SEO 63 is expected: the page is deliberately `noindex`.

## 3. Local build after the fix (real slow-4G throttling, phone)

| Page | Perf | LCP | CLS | TBT |
|---|---:|---|---|---|
| / | 87 | 2.0 s | 0.002 | 300 ms |
| /food | 93 | 2.1 s | 0.002 | 200 ms |
| /handlooms | 94 | 2.0 s | 0.002 | 240 ms |
| /gifts | 92 | 2.0 s | 0.002 | 290 ms |
| /events | 97 | 1.8 s | 0.002 | 100 ms |
| /shop/mutton-masala | 95 | 1.8 s | 0.002 | 210 ms |
| /book | 97 | 1.8 s | 0.002 | 130 ms |
| /checkout | 85 | 1.8 s | 0.002 | 540 ms |

## 4. Load test (k6, local copy only)

- **Setup:** 10 virtual shoppers ramping over 1 minute. Each visit loads home, Kitchen and a product page, and makes a `/api/quote` price check.
- **Result:** 1,840 requests, **0 failed**, median 1 ms, 95th percentile 3 ms, max 25 ms. Both thresholds were met (under 1% errors, p95 under 1.5 s).
- **Limit:** this runs on the same laptop, so it proves the app handles concurrent shoppers without errors, but it says nothing about network speed. The live site was not load-tested, by rule.

## 5. Still open

| Item | Effect | Suggested fix |
|---|---|---|
| About 105 KiB of unused JavaScript on first load | Main remaining cost on slow phones (TBT 200–540 ms) | Split rarely used client parts (WhatsApp preview modal, cart drawer, consent banner) with `next/dynamic` |
| /checkout TBT 540 ms on a throttled phone | Slight delay before the form responds | Load the Razorpay and pincode code only when needed |
| Logo is a 43 KB WebP at High priority | Competes with the banner | Export a smaller logo (about 10 KB) or an SVG |
