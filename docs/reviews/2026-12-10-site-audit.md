# Site audit, baseline before the Tjori redesign (10 December 2026)

## Verdict: Fail

The shop itself works. Every step of the buying journey worked on the local copy, and the live site is fast and stable (LCP 0.7–2.8 s, CLS 0–0.03 on a throttled phone). axe-core finds no serious or critical violations on any page.

It fails for three reasons:
- **Accessibility blocker.** The home hero (and the same banner on the section pages) moves on by itself every 5 s. It has no pause control, does not stop on hover or focus, and keeps going under reduced motion (WCAG 2.2.2, Level A).
- **Truth rule.** The FAQ states shelf lives that contradict `src/data/catalog.ts`, plus claims that are not in `src/data/` at all.
- **Below the target.** The site misses DESIGN.md and owner decisions 2 and 3: wrong page colours, no Cormorant headings, and content pushed below the first screen by banners.

Counts: 1 blocker, 10 must fix, 13 should fix, 2 optional (26 issues). By owner: ui-designer 8, builder 5, owner 5, design-systems 4, ux-designer 4.

## What was reviewed, against what
- **Targets.**
  - Live https://telanganam-website.vercel.app, read-only: GET, scroll, hover, keyboard, browser-local bag and wishlist. No forms were submitted.
  - Local http://localhost:3000 for the shopping journey, with synthetic data only. The local orders TLG-261210-001UHM and TLG-261210-001GJD and the enquiry ENQ-261210-ZDJQ are test records.
- **Widths.**
  - 375, 768, 1366 and 1440 for all 22 pages: /, /events and its 3 subpages, /food, /handlooms, /gifts, /shop, /shop/mutton-masala, /shop/ikat-silk-saree, /cart, /checkout, /order, /track, /wishlist, /book, /about, /faq, /contact, /refund-policy and a 404.
  - 320 as an extra check on 8 pages.
  - The bag drawer, footer, phone menu and search panel were checked on their own.
- **Against.** docs/references/ (README owner decisions 1–5, brand, tjori-direction, motion, interaction-patterns, accessibility), DESIGN.md, the brief's Preserve list, and the truth rules (`src/data/`).
- **Tools.**
  - Playwright 1.65 Chromium, headless, one browser at a time.
  - axe-core 4.14 (WCAG 2.0/2.1/2.2 A+AA plus best-practice) at 375 and 1366 on every page.
  - Contrast was computed by hand.
- **Scripts and raw data.** Scripts are in `qa/evidence/review-2026-12-10/scripts/` and raw data in `.../data/`.
- **Screenshots.**
  - `.../shots/live/<width>/<page>.jpg`: full page.
  - `.../shots/interact/`, `.../shots/live-2/`: viewport shots.
  - `.../shots/journey-375/`, `.../shots/journey-1366/`: local journey.
- **Independence.** I formed my own view first. The qa/ reports are cited only as corroboration: BUG-009 breadcrumbs, and the performance report's CLS 0.

### Environment notes (not site defects, but they limit what local runs can show)
- **Local CSS is missing.** The local dev server serves a stylesheet with **no `.ui-btn` rules** (0 matches; live has them). On localhost every button renders unstyled, and loading spinners render about 260px wide. Local screenshots are therefore valid for behaviour only; all visual judgements use the live site. Evidence: `data/local-env-notes.txt`, `shots/journey-375/11-checkout-errors.png`. Someone should restart the dev server (I did not; it is not mine). This may also affect `npm run qa:local`.
- **No receipt key.** There is no `.env*` file, so `ORDER_RECEIPT_SECRET` is unset locally. The confirmation page falls back to `/track?no=…`, so the sealed tracking link and the tax invoice could not be checked.

## Dimension summary
| # | Dimension | Result | Evidence and note |
|---|---|---|---|
| 1 | Visual hierarchy | ✗ | Section pages and search results start with a full 2:1 banner. At 1366 the h1 sits at 949px (first screen 900px), and the first search result at 1811px (`data/live-2.json`). Event enquiry CTA buried (#16). PDP buy action below the phone's first screen (#14). One primary per view holds everywhere (sweep `primaries`). |
| 2 | Spacing and whitespace | ✓ | Section bands 40px phone / 72px desktop (`BAND`). Gutters 16px phone, about 48px at 1440. Grid gap about 24px desktop. No sideways scroll at 320–1440 on any page. Cards are dense (chips + button + 2 text lines), which is below the "generous whitespace" in tjori-direction (#17). |
| 3 | Typography | ✗ | Only DM Sans loads (`fontsLoaded` on every page); Cormorant is absent (owner decision 2). The heading scale is inconsistent (#12). FAQ lines run to about 110 characters at 1366 (#21). |
| 4 | Cards | ✗ | Ratios are correct (food 1:1, handloom 4:5) and price and button line up across a row. But there are no Telugu names (none in data), descriptions are cut mid-phrase, chips are crowded, gift and artist photos are reused, and category tiles put white text on busy photos. Not yet the premium feel tjori-direction asks for (#17, #18, #20). |
| 5 | Buttons | ✓ | Only `ui-btn` variants are used in main. Heights are 44/48/52. Wording follows DESIGN.md (no Submit / Shop now / Proceed; amounts in labels: "Add to bag · ₹145", "Go to checkout · ₹12,695", "Place order · ₹12,695"). Hover changes colour only (rgb(255,255,255) → rgb(246,240,225), no transform). One wrapping label (#15). |
| 6 | Animations | ✗ | Fly-to-bag 560ms and badge pop 360ms, both transform/opacity and both removed under reduced motion (`data/motion-live.json`). CLS ≤ 0.029. But the hero keeps auto-advancing with a 1s fade under reduced motion (#2), and the card zoom and reveals from motion.md don't exist yet (#19). |
| 7 | Interaction states | ✗ | Works: focus-visible (2px ring, 2px offset, light ring on dark header), hover, loading ("Placing order…"), success ("Enquiry received… ENQ-…"), empty bag / checkout / wishlist, remove + Undo. Broken: after a failed checkout submit focus stays on the button and errors are off-screen (#3); booking errors are not tied to their fields (#4). Pressed and disabled were checked only in CSS (`.ui-btn:active` translateY 1px). |
| 8 | Accessibility | ✗ | axe: only `region` (header strip, every page), `heading-order` (/events/catering) and `landmark-unique` (/shop), all moderate. Manual: hero 2.2.2 failure (#1), field borders 1.69:1 (#5), error handling (#3, #4). Keyboard: skip link first; header order logical; bag drawer and phone menu trap focus (0/25 and 0/30 Tabs escaped), close on Escape and return focus; focus never hidden under the 65/134px pinned header on /checkout (40 Tabs). |
| 9 | Performance | ✓ | Live, 375, see the table below. LCP ≤ 2.5 s on every page except one home run (2.75 s); CLS 0–0.029; 0.46–1.14 MB per page. |
| 10 | Shopping functionality | ✓ | All local steps passed (see the checklist). Sealed tracking link, tax invoice, Razorpay and UPI were not checkable (no keys). |

### Performance (live)
Method:
- Playwright Chromium at 375×812, DPR 2.
- CDP throttling: 1.6 Mbps down, 150 ms RTT, CPU 4× slower. Cache off, fresh context, 2 runs per page.
- LCP and CLS from PerformanceObserver; CLS measured after one full scroll.
- Transfer from CDP `encodedDataLength`, including images lazy-loaded during the scroll.
- Lighthouse is not installed in node_modules (`npx lighthouse` wanted to download 13.8.0), so it was not run.

| Page | LCP (runs) | CLS | Total | Images | JS |
|---|---|---|---|---|---|
| / | 2.75 s / 1.42 s | 0 | 1,137 KB | 645 KB | 301 KB |
| /food | 1.88 / 1.85 s | 0 | 751 KB | 283 KB | 295 KB |
| /handlooms | 2.37 / 2.22 s | 0.029 / 0 | 601 KB | 134 KB | 294 KB |
| /gifts | 1.76 / 1.72 s | 0 | 569 KB | 104 KB | 294 KB |
| /events | 2.09 / 1.24 s | 0 | 566 KB | 102 KB | 290 KB |
| /shop | 1.78 / 2.14 s | 0 | 907 KB | 438 KB | 295 KB |
| /shop/mutton-masala | 1.51 / 1.51 s | 0 | 583 KB | 110 KB | 294 KB |
| /shop/ikat-silk-saree | 1.43 / 1.42 s | 0 | 582 KB | 109 KB | 294 KB |
| /book | 0.68 / 0.72 s | 0 | 462 KB | 17 KB | 285 KB |
| /checkout | 0.72 / 0.69 s | 0 | 494 KB | 17 KB | 300 KB |

On /handlooms, a 0.029 shift came from a `P.text-[15px]` inside `div.mt-6` (run 1 only). No image is over 80 KB.

### Shopping journey checklist (local, 375; plus one order at 1366)
- ✓ Browse /food: 12 cards with "Add to bag:" labels.
- ✓ Pack size: 3 radios. 250 g gets `aria-checked=true` and the price changes to ₹330.
- ✓ Add to bag:
  - the drawer opens with focus on Close;
  - the header says "Open shopping bag, 1 item";
  - the polite status says "Added 1 × Mutton Masala, 250 g, to your bag."
- ✓ Quantity +1: subtotal ₹330 → ₹660.
- ✓ Remove + Undo: "Removed Mutton Masala (250 g pack). Undo"; the line comes back after Undo.
- ✓ Wishlist: the heart's label flips Save ↔ Remove with `aria-pressed=true`, and /wishlist lists the saree.
- ✓ /cart:
  - step line "Bag → Delivery → Done";
  - free-delivery meter;
  - on the phone, a pinned "Go to checkout · ₹12,695" bar (live).
- ✓ Checkout empty submit is blocked. All 6 required fields get `aria-invalid` and `aria-describedby` with text plus icon ("Enter a 10-digit mobile number."). Focus behaviour fails (#3).
- ✓ PIN 500038 fills City "Hyderabad". The order is placed with "Place order · ₹739" (₹660 + ₹79 delivery, below the ₹999 threshold, which is correct). /order shows TLG-261210-001UHM. A second order at 1366 (PIN 500081, saree ₹3,200, free delivery) worked too.
- ✓ Tracking on the same device: number + mobile shows the order, "Placed / Packed / Shipped / Delivered" and the 24-hour payment note. With a wrong mobile or another device it says "No order with that number and mobile on this device…", which is correct without a receipt key.
- ✓ Invoice: "Proforma invoice (PDF)" opens /invoice?no=… with "Print or save as PDF". The tax invoice was not checked.
- ✓ Booking:
  - empty submit is blocked, with text errors;
  - a synthetic enquiry returns "Enquiry received. Your reference is ENQ-261210-ZDJQ…";
  - error wiring fails (#4).
- ✓ Search:
  - "masala" finds 6 products;
  - in the header panel, "xyzzyqq" shows "No products match… Try: Mutton Masala, Chicken Masala, Boti Masala" plus the four sections;
  - the /shop?q= results page dead-ends (#13).
- Console: dev-only warnings (#26). The live site had **zero** console errors on all 22 pages at 4 widths; the only exception is the expected 404 on the 404 page.

## Issues
| # | Severity | What's wrong | Where | Rule / criterion | What fixed looks like | Owner |
|---|---|---|---|---|---|---|
| 1 | blocker | The hero cross-fades every 5 s with no pause control and does not stop on hover or focus. After 6.5 s of hover it moved 1→2; with focus on its link it moved 2→4. When it moves, keyboard focus is left on a link inside a slide that is now `aria-hidden="true"`. The same component runs at the top of /food, /handlooms, /gifts and /shop. | / and the section pages, all widths. `src/components/home/HeroBanners.tsx:95-99` ("Nothing pauses the loop"). `data/interact-live.json` → hero; `shots/interact/hero-1366.png` | WCAG 2.2.2 (A); accessibility.md "Using"; interaction-patterns "Rails and carousels"; owner decision 4 | A discreet pause/play button (named, 44×44) on every auto-moving banner. It pauses while hovered or focused, and focus never sits inside an aria-hidden slide. | builder |
| 2 | must fix | Under `prefers-reduced-motion: reduce` the hero still auto-advances (0→1 in 6.5 s) and keeps a 1000ms fade. | `src/app/globals.css:229-231`; `data/interact-live.json` → reducedMotion | motion.md Rules: reduced motion keeps only fades of 150ms or less | Under reduced motion: no autoplay (or start paused) and a fade of 150ms or less. | builder |
| 3 | must fix | After an empty "Place order", focus stays on the button and nothing is announced. At 375 the button is at y≈1754 and the first error at y≈290, so the person sees nothing happen. | /checkout 375 (local). `shots/journey-375/11-checkout-errors.png`; `data/journey-local-375-part2.json` (`checkoutFocusAfterError: BUTTON`, no alert) | accessibility.md "Understanding" (errors announced); interaction-patterns Forms | Specify: move focus to the first invalid field (or an error summary that links to the fields), and announce "N details need fixing". | ux-designer |
| 4 | must fix | Booking form errors are shown as text, but `name`, `phone` and `service` get `aria-invalid` with **no** `aria-describedby`. Focus stays on "Send enquiry". | /book (and the catering form). `src/components/booking/BookingForm.tsx`; `data/journey-local-375-part2.json` → bookingDescribedBy | accessibility.md "errors in text, tied to the field (aria-describedby)"; DESIGN.md Forms | The same wiring as checkout: `FieldError` id referenced by `aria-describedby`, and focus moved to the first error. | builder |
| 5 | must fix | Text-field and select borders are rgba(56,37,28,0.26), about #CBC6C4, which is **1.69:1** on white and 1.67:1 on the #F4F4F4 panels. | All forms: /checkout, /book, /track, coupon, newsletter. `data/live-2.json` → checkout fields | accessibility.md "field borders 3:1"; WCAG 1.4.11 | A field border token of at least 3:1 against both the field and the panel. | design-systems |
| 6 | must fix | Banner-first pages push their own content below the first screen. At 1366 the h1 is at 949px on /food, /handlooms, /gifts and /shop; first products at 1147–1298px; first search result at **1811px**. At 375 the h1 is at 418px. | `shots/live-2/search-hit-1366-first-screen.png`, `shots/live/1366/food.jpg`, `data/live-2.json` | Brief emphasis (editorial, clear hierarchy); one clear primary per view | Section and search pages lead with their own title and products; any banner is short or below. The home hero is untouched. | ui-designer |
| 7 | must fix | The page canvas is #FFFFFF (`--bg`) and the bands are #F4F4F4 (`--surface-subtle`, `--surface-cream`). The home bands are white/grey/white/grey, not DESIGN's earth / cream / white / turmeric-tint composition. | Every page, `bodyBg rgb(255,255,255)` in `data/sweep-live.json`; `src/app/globals.css:12-16` | Owner decision 3; DESIGN.md Colour, Homepage composition 5–8 | Tokens: page #FCFAF8, cards #FFFFFF, with band colours defined from the palette. | design-systems |
| 8 | must fix | Only DM Sans loads. Cormorant Garamond is not loaded, and h1/h2 use `--font-display` = DM Sans. | Every page (`fontsLoaded: DM Sans`); `src/app/layout.tsx:2`, `globals.css:151` | Owner decision 2 | Cormorant Garamond self-hosted via next/font for large editorial headings only; DM Sans for the rest; Cinzel where it is used today. | design-systems |
| 9 | must fix | The FAQ contradicts the catalogue. It says Nuvvula Undalu and Sunnundalu "stay crisp for 25–30 days"; catalog.ts says 45 days and 35 days. The FAQ also hardcodes claims that are not in `src/data/`: "zero fillers or artificial colour" and "we confirm same-day" (a response guarantee). | /faq; `src/app/faq/page.tsx:16,20,36` vs `src/data/catalog.ts` (shelfLifeOrOrigin) | Truth rules (brand.md, README); DESIGN.md Event cards "do not invent response guarantees" | The owner confirms the facts; shelf life is read from catalog data; unconfirmed claims are removed. | owner |
| 10 | must fix | The live site shows marked gaps: "[FSSAI licence number to be confirmed]", "[Company name…]", "[Address…]" and consumer care on every food PDP, plus phone, email, hours, legal name, address and grievance officer on /contact. `SITE_CONFIG.whatsapp` is empty, so every "WhatsApp us" / "Order on WhatsApp" opens a copy-text preview instead of WhatsApp. | /shop/mutton-masala (`shots/live/375/shop_mutton-masala.jpg`), /contact (`shots/live/1366/contact.jpg`); `src/data/config.ts` | Truth rules (gaps correctly marked, but launch-blocking business facts) | The owner supplies the FSSAI licence, legal entity, address, contact details and WhatsApp number. | owner |
| 11 | must fix | header (owner decision needed: header is frozen). In the top strip, the free-delivery note overlaps the "Gifts" tab from 640 to 999px wide. | `shots/live-2/strip-820.png`; `data/live-2.json` → stripOverlap (640, 700, 768, 820, 900 overlap; 600 and 1000 fine) | accessibility.md "nothing cut off"; DESIGN.md Header | The note wraps under the tabs, or is shortened, at tablet widths. | owner |
| 12 | should fix | The heading scale is inconsistent. On the PDP the h2s are 14px ("Need help?"), 16px ("Product details") and 30px ("Customer reviews"). The PDP h1 is 32.8px at 1366, while section h1s are 48px. The /about h2s are 24px/500 next to 36px/600. | `data/sweep-live.json` headings; /shop/mutton-masala, /about | DESIGN.md typography; brief "editorial layouts" | One type scale (editorial h1/h2, functional h3/labels) applied the same way on every template. | ui-designer |
| 13 | should fix | A search with no match on the results page (/shop?q=xyzzyqq) only says "No products match… Try fewer filters or another word. Clear filters". There are no featured products and no four sections, unlike the header panel. | `shots/live-2/search-miss-375.png`, `-1366.png` | DESIGN.md Header: "A search with no match offers featured products and the four sections" | The results-page empty state reuses the header panel's suggestions and the section links. | ux-designer |
| 14 | should fix | On a phone the PDP's first screen ends at "Pack size: 100 g". The size chips, stock and Add to bag (y=1053) are below it, and the pinned purchase bar appears only after scrolling past the real button. | /shop/mutton-masala 375, `shots/interact/pdp-375-first-screen.png` | Hierarchy: one clear primary per view; DESIGN.md Product detail | Price, size and Add to bag reachable in the first phone screen (smaller gallery or tighter title block), with the bar never covering content. | ui-designer |
| 15 | should fix | "Add to bag · ₹12,500" breaks onto three lines ("Add to / bag · / ₹12,500") beside the quantity stepper at 375. | /shop/ikat-silk-saree 375, `shots/live/375/shop_ikat-silk-saree.jpg` | DESIGN.md Buttons (label 16px/600, fixed width states) | The label fits on one line, either with the stepper above the button on narrow phones or a shorter label pattern. | ui-designer |
| 16 | should fix | The event enquiry CTA is buried. On /events the only primary, "Send an enquiry", is the last thing on the page (y=1726 at 375). The home Events section has three secondary "Book …" buttons and no enquiry CTA. /events/artists has no primary at all. | `shots/live/375/events.jpg`, `shots/live/1366/home.jpg`, `shots/live/1366/events_artists.jpg` | DESIGN.md Homepage 5 "prominent enquiry CTA"; Buttons (primary = Plan an event / Send enquiry) | One visible "Plan an event" / "Send an enquiry" primary near the top of the events band and pages. | ui-designer |
| 17 | should fix | Product card details: descriptions are cut mid-phrase to one line ("Home-style mutton…"); name links are 19px tall; breadcrumb links are 24px tall (corroborates qa BUG-009); pack chips shrink to 42px wide at 320px; cards stack chips + button + two text lines tightly. | /food, /shop, home rails; `data/sweep-live.json` → small; `data/sweep-live320.json` | DESIGN.md "every control at least 44px"; tjori-direction 6 "calm product cards" | Card spec: whole card is one link (interaction-patterns), a short line that is not cut mid-phrase, chips at least 44px or a select, more air. | design-systems |
| 18 | should fix | Category tiles put the white section name over busy photos. The button position shifts when "Telanganam Kitchen" wraps (375, 768, 1366). There is no craft line and no "Explore" link. | Home "Shop by category", `shots/live/375/home.jpg`, `shots/live/1366/home.jpg` | tjori-direction 1 and 4; interaction-patterns Category card | Image, then name and one true craft line on calm space, a quiet "Explore" link, consistent alignment. | ui-designer |
| 19 | should fix | Motion gaps against motion.md: card hover only darkens the border (image `transform: none`), there is no second-image or zoom, and there are no section reveals. | `data/interact-live.json` → hover; `data/motion-live.json` → homeScroll | motion.md "What may move"; owner decision 5 | Card image zoom to 1.04 over 700ms (hover devices only); a one-time 12px fade-up reveal below the fold; reduced motion removes both. | ui-designer |
| 20 | should fix | Imagery reuse lowers the premium feel. The Dawath Masala Box uses the Mutton Masala photo; the Utsav Trunk uses the Ikat Dupatta photo, which also fills the Gifts band; the Sankranti box uses the Sakinalu photo. On /events/artists the dappu photo appears twice in four "Sample" cards. The silk saree's main photo is soft and blurred. | `shots/live/1366/home.jpg`, `shots/live/1366/gifts.jpg`, `shots/live/1366/events_artists.jpg`, `shots/live/1440/shop_ikat-silk-saree.jpg` | brand.md Imagery; tjori-direction 1 | Real, distinct photography per gift box, artist and saree (owner supplies). | owner |
| 21 | should fix | Line length on wide text runs to about 100–110 characters per line at 1366 (FAQ answers, policy text, 404 copy). | /faq, /refund-policy, 404 at 1366 (`maxMeasure` in `data/sweep-live.json`) | Typography readability (around 60–75 characters) | Text column capped at about 65ch. | ui-designer |
| 22 | should fix | axe `heading-order` on /events/catering (h1 → h3 "Dawath at home"). axe `landmark-unique` on /shop: the header search and the catalogue search are both unnamed `role="search"`. | `data/sweep-live.json` axe at 375 and 1366; `src/components/shop/ShopCatalogView.tsx:244` | accessibility.md "headings in order, landmarks" | Package names become h2 (or an h2 is added above them); the catalogue search gets `aria-label="Search this collection"`. | builder |
| 23 | should fix | header (owner decision needed: header is frozen). The top strip (`.section-switch-note` and the section tabs) sits outside every landmark: axe `region` on all 22 pages. | `src/components/layout/SiteHeader.tsx:93` | accessibility.md "landmarks" | The strip moves inside `<header>` (or a labelled `<nav>`). | owner |
| 24 | should fix | Section banners don't match their pages. /gifts opens with the generic home banner ("Telangana." / "Shop all"). The /food banner says "Sweets & Savouries / Shop sweets" on a page that also sells masalas. | `shots/live/1366/gifts.jpg`, `shots/live/1366/food.jpg` | Hierarchy; brand voice ("name the real thing") | Each section page's lead visual and words describe that section. | ux-designer |
| 25 | optional | The footer lists "Privacy policy" (Help) and "Privacy" (legal row) twice. "Our family" shows only Pakka Telangana, while brand.md also names Telangana Dhaba. | Footer, all pages, `shots/live/375/home.jpg` | brand.md family brands | One privacy link; Telangana Dhaba listed if the owner confirms a destination. | ux-designer |
| 26 | optional | The local dev console shows a hydration mismatch ("server rendered text didn't match the client") and Next 16 "`params`/`searchParams` accessed outside `<Suspense>`" on /shop/[slug]. Production showed no console errors. | `data/journey-local-375.json` → errors | Next.js rules (AGENTS.md) | The PDP's URL data is read inside Suspense; no time-dependent text is rendered on the server (batch dates). | builder |

## Not checked, and why
- **Lighthouse.** Not in node_modules, and `npx` would have to download it. I used the Playwright/CDP method above.
- **Payment and sealed links.** The sealed tracking link, tax invoice, Razorpay and UPI-link payment, and accounts need `ORDER_RECEIPT_SECRET` and payment keys, which the local server lacks.
- **Coupons and PIN edge cases.** Coupons, international checkout and the PIN code lookup beyond 500038/500081 were not exercised in this audit.
- **Local visuals.** The local dev server's CSS is missing `.ui-btn` (environment note), so local pages could not be judged visually.
- **Pressed and disabled states.** Checked in CSS only, not observed with a pointer.
- **Zoom, other browsers, assistive tech, dark mode.** 200% zoom was approximated by 320px width. Safari, Firefox, real devices, screen readers and dark mode were not covered.
- **Tjori.** tjori.com was not visited; tjori-direction says the ui-designer screenshots it.

## What works well
- **The buying flow is solid end to end:**
  - pack sizes are real radios with prices;
  - the bag drawer behaves as a proper dialog (focus in, trapped, Escape, focus returns, page scroll locked);
  - remove + Undo works;
  - a polite announcement plays on add;
  - amounts appear in the button labels;
  - the PIN fills the city;
  - delivery maths matches `src/data/config.ts` (₹79 under ₹999 in Hyderabad, free above).
- **The button system is applied consistently:** one primary per view on all 22 pages, 44px or larger, no banned wording, colour-only hover, a visible 2px focus ring with correct colours on the dark header.
- **Honesty on the page:** illustrative photos are labelled, artist listings are marked "Sample", and missing business facts are clearly bracketed rather than invented. No fake ratings, discounts or badges were found.
- **No sideways scroll** at 320–1440 on any page. Fields are 48px with 16px text.
- **Fast and stable:** LCP is mostly 1.2–2.4 s on a throttled phone, CLS is effectively 0, and no image is over 80 KB.
- **Reduced motion** is respected by fly-to-bag, badge pop and the drawers (0.01ms); only the hero ignores it.
