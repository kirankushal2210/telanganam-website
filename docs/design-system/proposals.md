# Proposals: what the system lacks for the Tjori-inspired redesign

10 December 2026, **revised after checkpoint A and its re-review** (NB-1 to NB-7) (docs/reviews/2026-12-10-checkpoint-A.md:
B-3, B-4, B-5, B-7, B-8, B-9) and owner decisions 6–9, then after the batch 1 design review (`review-designs-batch1-2026-12-10.md`, spec items D1–D10; P20 and P21 added), then after the batch 2 design review (`review-designs-batch2-2026-12-10.md`: P1, P2, P3, P6, P7, P16, P17 revised; P22 added). Every item is **PROPOSED**: nothing here is built or
agreed until the owner says so. Each one shows what I searched first and why
the existing pieces don't cover it. Values follow the owner decisions in
`docs/references/README.md` (serif editorial headings, #FCFAF8 canvas, hero
pause button, motion.md approved). Contrast ratios were calculated with the
WCAG formula. Only builders would write `src/` or `globals.css`; DESIGN.md
wording changes are for the owner to make.

Summary (priority order):

| # | Proposal | Why |
|---|---|---|
| P1 | Motion duration tokens | motion.md approved; no duration tokens exist |
| P2 | Editorial font + type scale | Owner chose serif headings; `--font-display` can't simply change |
| P3 | Warm canvas, white cards, band tints | Owner chose #FCFAF8 + white cards; current greys vanish on it |
| P4 | One card-hover behaviour (zoom / second photo / hairline) | Three different hovers today; no focus equivalent |
| P5 | Collection card (generalise `EventTiles`) | Category cards need image + name + craft line + Explore |
| P6 | Story block and story card | Editorial two-up built inline each time |
| P7 | Layout tokens: container, gutters, section spacing (40 / 72px) | Two containers, literal 72px everywhere |
| P8 | Skeleton loading | None exist |
| P9 | Section reveal | motion.md wants it; nothing exists |
| P10 | Hero pause / play button (clear of the printed border, two-tone ring) | Owner decision 4 |
| P11 | Scrim token | Same rgba literal 4 times |
| P12 | Field border that meets 3:1 | `--border-strong` fields are 1.69:1 |
| P13 | Field and error on the dark footer | Newsletter hand-rolls its field |
| P14 | ~~Telugu font token~~ **Not needed** (owner decision 6) | Telugu stays off screen |
| P15 | Float shadow token — **APPROVED** (owner decision 14) | Controls on photos only (heart, rail arrows) |
| P16 | Deep earth band scope (`.band-deep`) | DESIGN.md:41 Events band; no light-on-dark scope for page bands |
| P17 | Error summary, info notice and disclosure patterns | States in docs/ux/states.md need them; built from existing pieces |
| P18 | `NoMatchSuggestions` (search with no match) | SC-11 / audit #13; the header's block can't be reused (header frozen) |
| P19 | Wishlist undo on `/wishlist` | WL-5 approved as the existing undo pattern; `useUndoableRemove` is bag-only |
| P20 | Gift boxes: rail on phones, grid from 768 (designer's UI-3) | Avoids a 2 + 1 orphan; matches the Kitchen and Handlooms rails |
| P21 | Section banners on /food, /handlooms, /shop (designer's UI-4): **owner choice** | Placed below the products; autoplay isn't covered by owner decision 4 |
| P22 | Inline text link (`.text-link`) | Batch 2 has five hand-made inline link styles; P17 (D5) names the pattern but no class exists |

---

## P1. Motion duration tokens — PROPOSED
- **Need:** motion.md (approved) names `--dur-fast/base/slow/image` and
  `--ease-in-out`; the redesign's card zoom, reveals, drawers and image swap
  must share them.
- **Checked:** grep `dur-`, `duration`, `--ease` in `src/app/globals.css`:
  only `--ease-out` exists (line 95, same value as motion.md). Durations are
  literals: 150ms (`.ui-btn` 506–511, `.ui-field` 712), 500ms (`.card-media`
  788), 350ms (`.roll-ready` 772), 300ms (`.ship-meter` 807), Tailwind
  `duration-300`/`duration-200` (`page.tsx:167`, `EventTiles.tsx:38`), JS
  240/200ms (`src/lib/motion.ts:3–11`), 560ms (`fly-to-bag.ts:71`).
- **Why existing fails:** no shared names, so three card zooms already differ.
- **Values** (add to `:root`, next to `--ease-out`):
  ```
  --dur-fast: 150ms;   /* colour, button hover, focus, chips */
  --dur-base: 240ms;   /* scrims, second-photo fade, chip select, drawer out */
  --dur-slow: 400ms;   /* drawer in, section reveal */
  --dur-image: 700ms;  /* card image zoom */
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  ```
  Keep `--ease-out` as is. `TRANSITION_SHEET` in `src/lib/motion.ts` should
  mirror `--dur-base` (or `--dur-slow` in, per drift C3). Hero fade stays
  1000ms (owner kept hero as is).
- **Deliberate literals (review D9):** these existing feedback timings stay
  as literals, not tokens: button press translate 100ms (`globals.css:511`),
  status fade-in 260ms (`globals.css:427–429`), badge pop 360ms
  (`.juice-pop`), digit roll 350ms (`globals.css:772`), free-delivery meter
  300ms (`globals.css:807`; animate `transform: scaleX`, not `width`, when
  rebuilt), fly-to-bag 560ms (`fly-to-bag.ts:71`), spinner 700ms. All are
  under 700ms and all are covered by the reduced-motion rule.
  **Confirmation burst (batch 2 review, decided):** `.juice-burst i` runs
  900ms after a 150ms delay today (`globals.css:458`; the design copies it,
  `docs/designs/assets/telanganam.css:960`). It must finish within 700ms
  from the moment the page shows, delay included (motion.md:34), e.g.
  `animation: juiceBurst 560ms var(--ease-out) 100ms`. Still once, still
  removed under reduced motion (`globals.css:464`).
- **States / accessibility:** the global reduced-motion rule
  (`globals.css:217–231`) already zeroes durations; components that move
  (zoom, reveal, fly) must also drop the movement, not just the timing.
- **DESIGN.md:103 wording:** "Timings and easing come from the motion tokens
  in globals.css (see docs/references/motion.md). Buttons: colour only,
  `--dur-fast`."

## P2. Editorial font and type scale — PROPOSED
- **Need:** owner decision 2: Cormorant Garamond for **large editorial
  headings only**; DM Sans for everything else.
- **Checked:** `layout.tsx:2` (fonts loaded: Cinzel, DM Sans, Inter);
  `globals.css:151` (`--font-display` = DM Sans); grep `font-display` in
  `src/` (60 class uses in 30 files outside admin; 63 in 33 with admin;
  the review counted 62 in 32), including checkout total
  `checkout/page.tsx:935`, cart h1 `cart/page.tsx:81`, order and track h1s,
  wishlist group h2s). No type-scale tokens exist; sizes are per-screen
  utilities (`page.tsx:112`, `CollectionHeader.tsx:39`).
- **Why existing fails:** changing `--font-display` to serif would turn
  prices, totals and checkout headings serif. `--font-inscription` is Cinzel
  (capitals only), not a text serif.
- **Proposal:**
  - Font (site audit #8): add to `src/app/layout.tsx`, beside the existing
    `next/font/google` import (line 2), the same way DM Sans is set up
    (lines 40–44):
    ```ts
    import { Cinzel, Cormorant_Garamond, DM_Sans, Inter } from "next/font/google";

    // Cormorant Garamond: large editorial headings only (owner decision 2)
    const cormorant = Cormorant_Garamond({
      variable: "--font-cormorant",
      subsets: ["latin"],
      weight: ["500", "600"],
      display: "swap",
      // Not preloaded: the home banner picture must load first. Swap shows
      // the fallback serif at once.
      preload: false,
    });
    ```
    and add `${cormorant.variable}` to the `<html>` className (line 93).
    next/font self-hosts the files at build time (no CDN, no new
    dependency) and generates fallback metrics, so the swap doesn't shift
    layout. Builder reads `node_modules/next/dist/docs/` on next/font first
    (AGENTS.md). Cinzel and Inter stay loaded as today (decision 2; drift
    A2a notes neither is used).
  - Token, in `@theme inline` (`globals.css:144–158`), next to
    `--font-display` (line 151):
    `--font-editorial: var(--font-cormorant), Georgia, "Times New Roman", serif;`
    which gives the Tailwind utility `font-editorial`. `--font-display`
    stays DM Sans, so nothing changes until a heading opts in.
  - Scale (classes in `@layer components`, names PROPOSED):

    | Class | Size | Line height | Weight | Use |
    |---|---|---|---|---|
    | `.type-editorial-xl` | clamp(2.5rem, 4.6vw, 4rem) | 1.05 | 500 | Page h1 on editorial pages: section pages, events pages, about, FAQ, 404/error |
    | `.type-editorial-l` | clamp(2rem, 3.6vw, 3rem) | 1.1 | 500 | Home section headings (replaces `page.tsx:112` clamp); big page sections (product reviews, related products, "More from …"). Collection h1 is `-xl` (spec §2; corrected after review D1) |
    | `.type-editorial-m` | clamp(1.75rem, 2.4vw, 2.25rem) | 1.15 | 600 | Story block titles, editorial pull lines |
    | `.type-eyebrow` | 0.875rem DM Sans | 1.3 | 600, `--text-muted`, sentence case | Small label above an editorial heading |
    | `.type-commerce-h1` | DM Sans clamp(2rem, 2.4vw, 2.25rem) | 1.1 | 600, −0.02em | h1 on product, bag (`/cart`) and checkout pages (spec §6, §8, §9). One definition for all three (review S3) |
    | `.type-panel` | DM Sans 1.25rem (20px) | 1.25 | 600, letter-spacing 0 | h2 inside panels, drawers, summaries, empty states (spec §12) |
    | `.type-sub` | DM Sans 1.125rem (18px) | 1.3 | 600, letter-spacing 0 | Small functional headings: drawer title, filter sheet title, bulk row |

    **Card and panel titles (batch 2 review S3):** titles on white cards
    and panels (event service cards, catering package cards, festival
    package cards, artist cards, the dish shortlist panel, the about family
    columns, the review product name) use `.type-panel` (20px). There is no
    22px step; the designs' 22px copies fold into it.

    The last three are DM Sans and carry no editorial meaning; they exist so
    the commerce pages share one size each instead of per-page clamps. The
    designs call them `.h-commerce`, `.h-panel`, `.h-sub` and `.eyebrow`
    (`docs/designs/assets/telanganam.css:216–219`); builders use the names
    above (review D2).

    Letter-spacing 0 for all three serif sizes (override the base −0.02em on
    h1, `globals.css:196`).
  - **Floor: never below 28px.** Cormorant has a small x-height and thin
    strokes; under 28px use DM Sans. So card titles, product names, product
    page h1, bag, checkout, cart, order, track, forms, footer and all
    numbers stay DM Sans.
- **Accessibility:** `--text-primary` on #FCFAF8 is 13.91:1; 500 weight
  minimum keeps strokes legible. Swap + next/font's fallback metrics avoid
  layout shift.
- **Open option for owner:** product page h1 in serif (Tjori-like) or DM Sans
  (current, commerce). Recommend DM Sans.
- **DESIGN.md:29 wording:** "Cormorant Garamond (`font-editorial`) only for
  large editorial headings, 28px and up: page titles, home section headings,
  story titles. DM Sans for everything else, including product names,
  prices and checkout."

## P3. Warm canvas, white cards, band tints — PROPOSED
- **Need:** owner decision 3: #FCFAF8 page, **white #FFFFFF cards** (and
  DESIGN.md:29 "white lifts cards and form surfaces"); site audit #7: home
  bands should follow DESIGN.md's earth / cream / white / turmeric-tint
  composition (DESIGN.md:41–44).
- **Checked:** `globals.css:12–16, 39` (`--bg` #fff; `--surface-subtle`,
  `--surface-cream`, `--turmeric-tint` all #f4f4f4; `--surface-deep`
  #2a1d16 unused in light theme); `layout.tsx:49` theme-color;
  `.surface-card` (`globals.css:266–269`, a grey tone step with no border)
  used for checkout, booking, track, review, account and order panels;
  home bands (`page.tsx:197, 238, 258, 294`).
- **Why existing fails:** #f4f4f4 on #FCFAF8 is 1.06:1 and cool grey on a
  warm page; bands and placeholders disappear. `.surface-card` would stay
  grey, but owner decision 3 asks for white form and summary panels.
- **Values:**

  | Token / class | Now | Proposed | Checks |
  |---|---|---|---|
  | `--bg` | #ffffff | **#fcfaf8** | text 13.91:1, muted 6.17:1, terracotta text 7.91:1, error 6.31:1, positive 5.12:1 |
  | `--surface` | #ffffff | #ffffff (no change) | white card on canvas 1.04:1, so every card surface carries a `--border` hairline |
  | `.surface-card` | `background: var(--surface-subtle)` | **`background: var(--surface); border: 1px solid var(--border);`** | Form and summary panels are white cards (decision 3). Fields inside: white field on white panel, edge from P12 border (3.49:1) |
  | `--surface-subtle` | #f4f4f4 | **#f3eee7** (warm sand) | Only for: image placeholders, skeletons (P8), info notices (P17), disabled button fill, icon hover. Never a card or form panel. Muted text 5.57:1; terracotta 7.14:1 |
  | `--surface-cream` | #f4f4f4 | **#f5edd9** (DESIGN.md's cream) | Kitchen band. 1.12:1 vs canvas; text 12.42:1; muted 5.51:1 |
  | `--turmeric-tint` | #f4f4f4 | **#f8ecd0** | Gifts band. Text 12.35:1; muted 5.48:1 |
  | `--surface-deep` | #2a1d16 | no change | Events band via P16 |
  | theme-color light (`layout.tsx:49`) | #ffffff | #fcfaf8 | |

- **Home band composition** (DESIGN.md:40–47, audit #7), top to bottom:
  canvas (category cards) → **deep earth** Events (P16) → **cream**
  Kitchen → **white** Handlooms with `--border` top and bottom
  (`page.tsx:258`) → **turmeric-tint** Gifts → canvas (craft stories) →
  canvas (trust row). No two tinted bands touch. Product cards in the cream
  and turmeric bands sit on the tint with no box (as today); their image
  placeholders stay sand, which still reads on both tints (1.06–1.08:1 is
  fine for a placeholder that the photo covers).
  *Option for the owner:* a light Events band instead of deep earth
  (tjori-direction's calmer look). Default here follows DESIGN.md, which
  ranks higher in README's table.
- **Chosen card (batch 2 review, designer's UI-B2-2):** a white card that
  holds a choice (catering packages) may show the chosen state on the card
  itself with the chip's on-state edge: `border-color: var(--ink);
  box-shadow: inset 0 0 0 1px var(--ink)` (the same values as the chip,
  `globals.css` chip `aria-pressed` rule; inset, so not a shadow). It is a
  state of `.surface-card` (class `is-chosen`), not a new component. The
  button inside still carries the state in words (copy.md EV-1), so the
  edge is never the only cue. Cards that hold no choice (festival
  packages) are plain `.surface-card`.
- **Notes:** the header keeps its own colours (out of scope). The bag
  drawer body uses `--bg` (`CartDrawer.tsx:243`) and its header and footer
  strips `--surface`, so it reads as white strips on off-white; the
  WhatsApp dialog panel uses `--bg` (`WhatsAppPreviewModal.tsx:73`) and
  should move to `--surface` (it is a card).
- **DESIGN.md:26–29:** already says this; add the token names and "form
  panels are white cards with a hairline".

## P4. One card-hover behaviour — PROPOSED
- **Need:** premium product, collection and story cards with the motion.md
  hover: image zoom to 1.04 over `--dur-image`, or a fade to a second photo;
  hairline change, no shadow; text never moves; a focus equivalent.
- **Checked:** `.card-media` / `.product-card` (`globals.css:786–793`, 500ms,
  hover only); home tiles `group-hover:scale-[1.04]` 300ms (`page.tsx:167`)
  plus darker scrim (172); EventTiles `scale-[1.03]` 200ms
  (`EventTiles.tsx:38`); `.juice-lift` translate + shadow (436–444, unused).
- **Why existing fails:** three timings, hover only (fails
  `interaction-patterns.md:8–9`), and `.product-card` is product-only.
- **Proposal (extend the existing classes, no new names for the image):**
  ```
  .card-media { outline: 1px solid var(--border); outline-offset: -1px; }  /* hairline */
  .card-media img { transition: scale var(--dur-image) var(--ease-out),
                                opacity var(--dur-base) var(--ease-out); }
  @media (hover: hover) {
    :is(.product-card, .media-card):hover .card-media img { scale: 1.04; }
    :is(.product-card, .media-card):hover .card-media { outline-color: var(--border-strong); }
  }
  :is(.product-card, .media-card):focus-within .card-media img { scale: 1.04; }
  /* second photo, only when product.gallery[0] exists */
  .card-media [data-alt-photo] { opacity: 0; }
  @media (hover: hover) { .product-card:hover .card-media [data-alt-photo] { opacity: 1; } }
  .product-card:focus-within .card-media [data-alt-photo] { opacity: 1; }
  /* when an alt photo exists, it replaces the zoom */
  .card-media:has([data-alt-photo]) img { scale: 1 !important; }
  @media (prefers-reduced-motion: reduce) { .card-media img { scale: 1 !important; } }
  ```
  `.media-card` (PROPOSED class name) goes on the link of collection, event
  and story cards. Second photo: `Product.gallery?.[0]` (`catalog.ts:36`); no
  product has one today, so zoom is what ships.
- **Accessibility:** focus ring stays the global 2px `--focus-ring` on the
  link; hover adds nothing that isn't visible on focus; alt photo has
  `alt=""`.
- **DESIGN.md (Components, product card):** "Hover and keyboard focus zoom
  the photo to 1.04 (or show the second photo) with a hairline change; text
  and buttons don't move."

## P5. Collection card (generalise `EventTiles`) — PROPOSED
- **Need:** category and collection cards: large image, name, one true
  craft line, quiet "Explore" cue, whole card is the link
  (`interaction-patterns.md:20–21`, `tjori-direction.md:30–32`).
- **Checked:** home category tiles (inline, `page.tsx:150–186`: words over a
  darkened square, craft line `sr-only`); `EventTiles`
  (`home/EventTiles.tsx:8`: image, name, line, underlined "Explore …", text
  below the photo, `tone`, `headingLevel`); home event service cards
  (`page.tsx:208–233`, two buttons, so not a single-link card); handloom
  chips (`page.tsx:268–280`).
- **Why existing fails:** `EventTiles` has the right shape but reads only
  `EVENT_PAGES` and fixes the 4:3 ratio. The home tile pattern hides the
  craft line and puts text on the photo.
- **Proposal:** turn `EventTiles` into a general list by adding props
  (rather than a new component): `items: { href, image, title, line, cue }[]`
  (default `EVENT_PAGES`), `ratio: "4/5" | "4/3" | "1/1"` (default 4:3),
  `columns: 2 | 3 | 4`. Card = `.media-card` link → `.card-media` image
  (`--radius-card`) → title DM Sans 20px/600 (h2 or h3) → line 15px
  `--text-muted`, max 2 lines → cue span
  `buttonClasses({ variant: "quiet", size: "sm" })` with the cue from
  copy.md HM-6 to HM-8 ("Plan an event", "Shop the kitchen", "Shop
  handlooms", "Shop gifts"). Per HM-7, "Explore {section}" is allowed only
  when the craft lines HM-2 to HM-5 are visible; the designer picks one
  wording for all four. Collection cards use the HM-16 to HM-18 lines;
  story cards use HM-24 to HM-27 links. Data: `CATEGORY_GROUPS` (`sections.ts:177`) for the four sections;
  `CATEGORIES[].tagline` (`catalog.ts:59`) for kitchen/handloom collections;
  `SHOP_SECTIONS[].line` (`sections.ts:64`).
- **States:** default; hover/focus per P4; image loading = `--surface-subtle`
  placeholder at final ratio; no empty state (data is fixed).
- **Accessibility:** one link per card, accessible name = title + line +
  cue (fine; cue starts with a verb). Focus ring `--focus-ring` (fixes
  drift B8). Cue is a span, not a second link.
- **DESIGN.md:** add "Collection card" to Components: "image, name, one true
  craft line, Explore cue; whole card is one link; text below the image."

## P6. Story block and story card — PROPOSED
- **Need:** editorial two-up blocks and "craft stories" (`tjori-direction.md:24–26,33–34`); DESIGN.md:45 home brand story.
- **Checked:** gifts column (`page.tsx:296–321`), about two-up
  (`about/page.tsx:88–131`), festivals/catering hero two-up
  (`events/festivals/page.tsx:27–50`). All inline, each with its own radius
  (`rounded-xl` 12px, off scale) and spacing.
- **Why existing fails:** no shared component; inconsistent radii; no story
  card at all.
- **Proposal:**
  - `StoryBlock` (PROPOSED, `src/components/home/StoryBlock.tsx`): props
    `image`, `alt`, `eyebrow?`, `title`, `body` (2–3 sentences), `link
    {href,label}`, `side: "left"|"right"`. Grid 12 cols ≥1024: image 7, text
    5, gap 48px; stacks on phones image first. Image 4:5 (handloom) or 3:2,
    `--radius-editorial`. Title `.type-editorial-m`/`-l`; body 17px/1.6,
    max 46ch; link `ButtonLink variant="quiet"`.
  - Story card: same as P5 card with ratio 3:2 and cue "Read".
  - **Page-hero variant (batch 2 review):** `StoryBlock variant="hero"`
    for the top of /events/catering and /events/festivals (the two-ups
    this proposal replaces): text first, **text 7 / image 5** columns at
    ≥1024, gap 48px; stacks text first on phones; the title is the page
    h1 `.type-editorial-xl`, then the lede, an optional fact line (14px
    500 `--text-muted`) and the page's one primary (`ButtonLink primary
    md`) with at most one secondary beside it. Image 4:3,
    `--radius-editorial`, `alt` describes the photo. The designs call it
    `.ev-hero` (`docs/designs/assets/telanganam.css:823–832`); builders
    build it as this variant, not a second component.
  - Links only to routes that exist (`/about`, `/events/*`, collections);
    no new story routes this round (brief "Preserve").
- **Truth:** owner decision 7 approves craft stories using only these facts:
  Pochampally double ikat, Gadwal's GI-tagged interlocked border,
  stone-ground masalas, about 300 artists through Telangana Dhaba. Copy is
  copy.md HM-23 to HM-27 (heading "Craft stories").
- **Accessibility:** image `alt` describes what matters; heading order
  follows the page.

## P7. Layout tokens — PROPOSED
- **Checked:** `CONTAINER` (`page.tsx:55`), `BAND` (`page.tsx:94`), literal
  `lg:pb-[72px]` in catalog, cart, wishlist, product page; 1180 container on
  events/book/about/order/track/error (drift B6).
- **Values:**
  ```
  --container-max: 1440px;
  --gutter: 16px;        /* ≥640: 24px; ≥1024: 48px (same as px-4 sm:px-6 lg:px-12) */
  --section-y: 40px;     /* ≥1024: 72px (DESIGN.md:33; today's BAND) */
  --section-head-gap: 32px; /* heading to content; ≥1024: 48px */
  --measure: 48ch;       /* long text columns (audit #21); revised in the batch 2 review */
  ```
  Utilities (PROPOSED names): `.container-page` (max-width + gutters) and
  `.section-y` (padding-block). Reading columns stay narrower inside the
  container (policies 760px, text `--measure`).
- **Measure (revised after the batch 2 review, designer's UI-B2-4):** the
  first value, 65ch, measured **92–94 characters a line** in DM Sans at
  17px (Chromium, 1366px: contact intro 94, refund list items 92). `ch` is
  the width of the digit 0, which is wide in DM Sans, so 65ch holds far more
  than 65 letters. **48ch** measured 66–72 characters (FAQ answers 65–71,
  refund policy 66–71, contact 70, /events and /about ledes 67–68), inside
  the 60–75 target. Because `ch` scales with the font size, 48ch gives
  about the same count at 15–17px. One token, no second `--measure-prose`:
  nothing else uses `--measure` yet (not in `globals.css`). Use it for
  every running-text column: policy and FAQ text, ledes (`.lede`'s literal
  60ch measured 82–86 characters), story body (46ch today, same result),
  notices and panel paragraphs that today carry a literal 52ch or 65ch.
- **Why:** one container ends drift B6. Phone spacing is **40px**, which
  satisfies DESIGN.md:33 (40px) and tjori-direction (40–48px). 48px on
  phones stays an owner option (drift C9), not applied.

## P8. Skeleton loading — PROPOSED
- **Checked:** grep `skeleton`, `animate-pulse` in `src/` and globals.css:
  none. Loading today is text: "Checking stock…" (`ProductRail.tsx:224`),
  "Loading your order…" (`OrderConfirmedClient.tsx:33`), cart
  `role="status"` with `min-h-[70vh]` (`cart/page.tsx:103`), wishlist
  `min-h-[60vh]` (`wishlist/page.tsx:53`), "Checking your order…"
  (`ReviewForm.tsx:66`). No `loading.tsx` files.
- **Proposal:** `.ui-skeleton { background: var(--surface-subtle);
  border-radius: inherit; }` static, **no shimmer** (motion.md: no looping
  decoration). Shapes: product card (image at `imageRatioFor` ratio, 2 text
  bars 16px/12px, 44px button bar), bag line (80px square + 2 bars), order
  summary (3 rows + total bar). If loading passes 400ms, show `Spinner`
  (`Button.tsx:57`) + one line of text in the reserved space.
  No pulse or shimmer: a looping animation conflicts with motion.md
  (no looping decoration; nothing over 700ms except the hero), so it is
  not offered.
- **Accessibility:** wrapper `aria-busy="true"`; skeleton blocks
  `aria-hidden`; one polite `role="status"` ("Loading your bag").

## P9. Section reveal — PROPOSED
- **Checked:** `.hero-enter` (`globals.css:272–294`, unused), `juiceIn`
  (413, status messages only). Nothing observes scroll.
- **Proposal:** `.reveal` on the media/cards row of a band (not on headings
  or paragraphs, not above the fold). A small client hook adds
  `html[data-reveal]` after hydration and an IntersectionObserver adds
  `.is-in` once. CSS: `html[data-reveal] .reveal:not(.is-in) { opacity: 0;
  translate: 0 12px; }` with `transition: opacity var(--dur-slow)
  var(--ease-out), translate var(--dur-slow) var(--ease-out)`. Without JS,
  everything shows. Reduced motion: no translate, opacity ≤150ms.
- **Rules:** once per section; never delays a click; no CLS (translate only).

## P10. Hero pause / play button — PROPOSED (owner decision 4)
- **Checked:** `HeroBanners.tsx` (no controls; comment 11–14 on a stuck
  touch pause); `Button variant="icon"` (`Button.tsx`); `brand/Icons.tsx`
  has no pause or play glyph; the five banner files
  (`public/images/*.png`, 1774×887, listed in `src/data/banners.ts:13–54`).
  I measured each picture: the printed ikat border is **38–40px of 1774**
  on the right and bottom edges of all five (≈2.25% of the picture width;
  ≈8px at 375, 17px at 768, 31px at 1366, 40px at 1774). Inside the border,
  bottom right: plain cream on Original taste, Folk heritage and Masalas
  (with faint wheat line art); sand cloth on Sweets; folded sarees on
  Handlooms. **No printed words or CTA spots** fall in the bottom-right
  corner (CTA spots are `cta.at` / `atPhone` in banners.ts, all at x ≤ 63%).
- **Why the first version failed (checkpoint B-3):** a 12px inset put the
  button on the printed border, and the dark ring on the red border was
  2.68:1.
- **Why the second version failed (re-review NB-1):** `calc(2.25% + 8px)`
  used for `bottom` resolves against the banner's **height**, half the
  intended distance on a 2:1 banner, so the button landed on the bottom
  border at 768 and 1366.
- **Placement (recommended, option A):** inside the picture, bottom right,
  with **both insets derived from the banner's width**. The banner box
  (`HeroBanners.tsx:141`, `relative w-full aspect-[2/1]`) gets
  `container-type: inline-size`, and the button is
  ```
  position: absolute;
  right:  calc(2.25cqw + 12px);
  bottom: calc(2.25cqw + 12px);
  ```
  (`cqw` = 1% of the banner's width, on both axes). Equivalent without
  container units: `right: calc(2.25% + 12px); bottom: calc(4.5% + 12px)`
  (the box is exactly 2:1 and the pictures are 1774×887, so 4.5% of height
  = 2.25% of width). The printed border is at most 39px of 1774 (= 2.2% of
  width; re-review measured 35–39px), so the button always starts ≥12px
  inside it and the 6px two-tone ring ≥6px inside it.
- **Check I ran** (`public/images/*.png`, all five banners, border taken as
  39/1774 of the width, button 44px, ring 6px, each picture sampled under
  the button and ring for the better of the two ring colours):

  | Banner width | Border | Inset | Button gap to border | Ring gap to border | Worst pixel under button + ring, best ring colour |
  |---|---|---|---|---|---|
  | 320 | 7.0px | 19.2px | 12.2px | 6.2px | 3.87:1 |
  | 375 | 8.2px | 20.4px | 12.2px | 6.2px | 3.87:1 |
  | 768 | 16.9px | 29.3px | 12.4px | 6.4px | 3.87:1 |
  | 1366 | 30.0px | 42.7px | 12.7px | 6.7px | 3.87:1 |
  | 1920 | 42.2px | 55.2px | 13.0px | 7.0px | 3.87:1 |

  Same gap on the right and bottom edges at every width. It never covers
  the border or printed words (no words or CTA spots in that corner;
  `banners.ts` CTAs are all at x ≤ 63%). On Handlooms it sits on saree
  cloth; on phones it may touch picture detail (cymbals on Folk heritage),
  which is artwork, not words or border. To be re-checked on rendered
  pages by the designer.
- **Scope (owner decision 11):** the home banner is frozen apart from this
  button. Section-page banners (`/food`, `/handlooms`, `/shop`) are in
  scope for layout (site audit #6); `/gifts` has no banner. If a section
  banner keeps the full 2:1 picture with 2+ slides, the same button and
  insets apply; if the designer crops or shortens it, the printed border
  moves and the placement must be re-measured.
  *Option B for the owner:* a 44px control row just below the picture,
  right-aligned on the canvas. It touches no artwork, but adds 44px under
  the banner and conflicts with "no buttons under the banner"
  (DESIGN.md:39). Not recommended.
- **Look:** `Button variant="icon" size="icon"` (44×44 hit area), a
  sibling of the slides (not inside the slide link). Visual: 36px circle
  (32px under 640px), no shadow, fill `--ink` #25211e, 1px `--on-ink` edge, 16px
  `PauseIcon` / `PlayIcon` in `--on-ink`. Hover `--ink-hover` (colour only).
  The edge reads on every banner: dark fill vs cream 12.7:1, light edge vs
  dark saree 9.1:1; glyph on fill 14.95:1.
- **Focus (two-tone ring, WCAG technique C40):**
  `outline: 2px solid var(--focus-ring); outline-offset: 2px;
  box-shadow: 0 0 0 2px var(--on-ink), 0 0 0 6px var(--on-ink);` gives
  light / dark / light rings (0–2px light, 2–4px dark, 4–6px light), so
  the dark ring always has a light neighbour (14.95:1) and the outer light
  ring stands out from dark cloth. Against cream the dark ring is 12.7:1.
  Passes 3:1 on every banner.
- **Labels:** copy.md **HB-1** "Pause the banner slideshow" (while playing)
  and **HB-2** "Play the banner slideshow" (while paused), as `aria-label`;
  no `aria-pressed`; no extra announcement (HB-4). Optional tooltip = same
  text (HB-3), dismissible with Escape (1.4.13).
- **Behaviour (states.md:55–60):** shown only when a banner has 2+
  pictures. Pause while a **mouse** pointer is over the banner
  (`pointerType === "mouse"`, avoids the stuck-touch bug) or focus is on
  the banner or its button; resume when both end, unless the person
  pressed Pause (that sticks; the icon doesn't change for hover/focus
  pauses). Swipe and arrow keys still work. Starting paused under reduced
  motion is open question Q11 (site audit #2 asks for it; builder/owner).
- **New icons (PROPOSED):** `PauseIcon`, `PlayIcon` in
  `src/components/brand/Icons.tsx`, same shape as the others
  (`({ className = "w-4 h-4" }: IconProps)`, stroke/fill `currentColor`).
- **DESIGN.md:103:** "The home and section banners cross-fade every 5
  seconds with a small pause/play button, bottom right inside the printed
  border; they pause on hover and focus."

## P11. Scrim token — PROPOSED
- **Checked:** `rgba(42,29,22,0.4)` at `CartDrawer.tsx:228`,
  `ShopCatalogView.tsx:466`, `SiteHeader.tsx:442,507`;
  `rgba(20,18,16,0.45)` at `WhatsAppPreviewModal.tsx:65`.
- **Value:** `--scrim: rgba(42, 29, 22, 0.4);` used by every drawer and
  dialog backdrop; fade over `--dur-base`.

## P12. Field and select border that meets 3:1 — PROPOSED (site audit #5)
- **Need:** `accessibility.md:7–8` requires field borders 3:1, against
  the field and against what surrounds it.
- **Checked:** `.ui-field` border `--border-strong` (`globals.css:705`) =
  rgba(56,37,28,.26): **1.69:1 on white, 1.67:1 on #FCFAF8**. Chips use the
  same (`globals.css:599`). Only `prefers-contrast: more` raises it
  (`globals.css:299`).
- **Value:** `--border-field: rgba(56, 37, 28, 0.55);` blends to about
  #90857f: **3.49:1 on white** (the field fill and the white form panels
  of P3), **3.45:1 on #FCFAF8** (fields on the page canvas, e.g. sort
  select, catalogue search), 3.36:1 on #f3eee7. Use it for `.ui-field`
  (text fields, selects, textareas) and unselected `chip` borders;
  `--border-strong` stays for decorative frames (steppers keep it; their
  `icon` buttons carry the meaning).
  Under `prefers-contrast: more`, keep today's stronger override
  (`globals.css:299`).
- **Selects are 48px** (DESIGN.md:33, drift B14): the card size select and
  the sort select use `.ui-field` at its own 48px, not `min-h-11` /
  `h-11`.
- **Owner/builder note:** this fixes today's screens too.

## P13. Field and error on the dark footer — PROPOSED
- **Checked:** `NewsletterForm.tsx:74` hand-rolled field (border
  rgba(252,250,248,.4) = 3.69:1 on #241008, passes); its error is text only,
  no icon (`NewsletterForm.tsx:91`); `FieldError` red #b42318 on #241008 is
  2.77:1 (fails).
- **Proposal:** `.ui-field.ui-field--inverse` (border rgba(252,250,248,.4),
  bg rgba(252,250,248,.08), text `--on-forest`, placeholder
  `--on-forest-muted` 11.97:1, focus border `--on-forest`); `FieldError` prop
  `tone?: "default" | "inverse"`, inverse colour `--semantic-error-on-dark:
  #f0a38f` (8.97:1 on #241008), same `AlertIcon`. Words: invalid email
  copy.md FT-4; the button's `loadingLabel` is FT-5 "Signing up…".
- **Invalid border (added after review D3/M1):** without a rule of its own,
  `.ui-field[aria-invalid="true"]` (specificity 0,2,0) beats
  `.ui-field--inverse` (0,1,0) and paints `--semantic-error` #b42318 on
  #241008, about 2.8:1, below the 3:1 for field borders. Add
  ```
  .ui-field--inverse[aria-invalid="true"] { border-color: var(--semantic-error-on-dark); }
  ```
  (8.97:1). Keep it after `.ui-field--inverse:focus` so focus still shows the
  `--on-forest` border while typing. `--semantic-error-on-dark` lives in
  `:root` beside `--semantic-error`; no hex in components.

## P14. Telugu font token — NOT NEEDED (owner decision 6)
Owner decision 6: Telugu stays off the screens, as set on 7 December 2026;
Telugu search keeps working. No Telugu font, token or `lang="te"` design
work this round. Kept here only so the number isn't reused.

## P15. Float shadow token — APPROVED (owner decision 14)
- **Checked:** literal shadows `WishlistButton.tsx:71`
  (0 2px 8px rgba(37,33,30,.14)), `ProductRail.tsx:310`
  (0 4px 14px rgba(37,33,30,.18)), `ConsentBanner.tsx:70` (`shadow-lg`),
  `--shadow-sheet` on the WhatsApp dialog (`WhatsAppPreviewModal.tsx:73`).
- **Value:** `--shadow-float: 0 2px 8px rgba(37, 33, 30, 0.14);` (the
  heart's current value), in `:root` beside `--shadow-sheet`
  (`globals.css:96`).
- **Use:** only controls sitting on photos: the wishlist heart on card
  photos and the rail arrows. Not the hero pause button (its ink fill and
  light edge carry it, P10). **Cards stay flat.**
- **Side effects of the decision (drift A14):** the consent card
  (`shadow-lg`) and the dialog (`--shadow-sheet`) are not controls on
  photos. **Decided (DESIGN.md:33):** both use the scrim only, no shadow;
  the consent card keeps a `--border-strong` hairline, the dialog its
  `--border` hairline. `--shadow-sheet` is then unused (builder may remove).

## P16. Deep earth band scope (`.band-deep`) — PROPOSED
- **Need:** DESIGN.md:41 "Section 01, Events & Celebrations: deep earth
  band"; P3's band composition (site audit #7).
- **Checked:** `--surface-deep` #2a1d16 (`globals.css:16`, unused);
  `.site-footer` re-scopes tokens for a dark surface (`globals.css:348–352`);
  the brown theme values (`globals.css:102–132`) are tested for text and
  buttons on dark brown but only apply to `html[data-site-theme]`;
  `EventTiles` already has `tone="dark"` (`EventTiles.tsx:13, 42–48`).
- **Why existing fails:** nothing re-scopes tokens for a dark band inside a
  light page, so text, focus ring and primary button would keep light-page
  values (terracotta #8b3026 on #2a1d16 is 1.98:1 as a shape).
- **Proposal:** a scope class, like `.site-footer`:
  ```
  .band-deep {
    background: var(--surface-deep);          /* #2a1d16 */
    --text-primary: #f6eade;                  /* 13.8:1 */
    --text-muted: #cdb7a8;                    /* 8.5:1 */
    --border: rgba(246, 234, 222, 0.12);
    --accent: #a65a4c;                        /* white label 5.01:1; shape 3.26:1 vs band */
    --accent-hover: #b0604f;
    --accent-pressed: #954d41;
    --focus-ring: #f6eade;
    --on-forest: #f6eade; --on-forest-muted: #cdb7a8;   /* for EventTiles tone="dark" */
  }
  ```
  All values are the existing brown-theme ones (`globals.css:111–121`).
  Cards inside (service cards) stay white `--surface` cards with their own
  light tokens (`data-page-theme="light"` re-declares them,
  `globals.css:5–6`). Actions on the band itself: the one enquiry primary
  (`Button primary`, audit #16) and `inverse` for secondary actions
  (DESIGN.md:77).
- **Images:** photos sit on the band unchanged; no text over them.
- **Where (batch 2 review):** on Events pages, which DESIGN.md:41 gives the
  deep earth colour: the home Events band and one section of
  /events/festivals (folk artists). Rules: at most **one** deep band per
  page; it never touches the footer (also dark) or another tinted band (a
  white or canvas section sits between); text on the band itself is only a
  heading and its lede; cards on it are white with
  `data-page-theme="light"`, so their text, buttons and focus ring keep the
  light values (measured on /events/festivals: heading 13.8:1, lede 8.5:1,
  card edge 16.3:1, card focus ring 16.0:1). Not on commerce pages (shop,
  product, bag, checkout, order).

## P17. Error summary, info notice and disclosure — PROPOSED (patterns from existing pieces)
- **Need:** states.md and copy.md ask for an error summary that links to
  fields (CO-15, RV-4; site audit #3), a neutral notice for partial states
  (WL-2, PD-1, OC-5, artists "Sample listings"), and expanders (FAQ groups,
  checkout summary on phones). Checkpoint B-8.
- **Checked:** form alert box (`checkout/page.tsx:784–792`: `role="alert"`,
  `--semantic-error-tint`, `AlertIcon`); grey notes with `rounded-lg`
  (`OrderView.tsx:28, 79`, `OrderConfirmedClient.tsx:168, 186`,
  `artists/page.tsx:34`); no disclosure anywhere (grep `aria-expanded`
  outside the header).
- **Proposal (no new tokens):**
  - **Error summary** (states.md checkout "Failed Place order"; CO-15,
    CO-22; RV-4): a box styled like the form alert (`--semantic-error-tint`,
    `--radius-card`, `AlertIcon`) but **without `role="alert"`** (it would
    be read twice). Heading CO-15 / RV-4 with `tabIndex={-1}`; on a failed
    submit **focus moves to the heading**, so it is read once. Below it,
    one link per problem in form order, text per **CO-22** ("{field
    label}: {the field's own error}"), `href="#field-id"`; each link moves
    focus to its field, which has `scroll-margin-top: var(--header-h, 0px)` (the runtime variable set at
    `SiteHeader.tsx:585`) so
    the pinned header never hides it. The summary updates as fields are
    fixed and disappears when none are left; the submit button is never
    disabled. Placed directly above Place order (checkout) and at the top
    of the review form. Server errors after submit keep the existing
    `role="alert"` form alert.
  - **Info notice:** `--surface-subtle` box, `--radius-card`, 15px
    `--text-primary`, optional `ButtonLink variant="quiet"` for the one next
    step; `role="status"` only when it appears after an action. **Next step
    (review D5):** either a `ButtonLink quiet` on its own line at its full
    44px (never shrunk), or a plain underlined text link inside the sentence
    (WCAG 2.5.8 inline exception) without `.ui-btn` classes. The same notice
    covers the product help box, the checkout payment note and the abroad
    note (one pattern, no page copies).
  - **Info notice, more uses (batch 2 review):** the catering form's
    read-only dish list (designer's UI-B2-3; same box with no icon, a `ul`
    inside, not a live region), the order page's "what happens next" and
    pay-due panels, "Online payment isn't available", awaiting payment and
    return-requested lines in the order view, and the track page's
    link-only note. The failed-payment box (OC-11) is the same shape on
    `--accent-tint` with `role="alert"` and `AlertIcon`.
  - **Success box that takes focus (batch 2 review):** when focus moves
    to the success box's heading (booking BK-14, track TR-5 / TR-10,
    review thanks), the box has no `role="status"`, so it is read once,
    the same rule as the error summary. Keep `role="status"` only where
    focus stays put.
  - **Disclosure:** `Button variant="quiet"` with `aria-expanded` and
    `aria-controls`, chevron rotating 180° over `--dur-fast` (off under
    reduced motion); the panel is not animated in height (no layout
    animation). **Native `<details>/<summary>` is also allowed (review D4)**
    for page-level expanders that need no script (checkout order summary on
    phones, FAQ groups): `<summary>` is a full-width row at least 48px tall,
    15–16px 600 text, the same chevron and rotation, the global focus ring,
    default marker hidden; the `<details>` box is a white card
    (`--surface`, `--border`, `--radius-card`). Use the `Button` version
    when script controls the panel (e.g. opens it on an error). **FAQ
    uses the `Button` version** (batch 2 review): each question is an
    `h3` holding the button (the accordion pattern), so the questions stay
    in the heading outline; a heading inside `<summary>` loses its role.

## P18. `NoMatchSuggestions` — PROPOSED (site audit #13, copy.md SC-11)
- **Need:** a search with no match on `/shop?q=` offers "Try:" three
  featured products and the four sections, like the header panel.
- **Checked:** the header's `NoMatch` (`SiteHeader.tsx:103–135`: first 3
  `featured` products as 44px underlined links, then `CATEGORY_GROUPS`
  chips); `ShopCatalogView.tsx:362–382` (no suggestions). The header file
  is frozen apart from the strip (owner decision 10), so its block can't be
  moved or exported.
- **Proposal:** a new `NoMatchSuggestions` in
  `src/components/shop/NoMatchSuggestions.tsx` that renders the **same
  data** (`PRODUCTS.filter(p => p.featured).slice(0, 3)`, then
  `CATEGORY_GROUPS` in order), used only by `CatalogView` for a search
  with no match. Parts: "Try:" + 3 quiet links (`inline-flex min-h-11`,
  underlined, as the header does), then 4 chips
  `buttonClasses({ variant: "chip", size: "sm" })` as links. The header
  keeps its own copy untouched (a duplicate of ~25 lines, accepted to
  respect the freeze).
- **States:** search only; a filter with no match keeps SC-12's
  `Button secondary md`.

## P19. Wishlist undo on `/wishlist` — PROPOSED (WL-5, approved as the existing undo pattern)
- **Checked:** `useUndoableRemove` (`BagLineNotice.tsx:52–99`) calls the
  bag's `removeItem` / `addItem`, so it can't undo a wishlist removal;
  `useWishlist` (`lib/wishlist.ts`) has `has` and `toggle`.
- **Proposal:** the same pattern for the wishlist: a small hook beside
  `useWishlist` (e.g. `useUndoableUnsave`) that toggles off, keeps the last
  id for 5 s, and renders the same status line: WL-5 text + `Button
  quiet` "Undo". Used only on `/wishlist`. Focus after removal: the next
  card's heart, else the previous one, else the empty-state heading
  (states.md "Wishlist", Remove row). On cards and the product page,
  removal only announces WL-5 text without Undo (tapping again restores).

## P20. Gift boxes: rail on phones, grid from 768 — PROPOSED (designer's UI-3)
- **Need:** the home Gifts band has three gift boxes. Spec §1.6 says
  `HomeProducts limit 3 columns 3`, which on phones becomes a 2 + 1 grid
  with an orphan.
- **Checked:** `ProductRow` (`ProductRail.tsx:266`: native scroll, snap,
  peek, arrows only when scrollable) and `ProductGrid`
  (`ProductRail.tsx:241`, `columns` 3|4); `HomeProducts`
  (`HomeShopShowcase.tsx:116`). The Kitchen and Handlooms bands are already
  rails on phones. Design: `docs/designs/home.html:20–23` (`.rail--grid-md`).
- **Why existing fails:** neither component switches between rail and grid;
  today a page picks one.
- **Proposal:** no new component. A layout option on `HomeProducts` (e.g.
  `layout="rail-then-grid"`) that renders the `ProductRow` markup and, from
  768px (`md`), turns the list into a 3-column grid with CSS
  (`grid-auto-flow: row`, no overflow, no snap) and hides the arrows. Card
  ratio, gaps and states unchanged (spec §3). Below 360px the rail item is
  80% wide (spec §3 fix 3).
- **States / accessibility:** same list semantics in both layouts (`ul`
  with the rail's `aria-label`); arrows have names and show only when
  scrollable; the peek shows there is more (interaction-patterns.md:25–26);
  no autoplay.
- **DESIGN.md:** none needed (rails and grids are already listed).

## P21. Section banners on /food, /handlooms, /shop — FOR THE OWNER (designer's UI-4)
- **Need:** owner decision 11 puts these banners in scope so the page's h1
  and products lead (site audit #6). The designer moved them **below the
  products** (after the bulk row), at container width in their own 2:1
  shape (`docs/designs/collection.html:228`).
- **What fits:** the position. At 1366 the first products now start on the
  first screen. The banner keeps its 2:1 shape, so P10's container-unit
  inset is still correct (measured 19.7px at 343px wide, 40.6px at 1270px);
  nothing needs re-measuring. `/gifts` has no banner (decision 11).
- **What doesn't fit:** the autoplay. Decision 4's exception ("keep as is,
  add a pause button") covers the **home** banner only. For every other
  banner DESIGN.md:103 ("No auto-playing carousel by default") and motion.md
  ("never decoration that slows a purchase"; no looping decoration) apply.
  At the foot of a shopping page, a carousel that moves on its own adds
  motion and a control to pause it, in exchange for links the filters
  already give ("Shop sweets", "Shop masalas" → the same page's
  `?category=` views).
- **Options for the owner:**
  1. **Remove** the banners from /food, /handlooms and /shop (simplest; the
     page is title → filters → products, as /gifts already is).
  2. **One still picture below the products** (recommended if the owner
     wants a picture): the section's own banner picture
     (`banners.ts`), full 2:1 with its printed border and its one button
     on the picture, no autoplay, so **no pause button** and no P10 work.
     /food and /shop pick one picture each; /handlooms already has one.
  3. *(Not recommended)* keep the moving carousel below the products, with
     the P10 pause button as designed, pausing on hover and focus.
- **Recommendation:** option 1 or 2; design-systems prefers 2 if the owner
  values the artwork, otherwise 1.
- **Accessibility:** a still picture needs the same alt text (the printed
  words, accessibility.md:13–14) and the link's focus ring
  (`--focus-ring`, B8). No live region, no `aria-roledescription="carousel"`
  when there is only one picture.

## P22. Inline text link (`.text-link`) — PROPOSED (batch 2 review)
- **Need:** links inside running text (privacy policy in a form note, links
  in policy and FAQ answers, "See also", the 404's "Send us an enquiry", the
  order view's invoice link). P17 (review D5) allows "a plain underlined
  text link inside the sentence without `.ui-btn` classes" but names no
  style.
- **Checked:** `globals.css` has no inline-link class (grep `prose`,
  `text-link`, `underline-offset`: one hit, `globals.css:573`, inside
  `.ui-btn` quiet). The batch 2 designs make five versions:
  `.text-link` (`docs/designs/assets/telanganam.css:848–851`), `.pol .prose
  a` and `.pol .see a` (hover turns `--accent-text`, `content.html:27, 30–31`),
  `.gone .more a` (`content.html:50`), `.rv-mod a` (`order.html:54`).
- **Why existing fails:** `ButtonLink quiet` is a 44px inline-flex box; it
  can't wrap inside a sentence, and shrinking it breaks DESIGN.md:79 (batch 1
  M5).
- **Proposal:** `.text-link` in `@layer components`: `color:
  var(--text-primary); font-weight: 500; text-decoration: underline 1px;
  text-underline-offset: 4px; text-decoration-color: var(--border-strong);`
  transition `text-decoration-color var(--dur-fast)`; hover (under
  `(hover: hover)`) and `:focus-visible` set `text-decoration-color:
  currentColor`; the global focus ring applies. No colour change on hover
  (terracotta stays for the one main action, spec §0). Stays `display:
  inline` so it wraps.
- **When:** only inside a sentence or a run of text. A link that stands
  alone (its own list item or line) is a 44px row: `inline-flex;
  min-height: var(--btn-h-sm)` (batch 1 S5) or `ButtonLink quiet`.
- **Accessibility:** WCAG 2.5.8 inline exception; underline means colour is
  not the only cue; the ink text is 13.9:1 on the canvas.
