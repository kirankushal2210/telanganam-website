# Design system inventory

**Built from the code on 10 December 2026** (branch `qa-receipt-key`; refreshed the same day after checkpoint A and its re-review, and again after the batch 1 design review; `git diff -- src` still empty). The 59-vs-60 font-display count difference noted by the re-review is immaterial. The runtime `--header-h` (row below) is the offset the error summary links use (P17). Living
map of what exists today: tokens, components, CSS classes and patterns.
Rules live in `DESIGN.md`; this page says what the code actually does.
Where the two disagree, see `drift.md`. New things are in `proposals.md`.

Owner decisions of 10 December 2026 (`docs/references/README.md` → Owner
decisions) change some values below once built: page background becomes
#FCFAF8, Cormorant Garamond for large editorial headings, motion.md tokens,
hero pause button. Until built, the values below are what ships.

---

## 1. Tokens (`src/app/globals.css`)

### 1.1 Colour, light theme (`:root, [data-page-theme="light"]`, lines 5–97)

| Token | Value | Role (as used) | Line |
|---|---|---|---|
| `--bg` | #ffffff | Page canvas (body bg, drawer bg, sticky filter row) | 12 |
| `--surface` | #ffffff | Cards, fields, secondary button fill, bars | 13 |
| `--surface-subtle` | #f4f4f4 | Image placeholders, grey bands, `.surface-card`, disabled button fill, icon hover | 14 |
| `--surface-cream` | #f4f4f4 | Home Kitchen band (`page.tsx:238`). Named cream, is grey | 15 |
| `--surface-deep` | #2a1d16 | Defined; not used by any light-theme component | 16 |
| `--border` | rgba(56,37,28,.12) | Hairlines, dividers | 17 |
| `--border-strong` | rgba(56,37,28,.26) | Field borders, chip borders, stepper frame | 18 |
| `--text-primary` | #38251c | Default text (earth brown) | 22 |
| `--text-muted` | #6e5b4d | Secondary text; 6.43:1 on white, 6.17:1 on #FCFAF8 | 23 |
| `--text-secondary` | = `--text-muted` | Alias, still used widely | 24 |
| `--accent` | #8b3026 | Terracotta: primary button fill, selected heart, carets | 28 |
| `--accent-hover` | #74271f | Primary hover | 29 |
| `--accent-pressed` | #5e1f19 | Primary pressed | 64 |
| `--accent-tint` | #f7e9e6 | Failed-payment box, error-ish tints | 30 |
| `--accent-text` | #8b3026 | Terracotta text links on hover, "Only N left" | 31 |
| `--on-accent` | #ffffff | Text on primary | 63 |
| `--forest` | #354b35 | Forest green (overridden to #241008 inside `.site-footer`, `.brown-menu`) | 32 |
| `--forest-hover` | #2a3c2a | | 33 |
| `--forest-tint`, `--forest-tint-strong` | #e9f1e6, #d6e6d1 | Header menu panels | 34–35 |
| `--on-forest`, `--on-forest-muted` | #fcfaf8, #d9e2da | Text on footer / dark | 36–37 |
| `--turmeric` | #e4b65c | Highlight; `.juice-burst` diamonds | 38 |
| `--turmeric-tint` | #f4f4f4 | Defined; unused. Named turmeric, is grey | 39 |
| `--hero-text`, `--hero-highlight` | #38251c, #8b3026 | Defined; unused (old hero text) | 42–43 |
| `--brand-line` | #9a6c1c | Antique gold: star ratings (`Stars.tsx:22,29,75`), rating bars | 45 |
| `--semantic-positive` (+ `-hover`, `-tint`) | #1e7a4a, #17613a, #e8f4ec | "In stock", success boxes | 46–48 |
| `--semantic-error`, `--semantic-error-tint` | #b42318, #fdecea | Errors, danger buttons | 49–50 |
| `--whatsapp`, `--whatsapp-hover` | #1e7a4a, #17613a | WhatsApp glyph / solid fill | 67–68 |
| `--focus-ring` | #25211e | 2px focus outline (light ring set on dark surfaces) | 70 |
| `--logo` | #934e42 | Logo mask colour | 73 |
| `--ink`, `--ink-hover`, `--on-ink` | #25211e, #000, #fbf7ef | Secondary button border/text, card stepper fill, chip selected border | 78–80 |
| `--beige`, `--beige-soft` | #e7d9b2, #f6f0e1 | Secondary pressed; chip selected fill / secondary hover | 81–82 |
| `--shelf-*` (4) | greys | Defined; unused | 85–88 |
| `--craft-turmeric`, `--craft-maroon` | #e0a21b, #5a1018 | Only in `.ikat-hairline` (unused class) | 91–92 |

Dark brown theme `html[data-site-theme="brown"]` (lines 102–132) re-declares
these, but `BROWN_THEME_PATHS` is empty (`src/lib/theme.ts:4`), so no page
uses it today. Local re-scopes: `.site-footer` (348–352), `.top-band` header
(357–368, out of scope), `.top-band .light-pop` (374–383), `.brown-menu`
(812–824), `prefers-contrast: more` (296–302).

### 1.2 Shape, size, elevation

| Token | Value | Role | Line |
|---|---|---|---|
| `--radius-button` | 4px | Buttons, chips, steppers, fields | 52 |
| `--radius-card` | 8px | Product images, cards, summary boxes | 53 |
| `--radius-editorial` | 14px | Event service cards, empty-state panels, filter sheet top, WhatsApp modal | 54 |
| `--btn-h-lg` / `-md` / `-sm` | 52 / 48 / 44px | Button and field heights | 58–60 |
| `--btn-font-size`, `--btn-font-weight` | 1rem, 600 | Button label | 61–62 |
| `--shadow-sheet` | -12px 0 36px rgba(20,18,16,.14) | WhatsApp modal (`WhatsAppPreviewModal.tsx:73`) | 96 |
| `--header-h` | set at runtime | Pinned header height (`SiteHeader.tsx:585`); used by the sticky filter row (`ShopCatalogView.tsx:293`) | — |

### 1.3 Type (`@theme inline`, lines 144–158; fonts in `src/app/layout.tsx`)

| Token / utility | Value | Used |
|---|---|---|
| `--font-sans` / `font-sans` | DM Sans (`layout.tsx:40–44`) | Body and all UI |
| `--font-display` / `font-display` | **DM Sans** (line 151) | All h1/h2 (base layer 181–208); 60 class uses in 30 files outside admin (63 in 33 with admin), including checkout total (`checkout/page.tsx:935`) |
| `--font-mono` | system mono | Order numbers, AWB, GSTIN, references |
| `--font-hero` | SF Pro / Inter (`layout.tsx:33–38`) | Defined; no component uses it |
| `--font-inscription` | Cinzel (`layout.tsx:20–28`) | Defined; no component uses it |
| Colour utilities | `--color-ink`, `--color-ink-muted`, `--color-chilli`, `--color-leaf`, `--color-forest`, `--color-terracotta` | Lines 145–148, 156–157 |

Base type: body 16px / 1.55 (165–175). h1 line-height 1.08, −0.02em; h2
1.12, −0.015em; h3/h4 1.25 (194–237). No named type-scale tokens: sizes are
Tailwind utilities per screen (e.g. section heading
`text-[clamp(1.75rem,3.4vw,2.5rem)]`, `page.tsx:112`; collection h1
`text-4xl sm:text-5xl`, `CollectionHeader.tsx:39`).

### 1.4 Motion

| Token / value | Where | Use |
|---|---|---|
| `--ease-out` cubic-bezier(.22,1,.36,1) | globals.css:95 | Every CSS transition |
| `EASE_OUT`, `TRANSITION_SHEET` (240ms), `TRANSITION_MODAL` (200ms) | `src/lib/motion.ts:1–11` | Bag drawer, WhatsApp modal (via `motion/react`) |
| `MotionProvider` (LazyMotion, `reducedMotion="user"`) | `src/components/layout/MotionProvider.tsx` | Wraps the app (`layout.tsx:103`) |
| Global reduced-motion clamp | globals.css:217–231 | All durations → 0.01ms, except hero fade kept at 1000ms |
| No duration tokens | — | 150ms literal in `.ui-btn`/`.ui-field`; 500ms card zoom; 300ms / 200ms tile zooms (literal Tailwind) |
| Feedback literals (kept as literals, P1 note D9) | globals.css:511, 427–429, 410–426, 772, 807; `fly-to-bag.ts:71`; spinner 691 | Press 100ms, status fade 260ms, pop 360ms, roll 350ms, meter 300ms (animates `width` today), fly 560ms, spin 700ms |
| `accent-color` | globals.css:781 | `var(--accent)`: native checkboxes and radios are terracotta (drift B15) |

---

## 2. Components: `src/components/ui/`

### Button / ButtonLink / buttonClasses — `src/components/ui/Button.tsx`
- **Variants** (`ButtonVariant`, line 12): `primary`, `secondary`, `quiet`,
  `icon`, `whatsapp`, `whatsappSolid`, `danger`, `chip`, `inverse`.
- **Sizes** (`ButtonSize`, line 23): `lg` 52, `md` 48, `sm` 44, `icon` 44×44.
  Default size (line 37): `icon`→icon; `chip`/`quiet`/`danger`→sm; else md.
- **Props**: `variant`, `size`, `full`; `Button` adds `icon`, `iconAfter`,
  `loading`, `loadingLabel`, `success`, `successLabel`, `disabled` (rendered
  as `aria-disabled`, stays focusable, clicks ignored), `type` (default
  "button"). `ButtonLink` = next/link with `icon`/`iconAfter`.
  `buttonClasses({variant,size,full,className})` for a span inside a link.
- **States** (CSS `.ui-btn*`, globals.css 484–734): hover colour-only under
  `(hover: hover)` (623–652); pressed 1px down (514) + darker fill (544, 554);
  focus global ring (212); disabled grey (656–671); busy cursor (672);
  loading/success share one grid cell so width never changes (678–690);
  spinner 700ms (691).
- **Use**: per DESIGN.md → Buttons (lines 61–95). One `primary` per view.
- **Wrapping:** `.ui-btn` is `white-space: nowrap` (globals.css:502); there
  is no wrap prop. A long label that must wrap takes
  `className="whitespace-normal"` (spec §0, review D10); the loading and
  success stack keeps the width either way.

### FieldError — `src/components/ui/FieldError.tsx`
Red 14px text + `AlertIcon`, `id` for `aria-describedby`. Renders nothing
without children. Light surfaces only (red on the dark footer is 2.77:1).

### RollingNumber — `src/components/ui/RollingNumber.tsx`
Prop `value` (pre-formatted string), `className`. Digits roll 350ms
(globals.css 739–773); no roll on first render; real text once in `sr-only`.
Used: bag subtotal, Go to checkout label, free-delivery meter, product Add to
bag label, cart and checkout totals.

### Spinner — exported from `Button.tsx:57`.

### CSS-only pieces in globals.css
| Class | Lines | Used in |
|---|---|---|
| `.ui-field` | 701–728 | Every field/select (48px, 16px, ink on focus, red on `aria-invalid`). Border `--border-strong` is 1.69:1 (P12). Some selects override it to 44/40px (drift B14) |
| `.surface-card` | 267–269 | Checkout, booking, track, review, account, order panels |
| `.ikat-rule` | 306–311 | Home divider (`page.tsx:190`) |
| `.card-media` / `.product-card` zoom 1.04, 500ms | 786–793 | `ProductTile` |
| `.ship-meter` | 796–808 | `FreeDeliveryMeter` |
| `.juice-pop` | 410–426 | Badge, heart, card qty |
| `[role="status"]` fade-in 260ms | 427–429 | Every status message |
| `.juice-burst` | 446–467 | Order placed (`OrderConfirmedClient.tsx:82`) |
| `.banner-cta` | 829–854 | Hero banner button |
| `.logo-mark` | 135–142 | Header, footer |
| `.roll*` | 739–773 | `RollingNumber` |
| Unused today | — | `.ikat-hairline` (244), `.control-transition` (257), `.hero-enter` (272–294), `.juice-lift` (436–444) |

---

## 3. Feature components (in scope)

| Component | Path | What it is / props / states |
|---|---|---|
| `ProductTile` | `shop/ProductRail.tsx:30` | The product card. Props `product`, `className`, `priority`. Image (food/gifts 1:1, handloom 4:5 via `imageRatioFor`, line 28), wishlist heart, Sold out / Only N left badge, veg mark, name (h3, 2 lines), one-line desc, price + per-100 g + approx currency, size chips (≤3) or select, secondary `sm` Add to bag → ink stepper with "Added" then "N in bag", WhatsApp "Ask price" when unpriced, notice. States: loading ("Checking stock…"), sold out, low, at limit, unpriced. |
| `ProductGrid` | `shop/ProductRail.tsx:241` | `products`, `priorityCount`, `columns` 3\|4. 1 col <360, 2, md 3, xl 4; gap 12/32 → lg 24/48. |
| `ProductRow` | `shop/ProductRail.tsx:266` | Sideways rail, snap, arrows only when scrollable, `label`. No autoplay. |
| `WishlistButton`, `HeartIcon` | `shop/WishlistButton.tsx:27, 8` | `variant` icon (on photo) \| text (product page, quiet). `aria-pressed`, flies to header heart. |
| `CartDrawer` | `shop/CartDrawer.tsx:39` | Bag drawer: dialog, focus trap, Esc, focus return, swipe-to-close, free-delivery meter, undo-on-remove, rolling subtotal, primary lg Go to checkout, secondary + whatsapp md. Empty state. |
| `BagLineNotice`, `useUndoableRemove`, `atMax` | `shop/BagLineNotice.tsx:10, 52, 48` | Line problems (sold out, too many, price changed); Remove with 5 s Undo. |
| `FreeDeliveryMeter` | `shop/FreeDeliveryMeter.tsx:9` | `subtotal`; thresholds from `SITE_CONFIG`; progressbar. |
| `CheckoutSteps` | `shop/CheckoutSteps.tsx:10` | `current` bag\|details. Bag → Delivery → (Pay) → Done. |
| `CollectionHeader`, `Crumb` | `shop/CollectionHeader.tsx:10` | Breadcrumbs + h1 + description. |
| `CatalogView` / `ShopCatalogView` | `shop/ShopCatalogView.tsx:123, 116` | Collection page: URL filters as chips, sort select, sticky count/filter row on phones, active-filter chips (with `aria-pressed={true}`, `:332, 346`; spec §2 removes it, D8), empty state, bulk-quote row, phone `FilterDrawer` (bottom sheet, line 430). |
| `ShopSectionPage` | `shop/ShopSectionPage.tsx:10` | Section banner + catalog. |
| `ProductDetailClient` | `shop/ProductDetailClient.tsx:25` | Buy box: big price, size chips (radio), stock line, stepper + primary lg Add to bag · ₹, secondary lg Buy now, wishlist text, `PurchaseFacts`, phone purchase bar. |
| `ProductGallery` | `shop/ProductGallery.tsx:10` | Main photo + thumbnails (`aria-current`). Frame shorter on phones (food 4:3, handloom 1:1; from 640px food 1:1, handloom 4:5), `--radius-card` (`:21–29`). |
| `ApproxPrice`, `CurrencyPicker` | `shop/ApproxPrice.tsx:12, 29` | Approximate foreign currency. |
| `VegMark` | `shop/VegMark.tsx:7` | Veg / non-veg mark (hard-coded green/brown, line 20). |
| `HeroBanners` | `home/HeroBanners.tsx:74` | 2:1 cross-fade every 5 s (line 30), swipe + arrow keys, no pause. |
| `CategoryTabs`, `HomeProducts` | `home/HomeShopShowcase.tsx:30, 116` | Real tablist (arrows/Home/End) + "View all" quiet; home product rows. |
| `EventTiles`, `EventsTrail` | `home/EventTiles.tsx:8, 60` | 4:3 photo tiles with name, line, underlined "Explore …"; `tone` light\|dark, `headingLevel`. |
| `SiteFooter` | `layout/SiteFooter.tsx:51` | Dark brown footer, 44px links, newsletter, policies, currency. |
| `NewsletterForm` | `layout/NewsletterForm.tsx` | Hand-rolled dark field + `inverse` md button with loading. |
| `ConsentBanner`, `CookieSettingsLink` | `layout/ConsentBanner.tsx:41, 94` | Bottom card dialog, two secondary md buttons. |
| `WhatsAppPreviewModal` | `layout/WhatsAppPreviewModal.tsx:10` | Modal (motion/react, `TRANSITION_MODAL`): copy (`Button secondary md success`), Done, icon close; Escape + focus return, but no Tab trap; copy failure is silent (`:44–46`). Spec §10.1. |
| `BookingForm`, `CateringConfigurator`, `BookPageClient` | `booking/` | Enquiry form on `.surface-card`, `.ui-field`, `FieldError`, dish chips, success box. |
| `OrderConfirmedClient`, `OrderView`, `TrackOrderClient`, `InvoiceClient` | `order/` | Order placed (burst, copy link success, pay), order detail, track form, invoice. |
| `ProductReviews`, `ReviewForm`, `Stars`, `StarInput` | `reviews/` | Reviews list, filter, form. |
| `PolicyPage`, `H2`, `P`, `UL`, `LINK`, `Fill`; `ContactWhatsApp` | `legal/` | Policy layout (760px column) and class constants; Contact WhatsApp solid button. |
| `LoginClient`, `MyOrders`, `SignOutButton` | `account/` | Accounts (when on). |
| Icons | `brand/Icons.tsx` | `BagIcon, UserIcon, SearchIcon, CloseIcon, MenuIcon, PlusIcon, MinusIcon, CheckIcon, MessageIcon, AlertIcon, TrashIcon`. No pause/play, arrow or chevron icons (rail arrows are inline SVG, `ProductRail.tsx:329,336`). |
| `NavIcon`, `SubIcon` | `brand/NavIcons.tsx:19`, `brand/SubIcons.tsx:25` | Header/menu illustrations. |
| `IkatBand` | `brand/IkatBand.tsx:3` | Returns `null` (kept so pages compile). |

Out of scope: `SiteHeader.tsx` (except `TopStrip`, `SiteHeader.tsx:63–98`, for owner decision 10: spec §0.1), `src/components/admin`.

---

## 4. Patterns in use

| Pattern | Where | Notes |
|---|---|---|
| Container | `mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12` | Home (`page.tsx:55`), collection, product, cart, wishlist, footer |
| Narrow container | `mx-auto max-w-[1180px] px-4 sm:px-8` | Events pages, book, about, error, 404, order, track |
| Reading column | `max-w-[760px]` / `[960px]` | Policy pages, review, FAQ |
| Section band | `BAND = "py-10 lg:py-[72px]"` | `page.tsx:94`; `lg:pb-[72px]` literal on many pages |
| Section heading | `SectionHeading` (local fn) | `page.tsx:110–116`, not exported |
| Category tile | inline in `page.tsx:150–186` | Square photo, dark scrim, white name on photo, `buttonClasses` secondary span |
| Event service card | inline `page.tsx:208–233` | 4:3 photo, `--radius-editorial`, border, secondary md + quiet |
| Editorial two-up | Gifts column `page.tsx:296–321`; About `about/page.tsx:88–131`; festivals/catering hero | Inline each time |
| Trust row | `page.tsx:324–341` | Check icon + fact |
| Empty state | `CartDrawer.tsx:268–286`, `cart/page.tsx:107–122`, `wishlist/page.tsx:57–77`, `ShopCatalogView.tsx:362–382` | Icon tile + h2/h3 + one line + primary md + quiet |
| Loading | Text only: "Checking stock…", "Loading your order…" (`OrderConfirmedClient.tsx:33`), `role="status"` with `min-h-[70vh]` (`cart/page.tsx:103`) | No skeletons anywhere |
| Error page | `src/app/error.tsx`, `not-found.tsx`, `global-error.tsx` | primary md + secondary md |
| Form error | `FieldError` + `aria-invalid` + `aria-describedby` via `field()` helper (`checkout/page.tsx:425–431`); form-level `role="alert"` box (784–792) | |
| Submit | `Button primary lg full loading loadingLabel` (`checkout/page.tsx:795–805`) | |
| Success | `success`/`successLabel` (`OrderConfirmedClient.tsx:112`); positive-tint box (`BookingForm.tsx:414`) | |
| Undo on remove | `useUndoableRemove` | Drawer, cart |
| Pinned phone bar | `cart/page.tsx:266–276`, `ProductDetailClient.tsx:271–295` | IntersectionObserver; slides 200ms; page reserves space. Cart: shown whenever the summary button is out of view (`cart/page.tsx:50`); product: only after scrolling past the main button (`ProductDetailClient.tsx:101`). Neither sets `scroll-padding-bottom` today (spec §0 Focus, D6) |
| Fly to bag / wishlist | `src/lib/fly-to-bag.ts` (`flyTo`) | ProductTile, WishlistButton |
| Drawers | `CartDrawer` (side), `FilterDrawer` (bottom sheet) | Scrim `rgba(42,29,22,.4)` literal ×4 |
| Sticky desktop aside | `lg:sticky lg:top-[150px]` | `cart/page.tsx:205`, `shop/[slug]/page.tsx:251` (literal, not `--header-h`) |
| Card image zoom | `.card-media` 500ms/1.04; home tiles 300ms/1.04 (`page.tsx:167`); EventTiles 200ms/1.03 (`EventTiles.tsx:38`) | Three different timings |

## 5. Data that feeds design (read only)
- Section order: `CATEGORY_GROUPS` (`src/data/sections.ts:177`).
- Craft lines for collection cards: `CATEGORIES[].tagline` (`src/data/catalog.ts:59`, e.g. "Stone-ground in our own kitchen"), `SHOP_SECTIONS[].line` (`sections.ts:64`), `EVENT_PAGES[].line` (`sections.ts:17`).
- Second photo for hover: `Product.gallery?` (`catalog.ts:36`); **no product has one today**, so cards fall back to zoom.
- Telugu: `Product.te`, `SITE_CONFIG.brandTelugu` / `taglineTelugu` (`src/data/config.ts:3,5`); not rendered on any page (owner decision 6: stays off screen).
- `SITE_CONFIG.illustrativePhotos` (`config.ts:18`) = true.
