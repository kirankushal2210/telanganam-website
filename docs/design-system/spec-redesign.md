# Component spec: Tjori-inspired redesign

10 December 2026, **revised after checkpoint A and its re-review**
(`docs/reviews/2026-12-10-checkpoint-A.md` B-1 to B-9), the site audit
(`docs/reviews/2026-12-10-site-audit.md` #5, #7, #8, #11, #17, #23) and owner
decisions 6–14 (`docs/references/README.md`). **Revised again after the
batch 1 design review** (`review-designs-batch1-2026-12-10.md`, D1–D10;
P20, P21) and the **batch 2 design review**
(`review-designs-batch2-2026-12-10.md`, D11–D18; P22).

For the ui-designer (HTML designs at 375 / 768 / 1366) and, after sign-off,
the builders. Every part names the existing component or class first, with
its file. New pieces point to `proposals.md` (**P#**, all PROPOSED).
Doc/code clashes are in `drift.md` (**A#/B#/C#**). Token and component map:
`inventory.md`.

**Words:** this spec does not restate interface text. Every label, message
and heading comes from `docs/ux/copy.md` and is cited by its row ID (e.g.
HB-1, CT-4). **States:** every state in `docs/ux/states.md` has a component
in §16.

Paths are relative to `src/` unless they start with `docs/`. The header
(`components/layout/SiteHeader.tsx`) is frozen except the two top-strip
fixes in §0.1 (owner decision 10).

---

## 0. Rules for every screen

| Topic | Use | Source |
|---|---|---|
| Buttons | Only `Button` / `ButtonLink` / `buttonClasses` (`components/ui/Button.tsx`). Variants and use: DESIGN.md:65–77. **One `primary` per view.** Card actions `secondary sm`. No hand-made button classes. Labels 16px (chips 15px); never shrink a label or a hit area to fit. **Long labels may wrap** (e.g. "Ask about this saree on WhatsApp" at 320px): pass `className="whitespace-normal"`; no new variant. Loading and success labels keep sharing the grid cell, so width never jumps (review D10) | DESIGN.md:61–95 |
| Button sizes | `lg` 52 main commerce action and pinned bars; `md` 48 forms, sheets, second button; `sm` 44 cards, chips, quiet, danger; `icon` 44×44 | `globals.css:58–60` |
| Button states | Hover colour only, `(hover: hover)`, `--dur-fast` (P1); pressed 1px down + `--accent-pressed`; focus 2px `--focus-ring` offset 2; disabled via `aria-disabled` (grey, focusable); `loading` + `loadingLabel`; `success` + `successLabel`. No scaling or glow (owner decision 5) | `globals.css:484–690` |
| Words | From copy.md by ID. Wording rules DESIGN.md:90–95 | copy.md |
| Fields and selects | `.ui-field`, **48px, 16px text, for selects too** (DESIGN.md:33, drift B14). Border `--border-field` 3:1 (P12). Label above (`LABEL` = `grid min-w-0 gap-2 text-[15px] font-medium`, `checkout/page.tsx:85`), hint below, `FieldError` + `aria-invalid` + `aria-describedby` | `globals.css:701–728`, `components/ui/FieldError.tsx` |
| Fonts | DM Sans (`font-sans`, `font-display`) for all UI. `font-editorial` (Cormorant, P2) only for large editorial headings ≥28px. `font-mono` for order numbers and references. No Telugu on screens (owner decision 6). DM Sans heading sizes: `.type-commerce-h1` (product, bag, checkout h1), `.type-panel` 20px (panels, drawers, summaries, empty states), `.type-sub` 18px (drawer/sheet titles); `.type-eyebrow` (P2, review D2) | P2 |
| Colour | Canvas `--bg` #FCFAF8; **cards and form panels white** `--surface` + `--border` hairline (`.surface-card` per P3); sand `--surface-subtle` only for placeholders, skeletons, info notices, disabled fills; text `--text-primary` / `--text-muted`; terracotta only for the one main action and the saved heart; `--ink` for secondary and chip-on. No hex in components | P3 |
| Bands | Home: canvas → deep earth Events (`.band-deep`, P16) → cream Kitchen (`--surface-cream`) → white Handlooms (+ hairlines) → turmeric Gifts (`--turmeric-tint`) → canvas stories and trust | P3, DESIGN.md:40–47 |
| Radii | `--radius-button` 4, `--radius-card` 8, `--radius-editorial` 14. No 12/16px (drift B7) | `globals.css:52–54` |
| Shadows | None on cards. Dialogs and the consent card: `--scrim` only, no shadow (decided, drift A14). `--shadow-float` (P15, owner decision 14) only on controls on photos: card heart, rail arrows | DESIGN.md:33 |
| Layout | `.container-page` (1440, gutters 16/24/48) and `.section-y` **40px phone / 72px desktop** (P7). Long text max `--measure` **48ch** (P7, revised in the batch 2 review: 65ch measured 92–94 characters a line in DM Sans). No sideways scroll at 320px | DESIGN.md:33, P7 |
| Focus | Global ring (`globals.css:212–215`), never `--accent` (B8). Dark surfaces re-scope `--focus-ring` (`.site-footer`, `.band-deep`). Pinned bars never hide focus: **while a pinned bottom bar shows, set `scroll-padding-bottom` on `html` to the bar's height + `env(safe-area-inset-bottom)`** and remove it when the bar hides; the top is already covered by `scroll-margin-top: var(--header-h)` (review D6) | accessibility.md:18–20 |
| Motion | `transform`/`opacity` only; tokens P1; reduced motion removes movement. Bag feedback: `flyTo` (`lib/fly-to-bag.ts`), `.juice-pop`, `RollingNumber` | motion.md |
| Hover parity | Every hover effect also on keyboard focus; hover only under `(hover: hover)` | interaction-patterns.md:8–9 |
| Announcements | Bag changes and results in one polite `role="status"` | accessibility.md:37 |
| Truth | Facts from `data/` only; story facts limited to owner decision 7 | brand.md:37–41 |

### 0.1 Header top strip: the two approved fixes (owner decision 10)

Only `TopStrip` (`components/layout/SiteHeader.tsx:63–98`, rendered at
`:607` above the sticky `<header>`) changes. Nothing else in the header.

| Fix | Today | Spec |
|---|---|---|
| **#11 Note overlaps the Gifts tab at 640–999px** | Row is `flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6` (`:66`); from 640px the tabs (full labels, `sm:px-5`, `sm:flex-none`) and the one-line note sit side by side and collide until ~1000px | Let the row wrap **below `lg` only**: `sm:flex-row sm:max-lg:flex-wrap sm:items-center gap-x-6 gap-y-1`, and give the note `min-w-0`. Between 640 and 1023px the note drops under the tabs whenever both don't fit; from 1024px the row is exactly as today (re-review NB-7: wrapping at all widths grew the strip 60→82px between ~999 and 1366px). Text, size (`text-xs sm:text-[13px]`), colour (`.section-switch-note`, `globals.css:390–392`) and tabs (`.section-switch-tab`, 44px `h-11`) unchanged. Designer checks 640, 700, 768, 820, 900, 999, 1024 and 1366px: no overlap, no clipping, strip height unchanged from 1024px. Shortening the note is a copy change (UX), not proposed here |
| **#23 Strip outside every landmark** | Outer `<div className="section-switch">` (`:65`); the `nav aria-label="Sections"` (`:67`) is a landmark, but the free-delivery note isn't in one (axe `region`, every page) | Make the outer element a named region without moving it: `<section className="section-switch" aria-label="Shop sections and delivery">`. It stays outside the sticky `<header>` (moving it in would make it pin and change `--header-h`), so the pinned header and its height are unchanged. The inner `nav aria-label="Sections"` stays. Not a second `<header>`/banner (one banner per page) |

---

## 1. Home page (below the header) — `app/page.tsx`

Order fixed: hero → category cards → Events → Kitchen → Handlooms → Gifts
→ craft stories → trust. Section order from `CATEGORY_GROUPS`
(`data/sections.ts:177`). Headings: copy.md HM-1, HM-9, HM-15, HM-19,
HM-20, HM-23.

### 1.1 Hero banner
| Part | Use | Notes |
|---|---|---|
| Carousel | `HeroBanners` (`components/home/HeroBanners.tsx:74`) unchanged: 2:1, full width, 1000ms cross-fade every 5 s, swipe + arrow keys, `.banner-cta` span | Owner decision 4 |
| Pause / play | **P10**: `Button variant="icon" size="icon"`, ink circle, `PauseIcon` / `PlayIcon` (PROPOSED in `brand/Icons.tsx`); bottom right, `right` and `bottom` both `calc(2.25cqw + 12px)` with `container-type: inline-size` on the banner box (`HeroBanners.tsx:141`), i.e. measured from the banner's **width** on both axes, so it starts ≥12px inside the printed ikat border at 320–1920px (P10 table); two-tone focus ring (≥3:1 on every banner) | Accessible names **HB-1** (playing) / **HB-2** (paused); HB-3 tooltip optional; HB-4 no announcement. Only on banners with 2+ pictures |
| Focus on slides | Slide link ring `--accent` (`HeroBanners.tsx:155`) → `--focus-ring` (B8) | Builder |

### 1.2 Category cards
| Part | Use | Notes |
|---|---|---|
| Card | Collection card **P5** (generalised `EventTiles`, `components/home/EventTiles.tsx:8`) over `CATEGORY_GROUPS` | Text below the photo (audit #18, C2) |
| Ratio / grid | 4:5; 2 columns phone, 4 at ≥1024; gaps 12 / 24 | |
| Heading | HM-1, `.type-editorial-l` | |
| Craft line | HM-2 to HM-5, visible | |
| Cue | HM-6 to HM-8 via `buttonClasses({ variant: "quiet", size: "sm" })` span (or one "Explore {section}" wording for all four, allowed by HM-7 because the lines are visible) | Not a second link |
| Hover/focus | P4 zoom + hairline | |

### 1.3 Events band (deep earth)
| Part | Use | Notes |
|---|---|---|
| Band | `.band-deep` (P16) on `--surface-deep` | Light Events band = owner option (P3) |
| Heading + intro | HM-9 `.type-editorial-l`; intro HM-10, `--text-muted` (8.5:1 on the band) | |
| Enquiry CTA | One `ButtonLink primary md` near the heading ("Plan an event" / "Send an enquiry", existing labels HM-6 / EV-9) → `/book` | Audit #16, DESIGN.md:41. The band's one primary |
| Service cards | White cards (`--surface`, `--radius-editorial`, `data-page-theme="light"`), image 4:3 `.card-media`, title, line, `ButtonLink secondary md full` (existing "Book catering" etc.), `ButtonLink quiet` details (HM-11) | Two actions, so not a whole-card link; image zoom on card hover (P4) |

### 1.4 Kitchen band (cream)
`--surface-cream`. Heading + HM-12 intro. `CategoryTabs`
(`components/home/HomeShopShowcase.tsx:30`, tablist, "View all" HM-13) →
`ProductRow`. Empty: hide the band or HM-14 with a `ButtonLink quiet` to
`/food` (states.md:63).

### 1.5 Handlooms band (white)
`--surface` + `--border` top/bottom. HM-15 heading, craft note as a
`StoryBlock` (P6). Collections: 3 collection cards (P5) with HM-16 to HM-18
lines on ≥768; chips `buttonClasses({ variant: "chip", size: "sm" })` as
links on phones. Products `HomeProducts` → `ProductRow`, 4:5.

### 1.6 Gifts band (turmeric tint)
`--turmeric-tint`. 4 / 8 columns: image `--radius-editorial` + HM-19 +
line + `ButtonLink quiet` "View all gift boxes" beside `HomeProducts limit
3 columns 3`, shown as a **rail on phones and a 3-column grid from 768px
(P20, PROPOSED)**. Empty: show the band only with products (states.md:68).

### 1.7 Craft stories (owner decision 7)
Heading HM-23. Story cards (P5 at 3:2 with the HM-24 to HM-27 links as
cue) or `StoryBlock`s (P6). Facts only those in decision 7.

### 1.8 Trust row
Keep `page.tsx:324–341`: `CheckIcon` + fact; heading HM-20 made visible;
facts HM-21, HM-22.

---

## 2. Section / collection page — `/food`, `/handlooms`, `/gifts`, `/shop`
`ShopSectionPage` (`components/shop/ShopSectionPage.tsx:10`) →
`HeroBanners` → `CatalogView` (`components/shop/ShopCatalogView.tsx:123`).
**Banners (owner decision 11):** `/gifts` has no banner and opens on its
heading and gift boxes. The `/food`, `/handlooms` and `/shop` banners are
in scope (only the home banner is frozen): the ui-designer decides size
and position so the page's own h1 and products lead (site audit #6). P10's
pause button applies to any of them that keeps 2+ slides (`/food`,
`/shop`; `/handlooms` has 1 picture, so none); if a banner is cropped or
shortened, re-measure P10's inset against its printed border.
**Batch 1 design:** banners moved below the products, 2:1 at container
width (P10 inset holds). **Autoplay is with the owner (P21):** decision 4
covers the home banner only, so the recommendation is to remove these
banners or show one still picture below the products (no autoplay, no pause
button). Build nothing here until the owner picks.

| Part | Use | Notes |
|---|---|---|
| Header | `CollectionHeader` (`components/shop/CollectionHeader.tsx:10`): breadcrumb, h1 `.type-editorial-xl`, description max 60ch | Breadcrumb links 44px tall (§3 fix 3) |
| Collection row (optional) | P5 cards for sub-collections, linking to existing `?category=` / `?fabric=` URLs | No new routes |
| Search (all products) | Label SC-1 (visible, sentence case); `.ui-field` 48px; `aria-label` for the landmark per audit #22 (builder) | |
| Filters | `<fieldset>` + `Button variant="chip"` `aria-pressed`; group labels SC-2, SC-3, SC-4; option SC-5 | Chips 44px, border P12 |
| Count / Filter / Sort | Count `aria-live`; `Button secondary sm` SC-6; sort `select.ui-field` **48px** with visible label SC-7 | Sticky under `--header-h` on phones (`ShopCatalogView.tsx:293`) |
| Active filters | `Button chip` + `CloseIcon` + "Remove filter: X" `aria-label`; `Button quiet` "Clear all" | **No `aria-pressed`** on remove chips (it reads as a pressed toggle); show the "on" look with `.is-selected`. Today's code sets `aria-pressed={true}` (`ShopCatalogView.tsx:332, 346`): builder removes it (review D8) |
| Grid | `ProductGrid` → `ProductTile` (§3) | |
| Filter drawer | `FilterDrawer` (`ShopCatalogView.tsx:430`): bottom sheet, `--radius-editorial` top, `--scrim`, title SC-9, close `Button icon`, `Button primary lg full` "Show N products", **+ `Button quiet` SC-8** beside it | Slide up `--dur-slow` / out `--dur-base` (C3 open) |
| Empty | Message + SC-10 hint. **Search with no match:** `NoMatchSuggestions` (P18) = SC-11 "Try:" + 3 featured products (quiet 44px links) then the four section chips in mandatory order, + `Button secondary md` **SC-12** "Clear search". **Filter with no match:** SC-12 "Clear filters" only | Non-veg message kept. `SiteHeader.tsx` untouched (P18 renders the same data) |
| Bulk row | SC-13, `ButtonLink secondary md` | |

---

## 3. Product card — `ProductTile` (`components/shop/ProductRail.tsx:30`)

Keep the component and its logic. Site audit #17 fixes are numbered.

| Part | Use | Tokens / size | States |
|---|---|---|---|
| Card | `<article class="product-card">`, no box, no shadow, `flex-col` | text block `pt-4`, 8px between name / line / price (more air than today's `pt-3`, `mt-1`) | P4 hover/focus |
| **Fix 1: one link** | Wrap image + name + description in **one** `Link` to `/shop/{slug}` (today two links, `:90` and `:115`). The `h3` with the name sits inside it. Size chips, Add to bag and the heart stay outside the link | Link hit area = image + text block (≫ 44px), fixing the 19px name link | Focus ring around the whole link; underline the name on hover/focus |
| Image | `.card-media` ratio `imageRatioFor` (food/gifts 1:1, handloom 4:5) | `--radius-card`, sand placeholder | Zoom 1.04 / second photo (P4; no `gallery` data yet) |
| Wishlist | `WishlistButton variant="icon"` top right on the photo, outside the link; `--shadow-float` (P15) | 44×44; saved `--accent` filled heart. Name **WL-6**: always "Save {name} to wishlist", state in `aria-pressed` | Pop + fly to header heart; **WL-4** on save and **WL-5** text on remove (no Undo on cards) in the shared polite region (same as CD-2) |
| Stock badge | Existing span (`:101–109`), CD-4 words | `--radius-button`, 13px 600 | Real stock only |
| Veg mark | `VegMark compact` | | Only where `showsVegMark` |
| Name | DM Sans 16px 600, up to 2 lines | `--text-primary` | |
| **Fix 2: line not cut mid-phrase** | `product.shortDesc` with `line-clamp-2` (not `line-clamp-1`, `:119`) | 14px `--text-muted` | Clamp is a safety net only; the UX/data rule is that `shortDesc` fits 2 lines at 320px. Builder lists any that don't |
| Price | 17px 600 `tabular-nums` + per-100 g + `ApproxPrice` | | `aria-live` |
| **Fix 3: size control ≥44px** | ≤3 sizes: `Button chip role="radio" aria-checked`; >3: `select.ui-field` **48px**. Chips only when each chip can be ≥44px wide: in rails below 360px the card is one-up with a peek (`ProductRow` item `w-[80%] min-[360px]:w-[calc((100%-0.75rem)/2)]`, matching `ProductGrid`'s one column below 360px, `ProductRail.tsx:252`). **Label size (review D7):** chip labels stay **15px** at every width; a long label ("2.5 m silk-cotton", "6.2 m + box") may wrap to 2 lines inside the chip (`whitespace-normal`, line-height 1.15, chip grows taller, never narrower than 44px); if a label still doesn't fit on 2 lines, the card uses the 48px select instead of chips | chip sm 44px tall (min) | Today chips shrink to 42px at 320px (audit #17) |
| Action | `Button secondary sm full` CD-1 + `aria-label` "Add to bag: {name}, {size}" | | Loading "Checking stock…" (disabled, width kept); sold out (disabled, grey); unpriced → `Button whatsapp sm full` CD-3 |
| In bag | Ink stepper (`:168–200`), "Added" 1.5 s, `.juice-pop`, `flyTo(..., "bag")`; **announce CD-2** in a polite live region | 44px | + disabled at limit; CD-4 notice `role="status"` |

Breadcrumb fix (audit #17, all pages): the base rule
`nav[aria-label="Breadcrumb"] a { min-height: 24px }`
(`globals.css:339–343`) → `min-height: var(--btn-h-sm)` (44px), same
`inline-flex`.

Grid `ProductGrid`; rail `ProductRow` (native scroll + snap, arrows only
when scrollable, no autoplay).

---

## 4. Category / collection card — P5
Generalised `EventTiles` (`components/home/EventTiles.tsx:8`): one
`.media-card` link per card; image `.card-media` (4:5 / 4:3 / 1:1,
`--radius-card`, `alt=""`); title DM Sans 20px 600; craft line 15px
`--text-muted` (≤2 lines); cue span `buttonClasses({ variant: "quiet",
size: "sm" })`. Words: HM-2 to HM-8, HM-16 to HM-18, EV-9 tile links.
States: P4 hover/focus; image fallback = sand at the final ratio, text
below stays readable (states.md:61–62, 76–77). Focus `--focus-ring` (fixes
`EventTiles.tsx:27`). Dark `tone` inside `.band-deep`.

---

## 5. Story / editorial block — P6
`StoryBlock` (PROPOSED) two-up; story card = P5 at 3:2 with a "Read"-type
cue from HM-24 to HM-27. Image `--radius-editorial`; `.type-eyebrow`;
title `.type-editorial-m`/`-l`; body 17px/1.6, max 46ch; `ButtonLink
quiet`; `.ikat-rule` between blocks; image reveal once (P9). Replaces the
inline two-ups in `page.tsx:296–321`, `about/page.tsx:88–131`,
`events/festivals/page.tsx:27–50`, `events/catering/page.tsx:20–43`.

---

## 6. Product page — `app/shop/[slug]/page.tsx`

| Part | Use | Notes |
|---|---|---|
| Breadcrumb | Inline `nav` (`shop/[slug]/page.tsx:219–247`), 44px links | |
| Gallery | `ProductGallery` (`components/shop/ProductGallery.tsx:10`), sticky at `var(--header-h)` instead of `top-[150px]` (`:251`). **Keep its frame**: shorter on phones (food 4:3, handloom 1:1) and food 1:1 / handloom 4:5 from 640px (`ProductGallery.tsx:21–24`), `--radius-card` (`:29`) | Thumbnails `aria-current`; illustrative figcaption (`:257`); swap fade `--dur-base` |
| Title | h1 `.type-commerce-h1` = DM Sans clamp(2rem,2.4vw,2.25rem) (`:274`) | Serif = owner option (P2) |
| Buy box | `ProductDetailClient` (`components/shop/ProductDetailClient.tsx:25`) | Phone first screen and label wrap: audit #14, #15 (ui-designer layout) |
| Price | 36px 600, biggest in the box | |
| Size | `Button chip role="radio"` with price, 56px; legend PD-2; sold-out chip second line PD-3 | |
| Stock | Text + colour (PD-4 etc.) | Never colour alone |
| Quantity / Add / Buy now | Stepper 52px; `Button primary lg` (PD-5) with `RollingNumber`; `Button secondary lg full` Buy now | One primary |
| Save | `WishlistButton variant="text"` (quiet); saved label **PD-6**; **no `aria-pressed`** on this text button (visible text changes); WL-4 / WL-5 text in the polite region | |
| **Ask about this saree** (owner decision 9) | `Button variant="whatsapp" size="md"` + `MessageIcon`, **saree pages only**: today `ikat-silk-saree`, `ikat-cotton-saree`, `gadwal-saree` (`data/catalog.ts:678, 717, 756`); not dupattas (`:798`) or fabric (`:837`). There is no "saree" subType (`catalog.ts:7–14`), so the builder picks the test (e.g. slug ends in `-saree`, or a data flag). Below Save. Label **PD-9** (saree wording only), message **PD-10**, via the existing `dispatchWhatsApp` | Secondary route, so `whatsapp` (DESIGN.md:75); not full width |
| Facts | `PurchaseFacts` (`:302`): PD-7, PD-8; gift line PD-11 on gift boxes as an info notice (P17) | |
| Unpriced / bulk | `Button whatsapp md` "Ask price on WhatsApp"; bulk = `Button quiet` + glyph | |
| Details | `dl` rows (`shop/[slug]/page.tsx:286–312`) | |
| Help box | PD-12 heading, PD-13 link; info-notice styling (P17) | |
| Reviews | `ProductReviews`; sort select `.ui-field` 48px (B10/B14); error PD-15 with `Button quiet` "Try again"; empty PD-16; loading reserves ~120px | |
| Related | h2 `.type-editorial-l`; "View all" PD-14 as `ButtonLink variant="quiet"` (today hand-rolled, `:352`) | |
| Phone purchase bar | Existing (`ProductDetailClient.tsx:271–295`), `--dur-base` slide; page reserves space; `scroll-padding-bottom` while shown (§0 Focus) | Today: shows after scrolling past the main button (`:101`). Designer's UI-1 (shown whenever the main button is out of view, above or below) fits the system; it is a behaviour change for the **owner** |
| Withdrawn | Info notice (P17) with PD-1 and a `ButtonLink quiet` to the section | |

---

## 7. Bag drawer — `CartDrawer` (`components/shop/CartDrawer.tsx:39`)

| Part | Use | Notes |
|---|---|---|
| Shell | Side sheet ≤420px, `--scrim` (P11), dialog name BD-1 | `TRANSITION_SHEET` (C3 open); swipe, trap, Esc, return focus (existing) |
| Header | h2 + count (BD-2), `Button icon` close | |
| Meter | `FreeDeliveryMeter` | |
| Undo | `useUndoableRemove` (BN-2) | |
| Line | 80px image; name link; `Button danger` Remove; stepper 44px (`Button icon`); line total; `BagLineNotice` (BN-1, BN-2); **quantity announced BD-8** | |
| Subtotal | 24px `RollingNumber` + `ApproxPrice`; unpriced BD-5; excluded note BD-6 | |
| Note | BD-7 + shipping-policy link | |
| Actions | BD-9: `ButtonLink primary lg full`; `ButtonLink secondary md` + `Button whatsapp md` | One primary |
| Empty | §12 empty pattern; BD-2 title, BD-3 body, `ButtonLink primary md` + `ButtonLink quiet`, **+ BD-4 `ButtonLink quiet`** when the wishlist has items; icon tile `--radius-card` (not `rounded-xl`, `:270`) | |

---

## 8. Cart — `app/cart/page.tsx`

| Part | Use | Notes |
|---|---|---|
| Title row | h1 `.type-commerce-h1` (`:81`) + `Button danger` "Clear bag" (CT-7) | |
| **Clear bag confirm (CT-3 to CT-6)** | **Inline confirm** — the existing pattern from `TrackOrderClient.tsx:155–167`. Pressing Clear bag replaces it, in place, with a white panel (`.surface-card` per P3, `--radius-card`): heading CT-3 (h2, `tabIndex={-1}`, receives focus), body CT-3, `Button danger md` **CT-4** and `Button secondary md` **CT-5**. CT-5 or Escape closes the panel and returns focus to Clear bag. CT-4 empties the bag; focus moves to the empty-state heading and CT-6 is announced in the polite region | Replaces `window.confirm` (`:88`). *Option:* the same content as a modal using the WhatsApp dialog shell (§10.1); inline is recommended (no focus trap needed, matches cancel order) |
| Steps | `CheckoutSteps current="bag"`; hidden while empty | |
| Lines | As drawer; 112px images ≥640 | |
| Summary | White card (`--surface` + `--border`), sticky at `var(--header-h)` (not `top-[150px]`, `:205`); total 28px `RollingNumber`; unpriced CT-2; `ButtonLink primary lg full`; `Button whatsapp` | |
| Phone bar | `cart/page.tsx:266–276`: shown **whenever the summary's button is out of view** (`:50`), above or below; `scroll-padding-bottom` while shown (§0 Focus) | DESIGN.md:56 |
| Loading | Status line "Loading your bag…" (CT-7) in reserved space, or P8 skeleton (2 lines + summary) | |
| Empty | §12; body CT-1 | |

---

## 9. Checkout — `app/checkout/page.tsx`

| Part | Use | Notes |
|---|---|---|
| Title + steps | h1 `.type-commerce-h1` (`:436`) + `CheckoutSteps current="details"` (`:439`) | No serif |
| Form panel | `.surface-card` = **white** + hairline (P3); heading CO-3; required note CO-4; gift hint CO-5 as info notice (P17) | |
| Fields | `LABEL` + `.ui-field` via `field()` (`:425–431`); labels and hints CO-6 to CO-9, CO-13, CO-14 | 48px, 3:1 border |
| PIN | Lookup status in a live region; CO-10, CO-11, CO-12 via `FieldError` | |
| Area chips | `Button chip aria-pressed` (`:714`) | |
| Coupon | `.ui-field` + `Button secondary md` Apply (`:886`); CO-19. Not recognised = `FieldError` (red text + `AlertIcon`) + `aria-invalid`; applied = plain status line | DESIGN.md:57 |
| **Error summary (CO-15, CO-22)** | P17 error summary directly above Place order (`:784`). **No `role="alert"`**: on a failed submit focus moves to its heading (`tabIndex={-1}`), read once. Links per CO-22 ("{field label}: {error}"), each focusing its field with `scroll-margin-top: var(--header-h, 0px)`; updates as fields are fixed; button never disabled (audit #3) | Server errors keep the `role="alert"` form alert |
| Bag problems / price changed | Form alert with CO-16 (+ `ButtonLink quiet` Edit bag) / CO-17 (`Button secondary md` Refresh prices) | |
| Submit | `Button primary lg full loading` (CO-21) | One primary |
| Summary | White `aside` (`:808`), heading CO-18, `ButtonLink quiet` Edit bag; total 28px `RollingNumber`, **`font-display` stays DM Sans** (`:935`); on phones collapsed behind a P17 disclosure (native `<details>` allowed, P17/D4) | |
| Loading | **CO-1** status line with the form height reserved (or P8 skeleton) before the empty state can show | |
| Empty | CO-2 + `ButtonLink primary md` | |

---

## 10. Forms and dialogs

| Form | Component | Spec |
|---|---|---|
| Booking / enquiry | `BookingForm`, `CateringConfigurator` (`components/booking/`) | White `.surface-card`; labels BK-4 to BK-11; dish chips `Button chip aria-pressed` (BK-9); errors BK-12, BK-13 + focus to first error (P17 summary or first field); submit `Button primary md loading` (BK-17). **Success (owner decision 9):** the form is replaced by the success box (positive tint; focus moves to its heading, so **no `role="status"`**, P17, review D12) with BK-14 heading, BK-15 body and `Button quiet` **BK-16** that clears and restores the form. Package button (review D11): `Button chip md full`, visible text **EV-1** ("Choose {package name}" / "{package name} chosen") with the check icon when chosen; **no `aria-label`, no `aria-pressed`** (the text carries the state, like PD-6); EV-2 confirms. The card may show the chosen edge (P3, `is-chosen`). Guests prefilled only when empty (decision 9). **Catering page (owner decision 13):** the dishes show **once** (states.md Catering, Partial): the shortlist panel keeps the one `Button chip aria-pressed` picker (`CateringConfigurator.tsx:133–174`, hint EV-3), and the form shows the chosen dishes as a read-only summary under BK-9, not a second picker (today `showDishPicker`, `:187`); layout is the designer's. A chosen serving style is kept when a package is picked (states.md Catering, Package chosen; EV-2) |
| Review | `ReviewForm` (`components/reviews/ReviewForm.tsx`), `StarInput` | White panel (`--radius-card`, not `rounded-xl`); RV-4 as P17 error summary; dead ends RV-2, RV-3 get a form alert + one `ButtonLink primary md` (it is the screen's only action, as the §12 empty pattern; review D18); RV-5 links; submit `Button primary md loading` (RV-6) |
| Track | `TrackOrderClient` | Per-field errors TR-2, TR-3 with `FieldError`; hint TR-1; `Button primary md` "Track order" (TR-11), which becomes `Button secondary md` once an order is shown, so the result's own action (e.g. "Send return request") is the one primary (review D17). Link errors: form alert + `Button quiet` "Track with order number" |
| Return request (decision 9) | `TrackOrderClient.tsx:180–188` | Visible label TR-7, hint TR-8, required: TR-9 via `FieldError` + `aria-invalid`; submit `Button primary md`; success TR-10 in a positive-tint status box; body TR-6 |
| Newsletter (footer) | `NewsletterForm` | `.ui-field--inverse` + `FieldError tone="inverse"` (P13) with FT-4 and `aria-invalid`; **invalid border `--semantic-error-on-dark`** (P13, review D3; the default red is ~2.8:1 on the footer); `Button inverse md loading loadingLabel` **FT-5**; success FT-7 |
| Contact | `ContactWhatsApp` | `Button whatsappSolid` (CN-3); intro CN-1 |
| Common | Visible labels; checkbox rows 44px; `autoComplete`; nothing asked twice; on a failed submit focus goes to the summary or first invalid field | |

### 10.1 WhatsApp message dialog — `WhatsAppPreviewModal` (`components/layout/WhatsAppPreviewModal.tsx:10`)

| Part | Use | Notes |
|---|---|---|
| Shell | Existing: fixed overlay `role="dialog" aria-modal`, backdrop button → `--scrim` (P11; today `rgba(20,18,16,.45)`, `:65`), panel max-w-lg, `--radius-editorial`, panel fill `--surface` white (today `--bg`, `:73`), `TRANSITION_MODAL` 200ms (opacity + small rise; reduced motion = opacity only) | No shadow (decided, drift A14): the panel is separated by `--scrim` and its `--border` hairline; remove `shadow-[var(--shadow-sheet)]` (`:73`) |
| Name | Title **WA-1** as the dialog's heading, wired with `aria-labelledby` (today a fixed `aria-label`, `:55`, and an h3) | |
| Instruction | **WA-2** (only while the number is blank), 14px `--text-muted` | |
| **Routes that work today** | **WA-6**, directly under WA-2: `ButtonLink variant="quiet"` links in a list: Track your order → `/track`; Send an enquiry → `/book` (with WA-6's one-line explanation); Go to checkout → `/checkout` **only when the bag has items**. Each link closes the dialog. Hidden, with WA-2, once the WhatsApp number is set | Quiet links, not a second primary |
| Message | `pre` in a white box with `--border` (`:110`), selectable | |
| Copy | `Button secondary md success successLabel` (**WA-5**); focused on open (existing) | |
| **Copy failed** | **WA-4** under the buttons with `FieldError` (red text + `AlertIcon`) in a `role="alert"` | Today silent (`:44–46`) |
| Close | `Button secondary md` **WA-3**, plus `Button icon` close (existing) | |
| Keyboard | Escape closes (existing, capture phase); **add Tab trap** like `CartDrawer.tsx:99–116`; focus returns to the opener (existing) | |
| Number set | No dialog: opens wa.me (states.md:302) | |

---

## 11. Order confirmation and track — `components/order/`

| Part | Use | Notes |
|---|---|---|
| Confirmation | `OrderConfirmedClient`: `.juice-burst` once; heading OC-1 (DM Sans); **OC-2 order number straight under it**, `font-mono` large, selectable; OC-3 "what happens next" | Tracking link is the hero (OC-4) |
| Actions | OC-9: `Button whatsapp md`; `Button secondary md success` "Copy tracking link"; `Button quiet` OC-6; `ButtonLink quiet` | If payment due: `Button primary lg loading` is the one primary |
| Status boxes | Info notice (P17) for OC-5 and the UPI-link note; failed payment in an `--accent-tint` box with `role="alert"` (OC-9); dismissed OC-8 | `--radius-card` (not `rounded-lg`) |
| Order view | `OrderView` white panels `--radius-card`; status steps drawn like `CheckoutSteps` (ink dots, hairlines); OV-1, OV-2, OV-3 | |
| Cancel | Inline confirm `Button danger md` + `Button secondary md` (TR-11); done TR-5 in a status line | |
| Return | §10 | |
| Container | Page container (P7) instead of 1180 (B6) | |

---

## 12. Empty, loading, error, success: patterns

| Pattern | Spec | Exists at |
|---|---|---|
| Empty panel | White panel `--radius-editorial` + `--border`; 48px icon tile sand `--radius-card`; h2 `.type-panel` (DM Sans 20px); one line `--text-muted`; one `ButtonLink primary md` + optional `ButtonLink quiet` | `cart/page.tsx:107–122`, `wishlist/page.tsx:57–77` |
| Empty in drawer | Same, no panel | `CartDrawer.tsx:268–286` |
| No results | Message + quiet section links + `Button secondary md` (SC-12) | `ShopCatalogView.tsx:362–382` |
| Status line (loading) | `role="status"` text in the content's reserved space; after 400ms add `Spinner` (`ui/Button.tsx:57`) | `cart/page.tsx:103`, `OrderConfirmedClient.tsx:33` |
| Skeleton | P8 (static, no pulse) | — |
| Button busy | `Button loading loadingLabel` | checkout, review, booking, newsletter, pay |
| Field error | `FieldError` + `aria-invalid` + `aria-describedby` | all forms |
| Error summary | P17 | — |
| Form alert | `role="alert"` box `--semantic-error-tint` + `AlertIcon` | `checkout/page.tsx:784–792` |
| Info notice | P17 (sand box, `--radius-card`); next step = `ButtonLink quiet` on its own line at 44px, or a plain inline text link (P17, D5). Also the product help box and checkout payment/abroad notes | `OrderView.tsx:28, 79` (restyle radius) |
| Success box | `--semantic-positive-tint`, `role="status"`, check icon | `BookingForm.tsx:414`, `ReviewForm.tsx:124` |
| Inline success | `Button success successLabel` | `OrderConfirmedClient.tsx:112` |
| Inline confirm | Panel + `Button danger md` + `Button secondary md`, both outcomes named | `TrackOrderClient.tsx:155–167` |
| Bag feedback | "Added" in place + fly + badge pop + status | `ProductRail.tsx:181–189`, `ProductDetailClient.tsx:245–249` |
| Line notice | `BagLineNotice` | `BagLineNotice.tsx:10` |
| Undo | `useUndoableRemove`, 5 s | `BagLineNotice.tsx:52` |
| Toggle | Card heart: one name (WL-6) + `aria-pressed`; product-page text button: label change (PD-6), no `aria-pressed`; hero button: label switch HB-1/HB-2 (P10) | `WishlistButton.tsx:27` |
| Disclosure | P17 (`Button quiet` + `aria-expanded`), or native `<details>/<summary>` with a 48px summary row for script-free expanders (D4) | — |
| Image fallback | Sand at the final ratio; text never on the image | `ProductRail.tsx:89` |
| Tag on photo | Stock-badge style span, 13px 600, 4.5:1 (e.g. artists "Sample": `--surface` fill + `--text-primary`, today 11px, `artists/page.tsx:47`) | `ProductRail.tsx:101–109` |
| Gap marker | `Fill` (`components/legal/PolicyPage.tsx:8`): `--accent-tint` + `--accent-text`, CN-2 | |
| Page error | `app/error.tsx`: h1 `.type-editorial-xl`, GL-2, `Button primary md` + `ButtonLink secondary md`, mono reference; offline variant GL-3 (builder to confirm feasibility) | |
| 404 | `app/not-found.tsx` + GL-1 section links (quiet, mandatory order) | |
| Global error | `app/global-error.tsx` keeps inline hex (no CSS loaded) | |

---

## 13. Footer — `SiteFooter` (`components/layout/SiteFooter.tsx:51`)
`.site-footer` scope (`globals.css:348–352`); `.logo-mark`; columns in
`CATEGORY_GROUPS` order with 44px links (FT-1, FT-2); Help drops the
duplicate privacy link (FT-8); **Our family adds "Telangana Dhaba" →
`/events/artists`** (owner decision 12, FT-9): a next/link `Link` with the
existing `LINK` class (`SiteFooter.tsx:15`), same tab, after the family
brands (`:101–105`); newsletter §10;
bottom row policies, `CookieSettingsLink`, `CurrencyPicker`, FT-6 note.
Optional story/FAQ band above the footer (P6). Dividers
`rgba(252,250,248,.16)` literal (low priority token).

---

## 14. Other in-scope pages

| Page | Use |
|---|---|
| `/events` + subpages | h1 `.type-editorial-xl`; P5 cards; two-up heroes → `StoryBlock variant="hero"` (P6, text 7 / image 5); package cards `.surface-card` (catering: `is-chosen` edge, P3), titles `.type-panel`; dish summary in the form = P17 info-notice box without icon; `.band-deep` allowed for one section of /events/festivals (P16); package buttons `ButtonLink secondary` (EV-4, EV-6, EV-7); one primary enquiry per view (audit #16); `EventsTrail`; artists sample note as info notice, "Sample" tag per §12, empty EV-8 |
| `/book` | `BookPageClient` + `BookingForm` (§10); loading BK-3 status line with reserved height; panel `--radius-card` (`book/page.tsx:67`) |
| `/wishlist` | Breadcrumb + h1 DM Sans + `ProductGrid` per section; intro WL-1; partial WL-2 info notice; empty §12 (WL-3). **Remove:** the card leaves; WL-5 status line with `Button quiet` Undo for 5 s (P19, the bag's undo pattern); focus to the next card's heart, else the previous, else the empty-state heading |
| `/review` | §10; loading RV-1 |
| `/about` | `StoryBlock`s, `.ikat-rule`; AB-1, AB-2; end buttons primary md + secondary md |
| `/faq` | h1 FQ-1 editorial; groups FQ-2 as h2 DM Sans 20px, in the order Events · Food · Handlooms · Delivery and payment (checkpoint A-3); expanders are the P17 **`Button` disclosure** inside an `h3` (first open, rest closed; not `<details>`, which drops the heading, review D16); question text 16px; answers `--measure`; FQ-15 closing |
| `/contact` | `PolicyPage` constants + `ContactWhatsApp`; gaps `Fill` |
| Policies | `PolicyPage` (760px column, `--measure`); gaps `Fill` |

---

## 15. Gaps the designer must not fill by invention
- Events band colour: deep earth by default, light is an owner option (P3).
- Drawer timing (C3); hero start-paused
  under reduced motion (Q11).
- Second product photos: none exist; design the hover, ship the zoom.
- Serif product page h1 (P2 option).
- Contact details, dispatch time, business details: shown as `Fill` gaps.

---

## 16. Every state in docs/ux/states.md → component

| Screen (states.md) | State | Component / pattern |
|---|---|---|
| Home | Banner playing / paused by person / paused on hover-focus / reduced motion / 1 picture / loading | P10 button (HB-1/HB-2; hidden with 1 picture); `HeroBanners` loading as today |
| | Category cards loading / image error | P5 card, sand placeholder at ratio, text below |
| | Kitchen empty | Hide band, or HM-14 + `ButtonLink quiet` |
| | Rails loading / sold out / low | `ProductTile` button "Checking stock…"; stock badge; disabled grey button |
| | Card add success / at limit | Bag feedback + CD-2 status; CD-4 notice |
| | Gifts empty | Band hidden |
| Events | Loading / image error | P5 card, reserved 4:3 |
| | Package chosen | Button text EV-1 "{package name} chosen" + check icon (no `aria-pressed`) + EV-2 status; card `is-chosen` edge (P3) |
| | Dish shortlist empty | Hint EV-3 |
| | Artists empty / sample | EV-8 empty panel (§12); info notice + "Sample" tag |
| Catalogue | Loading | Suspense fallback = same view (no skeleton) |
| | No match / non-veg | Search: P18 `NoMatchSuggestions` (SC-11) + SC-12; filters: SC-12; non-veg message |
| | Offline stock | Card button text; timeout is a builder question |
| | Success / filter drawer / search | Live count; `FilterDrawer` + SC-8; search field SC-1 |
| Product page | Not found | 404 (GL-1) |
| | Withdrawn | Info notice PD-1 + quiet link |
| | Stock loading / in / low / sold out / unpriced / at limit | Stock text line; disabled primary keeps 52px and width; PD-3 chip line; `Button whatsapp` |
| | Add / Buy now success | Status + drawer opens / navigate |
| | Reviews loading / error / empty / success | Status line (120px reserved); PD-15 + `Button quiet`; PD-16; reviews list |
| | Gallery image error | Sand at ratio |
| | Sticky bar | Phone purchase bar |
| Bag drawer | Empty | §12 + BD-4 |
| | Line sold out / too many / price changed / excluded / unpriced | `BagLineNotice`; BD-6 line; BD-5 |
| | Remove / quantity / free delivery | Undo; `RollingNumber` + BD-8 status; meter |
| Cart | Loading / empty / lines | Status line or P8; §12; `BagLineNotice` |
| | **Clear bag / cleared** | **Inline confirm (§8) CT-3 to CT-5; CT-6 status** |
| | Sticky bar | Phone bar |
| Checkout | Loading / empty | CO-1 status line (reserved) / §12-style CO-2 |
| | PIN looking up / found / not found / India Post down | Live status line; `FieldError` CO-10 / CO-11 |
| | Failed Place order / field errors | P17 error summary (CO-15, CO-22; no `role="alert"`, focus to its heading) + `FieldError` under each field |
| | Coupon / bag problems / sweets abroad / price changed | Coupon message under field; form alert CO-16 + quiet link; form alert; CO-17 button |
| | Placing / error / success / abroad | `Button loading`; form alert; navigate; info notice |
| Order | Loading / not found | Status line; §12-style panel + `ButtonLink` (OC-7) |
| | New (UPI) / online pay / failed / dismissed / unavailable / paid | OC-1–OC-3 layout; `Button primary lg loading`; accent-tint alert OC-9; OC-8 notice; info notice; positive status |
| | No tracking link / copy fails / revisit | Info notice OC-5; status line; heading as today |
| Track | Empty / loading | Form + TR-1 hint; status line |
| | Field errors / not on device / link errors | `FieldError` TR-2, TR-3; form alert TR-4; form alert + `ButtonLink quiet` |
| | Success (own / link only) | `OrderView`; info notice |
| | Cancel confirm / done | Inline confirm; TR-5 status |
| | Return request / window | §10 return form (TR-6 to TR-10) |
| | Awaiting payment / no courier | Info notice; OV-1 |
| Wishlist | Loading / empty / success / withdrawn / storage blocked | Status line; §12 (WL-3); grids; info notice WL-2; info notice (low priority) |
| | Remove on `/wishlist` | P19: WL-5 + Undo 5 s; focus rule (§14) |
| Wishlist heart (cards, product page) | Not saved / saving / saved / removing / storage blocked | Card: WL-6 name + `aria-pressed`, pop + fly, WL-4 / WL-5 in the shared polite region; product page: PD-6 text, no `aria-pressed`; storage blocked: info notice (low priority) |
| Review | Loading / no link / unknown product / not in order | Status line RV-1; form alert + `ButtonLink` RV-3 / RV-2 |
| | Field errors / sending / send error / success | P17 summary (RV-4) + `FieldError`; `Button loading`; form alert, text kept; success box |
| Book | Loading / empty | BK-3 status line with reserved height; form |
| | Field errors / sending / server error / saved on device only | `FieldError` + focus to first; `Button loading`; form alert; info notice + `Button whatsapp` |
| | Success | Success box replaces form; BK-14 to BK-16 |
| About / FAQ | Static / expanders | Reserved images; P17 disclosure |
| Contact / policies | Details missing | `Fill` gap marker |
| | WhatsApp with no number | §10.1 |
| Footer | Newsletter empty / invalid / sending / success / server | Field + `Button inverse`; `FieldError tone="inverse"` FT-4; FT-5; status; status, email kept |
| WhatsApp dialog | Number set / blank / copy failed | wa.me (no dialog); §10.1 with WA-1 to WA-3, WA-5, **WA-6 links**; WA-4 `FieldError` alert |
| 404 / error | 404 / page error / offline | §12 404 + GL-1; error page GL-2; GL-3 variant |
