# Drift: where the docs and the code disagree

Checked 10 December 2026 (revised after checkpoint A, its re-review, owner decisions 6–14, and the batch 1 and batch 2 design reviews) against DESIGN.md,
`src/app/globals.css`, `src/app/layout.tsx` and the in-scope components.
Both sides are given with file:line. Section A lists the five audit items the
owner has now **decided** (`docs/references/README.md`, "Owner decisions").
Sections B and C are **open**: the owner decides. My recommendation is
labelled as such; I have not changed either side.

---

## A. Decided by owner (10 December 2026, checkpoint 0)

| # | Topic | DESIGN.md / references say | Code does | Owner decision | What building needs |
|---|---|---|---|---|---|
| A1 | Reference brand | Two Brothers Organic Farms (`DESIGN.md:11`) | n/a | Tjori for visual direction; DESIGN.md commerce rules stay (README "Owner decisions" 1) | DESIGN.md:11 wording update (owner edits DESIGN.md) |
| A2 | Heading font | Cormorant Garamond for editorial headings (`DESIGN.md:29`) | Not loaded (`layout.tsx:2` imports Cinzel, DM_Sans, Inter only); `--font-display` = DM Sans (`globals.css:151`); comment says "DM Sans for headings" (`layout.tsx:16`) | Cormorant Garamond for **large editorial headings only**; DM Sans for everything else; Cinzel stays where used today (decision 2) | New `--font-editorial` token, not a change to `--font-display` (60 uses incl. checkout total). See proposals P2 |
| A3 | Page background | Warm off-white #FCFAF8 canvas, white cards (`DESIGN.md:26,29`) | `--bg` #ffffff (`globals.css:12`); `--surface-subtle` #f4f4f4 (14); theme-color #ffffff (`layout.tsx:49`); comment "white canvas … as on vellankifoods.com" (`globals.css:8–11`) | #FCFAF8 page, #FFFFFF cards (decision 3) | `--bg` change + re-tune `--surface-subtle`, `--surface-cream`, `--turmeric-tint` (grey #f4f4f4 is 1.06:1 on #FCFAF8, bands vanish). See P3 |
| A4 | Hero autoplay | "No auto-playing carousel by default" (`DESIGN.md:103`); pause needed (`accessibility.md:22–23`, `interaction-patterns.md:27–28`) | Cross-fades every 5 s (`HeroBanners.tsx:30, 95–99`); comment "Nothing pauses the loop" (`HeroBanners.tsx:11–14`) | Keep as is, add small discreet pause/play button, pause on hover/focus (decision 4) | P10. DESIGN.md:103 wording to note the exception |
| A5 | Motion | Transitions 150–200ms, colour-only buttons (`DESIGN.md:82–83,103`) | 500ms card zoom (`globals.css:788`), 1000ms hero fade, 240ms drawer | motion.md approved (decision 5) | Duration tokens P1; DESIGN.md:103 to point at motion.md |
| A6 | Telugu on screens | Noto Serif Telugu with `lang="te"` (`DESIGN.md:29`); Telugu name on cards (`DESIGN.md:53`); brief Preserve "Bilingual content" (`docs/briefs/2026-12-tjori-redesign.md:40`) | No Telugu on any screen since 7 Dec 2026 (no `lang="te"` in components; `Product.te` only in JSON-LD, `shop/[slug]/page.tsx:86`) | Telugu stays off screen; Telugu search keeps working (decision 6) | Nothing to build. P14 marked not needed. DESIGN.md:29, 53 wording to note it (owner edits) |
| A7 | Craft stories | Not in DESIGN.md; `tjori-direction.md:24–26, 33–34` | None | Yes, with four facts from the data (decision 7) | P6 story block; copy.md HM-23 to HM-27 |
| A8 | Shop by price | `tjori-direction.md:12, 42` (only with real bands) | None | Not this round (decision 8) | Nothing |
| A9 | Small behaviour fixes | — | `BookingForm.tsx:413–441`, `CateringConfigurator.tsx:83–92`, `TrackOrderClient.tsx:180–186`; no saree WhatsApp button | Approved (decision 9) | Spec §6, §10, §11 (existing variants only) |
| A10 | Header top strip | DESIGN.md:52 (header); accessibility.md landmarks | Note overlaps the Gifts tab at 640–999px; strip outside every landmark (`SiteHeader.tsx:63–98, 607`) | Fix both, nothing else in the header (decision 10) | Spec §0.1 |
| A11 | Section-page banners | DESIGN.md:39 covers the home banner; brief: "The home hero banner (pictures, frame and buttons) stays as it is" (`docs/briefs/2026-12-tjori-redesign.md:34`) | `ShopSectionPage.tsx:12,15` shows `SHOP_BANNERS` on /food, /handlooms, /gifts (the general home picture, `banners.ts:61`); /shop at `app/shop/page.tsx:17` | /gifts: no banner. Only the home banner is frozen; /food, /handlooms, /shop banners are in scope (decision 11) | Spec §2 (ui-designer layout, site audit #6); P10 scope note |
| A12 | Footer family brands | brand.md family brands: Pakka Telangana, Telangana Dhaba | Only brands with a website are listed (`SiteFooter.tsx:101`) | Add "Telangana Dhaba" → /events/artists (decision 12) | Spec §13 (FT-9) |
| A13 | Catering page | — | Dishes shown twice (`CateringConfigurator.tsx:133–174`, `:187`); a package overwrites serving style (`:83–92`) | Dish list once; chosen serving style kept (decision 13) | Spec §10 |
| A14 | Shadows | "No decorative drop shadows; overlays may use a restrained scrim" (`DESIGN.md:33`) | Literal shadows on heart (`WishlistButton.tsx:71`), rail arrows (`ProductRail.tsx:310`), consent card (`ConsentBanner.tsx:70`), dialog (`WhatsAppPreviewModal.tsx:73`), fly ghost (`fly-to-bag.ts:47`), unused `.juice-lift` (`globals.css:442`) | One `--shadow-float` token for controls on photos only (heart, rail arrows); cards flat (decision 14) | P15 approved. **Decided (owner, via Chief of Staff, per DESIGN.md:33):** the dialog and consent card use the scrim only, no shadow; `--shadow-sheet` (`globals.css:96`) then has no users. The fly-to-bag ghost is motion feedback, left as is |
| A15 | Confirmation burst length | "Nothing longer than 700ms except the hero cross-fade" (`motion.md:34`) | `.juice-burst i` 900ms after a 150ms delay (`globals.css:458`), on the order confirmation (`OrderConfirmedClient.tsx:82`) | Decided (via Chief of Staff, batch 2 review): bring it within 700ms, delay included | Builder: e.g. 560ms after 100ms; still once, still off under reduced motion (`globals.css:464`). P1 note |

Side effects of the decisions (still open):
- **A2a. Cinzel "stays where used today" but is used nowhere.** Loaded at
  `layout.tsx:20–28` and tokenised as `--font-inscription`
  (`globals.css:155`); no component uses `font-inscription` (grep of
  `src/`). The layout comment says it is "used only for the home hero brand
  line" (`layout.tsx:19`), which is now an image. Same for Inter /
  `--font-hero` (`layout.tsx:30–38`, `globals.css:154`). Neither is preloaded,
  so the cost is small. *Recommendation:* owner confirms whether to keep them
  loaded for future use or drop them at build time.
- **A3a. Dark brown theme.** The brown tokens (`globals.css:102–132`) still
  exist but `BROWN_THEME_PATHS` is empty (`src/lib/theme.ts:4`). With a warm
  #FCFAF8 canvas, the redesign can ignore it. *Recommendation:* leave in
  place; don't design for it.

---

## B. Open: DESIGN.md vs code

| # | Topic | DESIGN.md says | Code does | Screens affected | Recommendation |
|---|---|---|---|---|---|
| B1 | Telugu typography | — | — | — | **Moved to A6 (decided by owner, decision 6).** |
| B2 | Home band colours | Events "deep earth band" (`DESIGN.md:41`), Kitchen "cream band" (42), Handlooms "white editorial band" (43), Gifts "turmeric-tint band" (44) | Events: no band (`page.tsx:197`); Kitchen `--surface-cream` = grey #f4f4f4 (`page.tsx:238`, `globals.css:15`); Handlooms white + borders (`page.tsx:258`); Gifts `--surface-subtle` grey (`page.tsx:294`); `--turmeric-tint` is #f4f4f4 and unused (`globals.css:39`) | Home | P3 now specifies DESIGN.md's composition (deep earth via P16 → cream → white → turmeric-tint). A light Events band stays an owner option |
| B3 | Brand story on home | Item 9 "Brand story and Telangana heritage with family brand links" (`DESIGN.md:45`) | Not on home (`page.tsx` ends with trust row, 324–341); story is on /about | Home | Story block (P6) on home, true facts only |
| B4 | Cream colour | Original cream #F5EDD9 for small editorial accents (`DESIGN.md:29`) | `--surface-cream` #f4f4f4 (`globals.css:15`) | Home Kitchen band | Rename or re-value at build (P3) |
| B5 | Drop shadows | — | — | — | **Moved to A14 (decided by owner, decision 14).** |
| B6 | Container | One 1440px container, 24–48px desktop gutters, 16px phone (`DESIGN.md:33`) | Two: 1440 + `px-4 sm:px-6 lg:px-12` (`page.tsx:55` etc.) and 1180 + `px-4 sm:px-8` (events, book, about, error, 404, order, track: e.g. `events/page.tsx:20`, `error.tsx:26`, `TrackOrderClient.tsx:92`) | Events, book, about, order, track, error | One container token (P7); reading columns stay narrower inside it |
| B7 | Radii | 8px cards, 4px buttons, 14px editorial (`DESIGN.md:33`) | Off-scale `rounded-xl` 12px (`OrderView.tsx:61,148`, `ReviewForm.tsx:124,175`, `about/page.tsx:89`, `book/page.tsx:67`, `account/page.tsx:42,47`, events `catering:43`, `festivals:50`, `CartDrawer.tsx:270`), `rounded-2xl` 16px (`events/artists/page.tsx:42`), `rounded-lg` (8px, untokenised) in order/review | Order, review, account, about, events | Map 12/16px to `--radius-card` or `--radius-editorial` at build (builder) |
| B8 | Focus ring colour | `--focus-ring` 2px, 2px offset (`DESIGN.md:84`; `accessibility.md:19`) | Category tiles outline `--accent` (`page.tsx:155`); EventTiles `--accent` / `--turmeric` (`EventTiles.tsx:27`); hero ring-4 inset `--accent` (`HeroBanners.tsx:155`) | Home, events | Use `--focus-ring` everywhere (builder) |
| B9 | Button minimum | "Nothing smaller" than 44px (`DESIGN.md:79`) | Hero `.banner-cta` 22px on phones (`globals.css:834`), justified in comment (826–828: whole banner is the target, span is `aria-hidden`) | Hero | Owner kept hero as is (A4); record as an accepted exception in DESIGN.md |
| B10 | Field size | Fields 48px, 16px text (`DESIGN.md:33`) | Reviews sort select `h-10` (40px), `text-sm` (`ProductReviews.tsx:147`); newsletter field hand-rolled 48px (`NewsletterForm.tsx:74`, fine on size, not `.ui-field`) | Product page reviews, footer | Builder: `.ui-field`; P12 for the dark field |
| B11 | Breakpoints | 480, 768, 1024, 1280 (`DESIGN.md:33`) | Tailwind defaults (640/768/1024/1280) plus `min-[360px]` (`ProductRail.tsx:252`); no 480 | All | Update DESIGN.md to the code's set (recommend) |
| B12 | Motion durations | 150–200ms (`DESIGN.md:103`) | Tile zooms 200ms/1.03 (`EventTiles.tsx:38`), 300ms/1.04 (`page.tsx:167`), card 500ms/1.04 (`globals.css:788`); drawer 240ms (`motion.ts:4`) | Cards, drawers | Settled by A5 + P1 tokens |
| B13 | Category tile copy | Category discovery in order (`DESIGN.md:40`); buttonClasses span for tiles (`DESIGN.md:63`) | Craft line is `sr-only` (`page.tsx:178`), words over the photo with scrim | Home | See C2 |
| B14 | Select height | "Text fields and selects are 48px with 16px text" (`DESIGN.md:33`) | Card size select `min-h-11` 44px (`ProductRail.tsx:156`); sort select `h-11` 44px (`ShopCatalogView.tsx:318`); reviews sort `h-10` 40px (`ProductReviews.tsx:147`) | Collection page, every product card with 4+ sizes, product page reviews | Follow DESIGN.md: 48px (spec §2, §3, P12). Owner may instead accept 44px for compact selects; then DESIGN.md:33 changes |
| B15 | Checkbox / radio colour (`accent-color`) | "Terracotta is reserved for commerce actions and selected states" (`DESIGN.md:29`); spec §0 Colour keeps terracotta for the one main action and the saved heart, `--ink` for secondary and chip-on | `:root { accent-color: var(--accent) }` (`globals.css:781`): native checkboxes (e.g. checkout offers row) are terracotta. The batch 1 designs use `--ink` (`docs/designs/assets/telanganam.css:192`) | Checkout, any form with a checkbox | Owner decides. DESIGN.md's "selected states" allows terracotta; the spec's narrower rule favours `--ink`. *Recommendation:* `--ink` (calmer; keeps terracotta for the one action) |

## C. Open: references vs code (DESIGN.md silent)

| # | Topic | Reference says | Code does | Recommendation |
|---|---|---|---|---|
| C1 | Motion library | "No new animation libraries: CSS transitions, the Web Animations API, or the patterns already in fly-to-bag and RollingNumber" (`motion.md:40–41`) | `motion` ^14.14.0 is already a dependency (`package.json:38`) used by `CartDrawer.tsx:6–12` and `WhatsAppPreviewModal.tsx:4` via `MotionProvider` | Not a conflict ("no **new**"), but motion.md should list it as existing. Don't add new uses for simple reveals; CSS is enough |
| C2 | Category card | "Large image, section name, one true craft line, 'Explore' quiet link; whole card is the link" (`interaction-patterns.md:20–21`); "text on calm space beside or below, not crammed over" (`tjori-direction.md:21–22`) | Home tiles put name + button-styled span over a darkened square photo; craft line hidden (`page.tsx:170–181`). `EventTiles` already follows the reference (text below, line, underlined "Explore") | Use the EventTiles shape for category cards (P5) |
| C3 | Drawer timing | Drawers slide over `--dur-slow` 400ms, out faster (`motion.md:13,27`) | 240ms both ways (`motion.ts:3–6`, `CartDrawer.tsx:81,128`); filter sheet appears without animation (`ShopCatalogView.tsx:465`) | Owner approved motion.md, but 240ms already feels right for a swipeable sheet. Recommend 400ms in / 240ms out, or keep 240ms and amend motion.md |
| C4 | Reduced motion | Keep only "plain opacity fades of 150ms or less" (`motion.md:36–38`) | Hero fade stays 1000ms under reduced motion (`globals.css:228–230`) | Owner kept hero as is; motion.md to note the exception, or cut to 150ms |
| C5 | Hover focus parity | "Every hover effect has a focus equivalent" (`interaction-patterns.md:8–9`) | Card zoom on `:hover` only (`globals.css:790`); tiles `group-hover` only (`page.tsx:167`, `EventTiles.tsx:38`) | Add `:focus-within` / `group-focus-visible` (P4) |
| C6 | Product card link | "Whole cards are one link" (`interaction-patterns.md:11`) | Two links: image (`tabIndex=-1`, `aria-hidden`) and name (`ProductRail.tsx:90,115`); one in the tab order | Fine for keyboard and screen readers; pointer users get two hit areas. Accept |
| C7 | Second-photo reveal | Hover fades to a second photo if one exists (`tjori-direction.md:36–37`, `interaction-patterns.md:18`) | `Product.gallery` exists (`catalog.ts:36`) but no product has one | Spec it; it stays dormant until photos exist |
| C8 | Skeletons | "Loading reserves the final space (skeletons the shape of the content)" (`interaction-patterns.md:48–49`) | No skeletons; text-only loading (`OrderConfirmedClient.tsx:33`, `cart/page.tsx:103`, `ProductRail.tsx:224`) | P8 |
| C9 | Section spacing | 72px desktop, 40–48px phone (`tjori-direction.md:27–28`) vs DESIGN.md 40px phone (`DESIGN.md:33`) | `py-10 lg:py-[72px]` (40/72) (`page.tsx:94`) | Spec uses **40px**, which satisfies both (P7). 48px stays an owner option; no change to DESIGN.md needed |
| C10 | Field border contrast | "Icons, field borders and focus rings 3:1" (`accessibility.md:7–8`); DESIGN.md asks for AA contrast (`DESIGN.md:29`) | `.ui-field` and chips use `--border-strong` rgba(56,37,28,.26) (`globals.css:18, 705, 599`) = 1.69:1 on white, 1.67:1 on #FCFAF8; raised only under `prefers-contrast: more` (`globals.css:299`) | Raise field/chip borders to 3:1 (P12). Affects every form and filter today |

## D. Stale comments in code (low priority, builder)
- `globals.css:28` says terracotta "8.6:1 with white text"; measured 8.24:1.
- `globals.css:20,23` "6.2:1 on the canvas" for `--text-muted`: 6.43:1 on white, 6.17:1 on #FCFAF8.
- `globals.css:44` `--brand-line` "5:1 on white": measured 4.63:1 on white, 4.45:1 on #FCFAF8. Used only for star graphics (3:1 needed), so it passes. **Never use it for text** on the new canvas.
- `HeroBanners.tsx:11–14` "Nothing pauses the loop" will be wrong once P10 ships.
