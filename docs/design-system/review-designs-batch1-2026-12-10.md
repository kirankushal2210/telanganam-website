# Design-system review: UI designs, batch 1

10 December 2026 · checkpoint B, part 1 · design-systems

**Reviewed:** `docs/designs/home.html`, `collection.html`, `product.html`,
`bag.html`, `checkout.html`, `index.html`, and the batch 1 parts of
`docs/designs/assets/telanganam.css` (lines 1–806) and `telanganam.js`
(lines 1–651). Batch 2 additions were not reviewed.

**Checked against:** `spec-redesign.md` (§0, §0.1, §1–§9, §12, §16),
`proposals.md` P1–P19, `inventory.md`, `drift.md`, `DESIGN.md`,
`docs/references/` (owner decisions 1–14, motion.md,
interaction-patterns.md, accessibility.md), and the code (`src/app/globals.css`,
`src/components/`).

**Method:** I read the files, compared the token block and component CSS
line by line with `globals.css`, then opened every page in Playwright
(Chromium) at 320, 375, 640–1024 (strip only) and 1366px. I scrolled through
each page before measuring so the reveals fired. Measurements: horizontal
overflow, hit areas, field heights and borders, box-shadows, heading fonts,
button label sizes, primaries in view at each half-screen scroll, the P10
inset, the top-strip height and overlap, reduced motion, the drawer and sheet,
the pinned bars, and contrast on the bands. The scripts were scratch files
and are not kept.

**Severity:** **Must fix** means it breaks a DESIGN.md or accessibility rule,
or brings back a fixed audit item; fix before sign-off. **Should fix** means
a one-off or an inconsistency the builders would copy. **Minor** means a
nit, a prototype-only issue, or a note for builders.

**Counts:** 5 must fix · 7 should fix · 12 minor (ui-designer) · 10 spec
items (design-systems).

---

## What passes (measured)

- **Tokens:** the `:root` block (`telanganam.css:52–134`) matches
  `globals.css:5–97` value for value. The changed values are exactly P1
  (durations, `--ease-in-out`), P3 (`--bg` #fcfaf8, `--surface-subtle`
  #f3eee7, `--surface-cream` #f5edd9, `--turmeric-tint` #f8ecd0), P7
  (container, gutter 16/24/48, section-y 40/72, head gap 32/48, measure),
  P11 `--scrim`, P12 `--border-field`, P15 `--shadow-float`, and P2
  `--font-editorial`. `prefers-contrast: more` keeps today's override and
  adds `--border-field`. No token drift.
- **Buttons:** `.ui-btn` (`telanganam.css:269–349`) mirrors
  `globals.css:484–696`: the same variants, sizes (52/48/44/44×44), hover only
  under `(hover: hover)`, pressed 1px down plus `--accent-pressed` /
  `--beige`, grey `aria-disabled`, and loading and success sharing one grid
  cell. The only intended change is that chips use the P12 border.
- **One primary per view:** at 375 and 1366, no half-screen scroll position
  on any page shows two terracotta actions. The banner CTA, "Send an
  enquiry", "Add to bag · ₹", "Go to checkout · ₹", "Place order · ₹" and
  "Show N products" are each alone. Card actions are `secondary sm`.
- **Fields:** every `.ui-field` measures 48px tall (the textarea 76px) with
  16px text and border `rgba(56,37,28,.55)` (P12). Selects included (sort,
  reviews sort, country, state). Labels sit above, hints and `FieldError`
  below, with `aria-invalid` and `aria-describedby`.
- **Shadows:** the only non-inset shadows on any page are the card heart
  (`.heart-btn::before`) and the rail arrows, both `--shadow-float` (P15). The
  bag drawer, the filter sheet and the hero pause button have none. The scrim
  is `rgba(42,29,22,.4)` (P11).
- **Cards:** the product card has one link (image, name and line), with the
  heart, chips and button outside it (spec §3 fix 1). Lines clamp to 2
  (fix 2). Chips are 44px (fix 3). Hover zoom is 1.04 over `--dur-image` with
  a focus-within equivalent and a hairline change (P4). The P5 media card is
  `.media-card` → `.card-media` → 20px/600 title → 15px muted line → quiet
  sm cue span.
- **Motion:** drawer and sheet open with `translate` at 400ms ease-out and
  close at 240ms ease-in-out (the C3 recommended option). Reveals are 12px
  over `--dur-slow`, once, on card rows only. Under emulated
  `prefers-reduced-motion` the zoom stays at 1 and the fly-to-bag is
  skipped. The hero fade stays 1s, as in today's code (C4 still open).
- **Home banner (P10):** the pause button inset is 20.4px at 375 and 42.7px
  at 1366 on both axes, as in the P10 table. It is 44px with a 32/36px ink
  disc, no shadow, a two-tone focus ring, and HB-1/HB-2 swapped on press. The
  tooltip hides on Escape. Nothing else in the banner changed apart from the
  B8 ring fix.
- **Header §0.1:** the strip is a named `section`. From 640 to 999px the
  note wraps under the tabs (82px, no overlap or clipping at 640, 700, 768,
  820, 900 or 999). At 1024 and 1366 it is 60px, as today. The rest of the
  replica matches `SiteHeader.tsx` (64/76px rows; search 280/340px).
- **Bands:** primary on `.band-deep` is 5.01:1 for the label and 3.26:1 for
  the shape. The band's lede is 8.5:1. Muted text is 5.51:1 on cream and
  5.48:1 on turmeric (P3, P16).
- **Layout:** no horizontal overflow at 320 on any page.

---

## Must fix (ui-designer)

| # | Where | What's wrong | Correct component / token |
|---|---|---|---|
| M1 | Footer newsletter, every page, 375/1366. `telanganam.css:361` vs `:366`; `home.html:322` | When the email is invalid, `.ui-field[aria-invalid="true"]` (0,2,0) beats `.ui-field--inverse` (0,1,0). The live field gets a **#b42318 border on #241008** (measured `rgb(180,35,24)` after blur), about 2.8:1, below the 3:1 that accessibility.md:7 requires. The state sheet hides this with an inline `style="border-color:#f0a38f"` that the real footer doesn't have | Add `.ui-field--inverse[aria-invalid="true"] { border-color: var(--semantic-error-on-dark) }` and use the P13 token (#f0a38f, 8.97:1) in place of the hex in `.field-error--inverse` (`:373`). Remove the inline style. P13 needs this rule too (spec item D3) |
| M2 | `product.html:165` (gallery takes `p.ratio`), 375 | The phone gallery is 1:1 for food and 4:5 for handlooms. `ProductGallery.tsx:21–24` deliberately makes it **shorter on phones** (food 4:3, handloom 1:1, "so the name and price reach the first screen"). Measured at 375×812: the price starts at 888px and Add to bag at 1266px, so neither is on the first screen. Only the UI-1 bar shows them. This undoes part of the audit #14 fix | Keep `ProductGallery`'s phone frame (spec §6 Gallery: existing component; only the sticky offset changes). Ratios from 640px are unchanged |
| M3 | `bag.html:145`, /cart at 375 | The checkout bar shows only while the summary's button is still **below** the screen (`boundingClientRect.top > 0`). Once the person scrolls past it (into "More from Telanganam Kitchen") the bar goes and no checkout action is in view. Measured: bar on at y=0, off at 600, 1200, 1800 and 2400. DESIGN.md:56 says the bar pins "once the summary's own button scrolls away", and `cart/page.tsx:50` shows it whenever the button is out of view. The notes say "today's behaviour", but the code doesn't do this | Show the bar whenever the summary button is out of view, as `cart/page.tsx:50` does. This also matches UI-1 on the product page |
| M4 | `checkout.html:225`, coupon message | An unknown code shows red text with no icon in a `p role="status"`. DESIGN.md:57 says "an error is red text plus an alert icon under its field (`FieldError`)" | `FieldError` (`components/ui/FieldError.tsx`) with `AlertIcon`, tied by `aria-describedby` (already set). The success line stays a plain status |
| M5 | `telanganam.css:514` `.notice .ui-btn--quiet { min-height: 0; padding: 0; display: inline }`. Used by the withdrawn product (`product.html:168`) and any P17 notice with a next step | This removes the quiet button's 44px hit area. DESIGN.md:71 says quiet has a "44px hit area"; DESIGN.md:79 says "Nothing smaller" | Either put the `ButtonLink quiet` on its own line at 44px (P17: "optional `ButtonLink variant="quiet"` for the one next step"), or make it a plain text link inside the sentence (WCAG 2.5.8 inline exception) and don't use `.ui-btn` classes. Don't shrink `.ui-btn` |

## Should fix (ui-designer)

| # | Where | What's wrong | Correct component / token |
|---|---|---|---|
| S1 | Pinned bars: `product.html:207`, `bag.html:134`, 375 | Tabbing through related cards with the bar on leaves the focused card's lower part under the bar (measured: focus top at 546px and 537px, card bottom past the bar's top at 723px). accessibility.md:18–20 says focus is "never hidden behind ... bottom bars"; spec §0 Focus says the same | While the bar is on, set `scroll-padding-bottom` on `html` to the bar's height (about 76px plus safe area) so focused items scroll clear. See spec item D6 |
| S2 | `home.html:214–219`, Handlooms band, 375 and 1366 | No large textile photograph and no `StoryBlock`. The craft note is a `.lede` paragraph. Below 768px the band has no photo at all, because the collection cards are hidden and the chips take their place | Spec §1.5: "craft note as a `StoryBlock` (P6)", which is an image plus text. DESIGN.md:43: "large textile photograph, craft note". Use the P6 block (`.story-block`, `telanganam.css:473–481`) with a handloom photo above the collection row |
| S3 | `bag.html:12` `.cart-title h1`; `checkout.html:10` `.co h1` | Three definitions of the commerce h1. Product uses `.h-commerce` (clamp 2rem…2.25rem). Cart duplicates it inline. Checkout uses clamp(**1.875rem**…), so it is 30px at 375 against 32px on the others | `.h-commerce` (`telanganam.css:216`) on all three (spec §6, §8, §9: DM Sans h1) |
| S4 | `product.html:54` `.fill`; `:55` `.help`; `checkout.html:30` `.pay-box` and the abroad variant `:191` (inline white fill and border) | One-off copies of existing patterns. `.fill` duplicates `.gap-fill` (`telanganam.css:535`) with a hex fallback `#f6e6e1` and a different radius. `.help` and `.pay-box` duplicate the P17 info notice `.notice` (`:512`). The abroad note is a third version | One `Fill` (`components/legal/PolicyPage.tsx:8`, `rounded` = 4px, `--accent-tint` / `--accent-text`) and the P17 info notice for the help box, payment note and abroad note (spec §6 Help box, §9) |
| S5 | `home.html:235` story credit link (12px, 247×16); `product.html:188` help links ("Contact us", 73×18, standalone in its `li`) | Standalone links under 24px tall (WCAG 2.5.8) and far below DESIGN.md's 44px. Inline links inside sentences (privacy policy, How delivery works, How to report it) are fine | Make them 44px rows (`inline-flex; min-height: var(--btn-h-sm)`), the same way the breadcrumb was fixed in spec §3, or join them into a sentence |
| S6 | `telanganam.css:498` `.band-deep { color: #f6eade }`; `:636` hero slide ring `#fbf7ef`; `:652` `.hero-pause { --focus-ring: #25211e }`; `:373` `#f0a38f` | Hex values outside the header and footer replicas, each of which equals a token | `var(--text-primary)` (re-scoped by P16), `var(--on-ink)`, `var(--ink)`, and the P13 `--semantic-error-on-dark` |
| S7 | `checkout.html:177` phone order summary | The spec asks for the P17 disclosure (`Button quiet` + `aria-expanded`). The design uses native `<details>/<summary>` with its own 48px row style | Acceptable if the spec adopts it (see D4). Otherwise use `Button variant="quiet"` + `aria-expanded` + `aria-controls`. Until D4 is decided, keep it and mark it "pending D4" |

## Minor (ui-designer unless noted)

| # | Where | Note |
|---|---|---|
| m1 | `telanganam.css:614` (Remove 15px), `:616` (notice buttons 14px) | DESIGN.md:79 says button labels are 16px. Keep 16px; tighten the layout rather than shrinking the type |
| m2 | `telanganam.css:423–424` card chips 14px below 480px and for long labels | DESIGN.md:79 says chips are 15px. Needs a ruling first (D7) |
| m3 | `product.html:177` `<span aria-live aria-label="Quantity 1">` | `aria-label` on a generic span is ignored. Use visible text plus the polite status for the quantity |
| m4 | `telanganam.js:206` card stepper `aria-live` | Duplicates the shared polite region (`TG.announce`), so CD-2 is read twice. Spec §3: announce in the shared region only |
| m5 | `product.html:193–194` reviews loading and error lines | No `role="status"` (spec §12 status line) |
| m6 | `product.html:20` gallery `--radius-editorial` | `ProductGallery.tsx:29` uses `--radius-card`, and spec §6 doesn't change it. Keep `--radius-card`, or ask for it as a change |
| m7 | `checkout.html:41` summary thumbnails `--radius-button` | Bag thumbnails use `--radius-card` (`telanganam.css:605`). Use `--radius-card` (the designer's open question). The ratio stays square in a summary |
| m8 | `collection.html:17, 19, 29` legend, search and sort labels at 600 | `LABEL` is 15px **500** (spec §0, `.field` at `telanganam.css:369`). Legends may stay 600 as group headings; field labels should be 500 |
| m9 | `bag.html:110`, `checkout.html:172` | The spinner shows straight away. Spec §12: the status line first, the spinner only after 400ms |
| m10 | `telanganam.css:449–450` `.stepper` 44px with a 1px border | The icon buttons measure 44×42 (same as today's code). Make the outer box 46px or let the buttons cover the border, so each control is a full 44px |
| m11 | `telanganam.js:625` `setH()` | Runs before the header is rendered on collection, product, bag and checkout, so `--header-h` stays 64px at 1366 (the real header is 134px). The sticky gallery and summary offsets in the prototypes are wrong. This is a prototype bug only; builders use the runtime variable |
| m12 | `telanganam.css:537–538` `.ui-skeleton` radius `--radius-card`, `.sk-bar` 4px literal | P8 says `border-radius: inherit`. Use `--radius-button` for bars. Cosmetic |

## Spec items (design-systems: my own follow-ups)

| # | Topic | Finding | Action |
|---|---|---|---|
| D1 | Collection h1 size | P2's table puts "collection h1" under `.type-editorial-l` (proposals.md:114), but its `-xl` row and spec §2 say `.type-editorial-xl`. The design follows §2 (40px at 375, 63px at 1366) | Correct P2's `-l` row (remove "collection h1") |
| D2 | Unregistered type helpers | The designer added `.h-commerce`, `.h-panel`, `.h-sub` and `.eyebrow` (`telanganam.css:216–219`). P2 names `.type-eyebrow`. The helpers put values the spec already uses into code (product/cart/checkout h1 clamp(2rem,2.4vw,2.25rem); 20px panel heads, §12) | Add them to P2 as PROPOSED (`.type-commerce-h1`, `.type-panel`, `.type-sub`; keep `.type-eyebrow`), so the builders get one scale |
| D3 | P13 incomplete | P13 doesn't cover the inverse field's invalid border (cause of M1) | Add `.ui-field--inverse[aria-invalid="true"] { border-color: var(--semantic-error-on-dark) }` (8.97:1) |
| D4 | P17 disclosure | Native `<details>/<summary>` is accessible without JS and is what the checkout design uses | Recommend P17 allows `<details>` for page-level expanders (checkout summary, FAQ), with the summary row 48px, a chevron rotating over `--dur-fast`, and a focus ring on the summary. Keep `Button quiet aria-expanded` for JS-controlled panels |
| D5 | Info notice + next step | P17 says "optional `ButtonLink quiet`" but doesn't say whether it sits inline or on its own row (cause of M5) | State it: on its own row at 44px, or a plain inline text link |
| D6 | Pinned bars and focus | Spec §0 says "pinned bars never hide focus" but gives no method (cause of S1) | Add: while a bar shows, `scroll-padding-bottom` = bar height + safe area |
| D7 | Card size chips | Spec §3 fix 3 forces chips into tight cards. Long labels ("2.5 m silk-cotton", "6.2 m + box") don't fit at 15px, so the designer used 14px with wrapping | Owner of the ruling: me. Recommendation: keep 15px, allow 2-line wrapping (`is-long`) at 15px, and fall back to the 48px select when a label still doesn't fit |
| D8 | Active-filter chips | `aria-pressed="true"` together with "Remove filter: X" reads as a pressed toggle. Today's code does the same (`ShopCatalogView.tsx:332, 346`); spec §2 doesn't ask for it | Spec §2: remove chips are plain buttons with `.is-selected` styling and no `aria-pressed` (builder) |
| D9 | Unmapped motion literals | The 300ms meter (now `transform`, which is correct), 350ms roll, 560ms fly, 360ms pop, 260ms status fade and 100ms press are literals in both code and design | Leave them as they are (existing feedback patterns, all under 700ms); note in P1 that they are deliberate exceptions |
| D10 | Button wrapping | `.ui-btn--wrap` (`telanganam.css:349`), `.buy-row .ui-btn--primary`, and `.cart-sum .ui-btn { white-space: normal }`. "Ask about this saree on WhatsApp" needs to wrap at 320px. `Button.tsx` has no wrap option | No new variant: builders pass `className="whitespace-normal"`. Record in inventory that long labels may wrap, but loading and success labels must keep the width (the grid stack already does) |

**Drift noted, not yet in drift.md:** checkbox and radio `accent-color` is
`--ink` in the designs (`telanganam.css:192`) and `--accent` in the code
(`globals.css:781`). Spec §0 keeps terracotta for the main action and the
saved heart, which favours ink. The owner decides; I'll add it as B15 at the
next drift refresh.

---

## Designer proposals

**UI-1. Phone buy bar shown whenever Add to bag is off screen: fits, with
two conditions.** It reuses the existing pinned bar
(`ProductDetailClient.tsx:271–295`) with the same `primary lg` and PD-5
label. No new token or variant is needed. Measured: the bar and the main
button are never on screen together, so the one-primary rule holds. It
matches the cart rule in DESIGN.md:56 (M3 asks the cart to behave the same).
The label names the size, so adding without seeing the chips is honest.
Conditions: (1) keep `ProductGallery`'s shorter phone frame (M2), so the
price is on the first screen without relying on the bar; (2) add the
`scroll-padding-bottom` rule (S1, D6), because the bar is now present from
load and covers the bottom of the first screen. The rule change from "after
scrolling past" to "whenever out of view" is a behaviour change for the
owner.

**UI-3. Gift boxes as a scroll row on phones, grid from 768: fits.** It uses
`ProductRow` (native scroll, snap, peek, arrows only when scrollable) and
`ProductGrid` 3-up. The Kitchen and Handlooms bands are already rails on
phones, so the home page stays consistent, and it avoids a 2+1 orphan. Build
it as a layout prop on `HomeProducts`/`ProductRow` that switches at `md`, not
a new component. The design's `.rail--grid-md` CSS (`home.html:20–23`) shows
the intent. Watch-out: with three items the third is off screen on phones.
The peek shows there is more, which interaction-patterns.md accepts. I'll
record it as P20 (PROPOSED) in proposals.md.

**UI-4. Section banners below the products on /food, /handlooms and /shop:
the position fits, the autoplay doesn't.** Decision 11 lets the designer
place these banners, and putting them after the grid serves spec §2 ("h1 and
products lead"; at 1366 the products now start on the first screen). The
banner keeps its 2:1 shape at container width, so P10's container-unit
inset stays correct (measured 19.7px at 343 and 40.6px at 1270). Nothing
needs re-measuring. However, decision 4's autoplay exception covers the
**home** banner only. For other banners DESIGN.md:103 ("No auto-playing
carousel by default") and motion.md ("never decoration") apply. A carousel
that moves on its own at the foot of a shopping page adds movement and a
pause control in exchange for links the filters already offer ("Shop sweets",
"Shop masalas"). Recommendation for the owner: either remove these banners
(the designer's own option), or show one still picture per page with its
button, which needs no autoplay and no pause button. If the owner wants the
carousel kept, the P10 button as designed is correct.

---

## Owners

- **ui-designer:** M1–M5, S1–S7, m1–m12 (m2 after D7).
- **design-systems (me):** D1–D10, P20 for UI-3, drift B15. These are
  updates to `proposals.md`, `spec-redesign.md` and `drift.md`; none of them
  blocks the ui-designer's fixes except D7, which decides m2.
- **Owner:** UI-1 behaviour change, UI-4 (remove, or a single still
  picture), and accent-color B15.
