# 02 · UX audit: buttons and customer screens

Agent 2 (UX reviewer) · 10 December 2026 · for the Telanganam redesign (`00-plan.md`)

This file has five parts:

1. An inventory of every button look in use today.
2. Each customer screen scored against the playbook's 17 rules and three tests, on a phone (375 × 812) and a desktop (1366 × 768).
3. The two small details from playbook chapter 07 to add, and exactly where.
4. A ranked change list for Agent 3, buttons first.
5. How the audit was done.

**Research used.** This audit follows Agent 1's `docs/redesign/01-research.md`
(finished before this report). Its button system (section 4) is the target
for every recommendation here, with one deliberate difference, explained in
P1-3: product cards in a grid keep an outlined Add to bag.

**Out of scope, as agreed:** the home hero banner (images, size, behaviour), admin screens, and any new npm dependency.

**Already fixed, so not repeated:** the issues in `qa/UI_UX_REPORT.md` are
either fixed (breadcrumb tap height is now 24px through the `nav[aria-label="Breadcrumb"] a` rule in
`globals.css`) or are content issues tracked as BUG-004. One new BUG-004
sighting is listed in P3-5.

---

## Summary: what is wrong today

1. **No single button system.** The site already has `.btn` / `.btn-primary` / `.btn-ink` / `.btn-outline` / `.btn-quiet` in `globals.css`. Only about 20 of the 217 buttons and button-like links use them. The rest are styled by hand, giving **14 different looks**: heights 28 / 36 / 40 / 44 / 48 / 52px, radii of 4px, 8px (`rounded-lg`) and pill, and labels at 11–16px in weights 500–700.
2. **Terracotta is not reserved for the main action.** It also fills three equal buttons side by side on the home page, consent "Accept", the search sheet's "Search", "Done" in the WhatsApp preview, and "Yes, cancel the order". It outlines artist "Book" buttons and the "Cancel order" / "Request a return" buttons, and it colours form errors, selected chips and gallery thumbnails. The black "Buy now" weighs as much as "Add to bag" in the squint test.
3. **Tap targets under 44px on every screen.** Examples: the phone CTAs under the banner (40px), the top-strip tabs (40px), card size chips and filter chips (40px), wishlist hearts (40px), active-filter chips (36px), checkout area chips (about 28px), the WhatsApp preview close (32px) and the newsletter field (**20px**).
4. **Labels under 16px.** Every `.btn` is 14px (`.btn-lg` 15px). Card chips are 13px, tile labels 11px uppercase. Search fields, sort and size selects, the newsletter field and the currency select are 12–14px, so iPhones zoom in on them.
5. **Vague or repeated labels.** "Checkout" vs "Proceed to checkout" for the same step, "Track", "Shop now" ×3, "Browse shop", "Send me a code". The booking form's main "Send enquiry" carries a WhatsApp glyph and green fill, although it posts a form.
6. **Two layout bugs found:**
   - On phones, the checkout **State** drop-down is 371px wide inside a 295px column. The page then scrolls sideways (`scrollWidth` 411 at 375).
   - The **footer newsletter email field collapses to 20px tall** on phones (`flex-1` inside a column).
7. **Main info sits below the first phone screen:**
   - The product page price is at y = 854px.
   - The bag page's checkout button is below the fold.
   - Collection pages show the first product at about y = 620px.

---

## 1. Button inventory

Method: a script listed every `<button>`, `<Link>` and `<a>` with a class in
`src/` (admin excluded). That gave 85 buttons, 118 Links and 14 anchors, 217 in all; the list is
`ux-audit/inventory.tsv` in the scratchpad. Rendered sizes come from Playwright measurements on
the live pages. Plain text links inside sentences (policy pages, "privacy policy") are not buttons and stay as links.

### 1.1 The distinct looks in use

| # | Look | Spec today | Where (file:line) | Problems |
|---|------|-----------|-------------------|----------|
| A | `.btn btn-primary` (shared class) | Terracotta fill, white, 44px (`.btn-lg` 48), 14px/600 (lg 15px), 4px radius, hover darker, disabled grey | `ProductDetailClient.tsx:210` Add to bag (lg), `:270` sticky bar (lg) · `CartDrawer.tsx:395` Checkout (lg) · `cart/page.tsx:211` Proceed to checkout (lg) · `checkout/page.tsx:765` Place order (52px, 16px) · `page.tsx:229` ×3 event cards (lg) | Label under 16px; no loading spinner; three on one desktop row (home) |
| B | Hand-made terracotta fill, 4px | `h-10 sm:h-[52px]` or `h-11`, 14/16px, 600 | `page.tsx:134` Plan an Event (40px on phone) · `events/page.tsx:36` Send an enquiry · `SiteHeader.tsx:431` phone search "Search" | 40px on phones; Search is not a commerce action |
| C | Hand-made terracotta fill, 8px (`rounded-lg`) | `h-9` to `h-12` or `py-3`, 14px/500 | `TrackOrderClient.tsx:109` Track, `:148` Yes, cancel the order (h-10), `:172` Send return request (h-10) · `LoginClient.tsx:110,141` (PRIMARY const, line 16) · `ReviewForm.tsx:320` Send review (h-12, 16px) · `OrderConfirmedClient.tsx:47`, `:210` Pay now · `InvoiceClient.tsx:76,96` · `not-found.tsx:26` · `error.tsx:40` · `events/festivals/page.tsx:41` · `WhatsAppPreviewModal.tsx:127` Done (h-9) · `ConsentBanner.tsx:80` Accept analytics · `global-error.tsx:43` (inline style) | Wrong radius (8 vs 4px token), weight 500, 36–40px variants, a destructive action in terracotta |
| D | `.btn btn-ink` (charcoal fill) | 44/48px, 14–15px | `ProductDetailClient.tsx:221` Buy now (lg) · `CartDrawer.tsx:283` Browse shop · `cart/page.tsx:86` Shop Telanganam Kitchen · `checkout/page.tsx:409` Go to shop · `ShopCatalogView.tsx:497` Show N products (lg) · `wishlist/page.tsx:66` (first of three) | Competes with terracotta (squint test); not in the research's variant set |
| E | `.btn btn-outline` (1.5px ink) | 44px, 14px | `ProductRail.tsx:177` card Add to bag · `page.tsx:251,295,323` section links · `cart/page.tsx:89` · `checkout/page.tsx:857` Apply · `ShopCatalogView.tsx:384,422` · `wishlist/page.tsx:66` | 14px; on home it looks the same as the filter-chip links next to it |
| F | `.btn btn-quiet` (hairline border) | 44px, 14px | `page.tsx:285` Silk / Cotton / Fabric links · `CartDrawer.tsx:400` View bag, `:403` Order on WhatsApp · `cart/page.tsx:215` Order on WhatsApp instead · `ShopCatalogView.tsx:303` Filter | Looks like E; used for both navigation chips and actions |
| G | Hand-made grey outline, 8px | `h-9`–`h-11` or `py-2.5`/`py-3`, 14px/500 | `SignOutButton.tsx:18` · `LoginClient.tsx:144` (SECONDARY) · `events/festivals/page.tsx:47,103,150,199` (about 40px) · `not-found.tsx:29`, `error.tsx:43` · `OrderConfirmedClient.tsx:102,106,110` · `InvoiceClient.tsx:99` · `TrackOrderClient.tsx:151` Keep it (h-10), `:205` Write a review · `ReviewForm.tsx:139` · `WhatsAppPreviewModal.tsx:119` Copy message (h-9) | Third "secondary" look; 36–40px variants |
| H | Grey outline, 4px, nav rows | `h-11`, 14px | `SiteHeader.tsx:509,512,515,518` phone drawer: All products, Wishlist, Track your order, Your account | Navigation dressed as four equal buttons; "Your account" leads to a page saying accounts are off |
| I | Terracotta outline / tint | `h-9`/`h-10`, 14px | `events/artists/page.tsx:58` Book {artist} (h-9) · `TrackOrderClient.tsx:156` Cancel order, `:177` Request a return · selected states: `BookingForm.tsx:305` dish chips, `CateringConfigurator.tsx:70` tier, `checkout/page.tsx:681` area chips, `ProductGallery.tsx:46` thumbnail border | Spends the accent on non-main things; 36–40px |
| J | Forest / dark-brown fill | `h-11`/`h-12`, 14px, uppercase in menus | `SiteHeader.tsx:298` SEE ALL EVENTS (menu panel) · `ContactWhatsApp.tsx:12` Message us on WhatsApp · `page.tsx:140` second banner CTA (forest outline) | A fourth button colour; uppercase |
| K | Green (`--semantic-positive`) | `py-3.5`, 16px/500 · outline variant | `BookingForm.tsx:455` Send enquiry (with WhatsApp glyph) · `BookingForm.tsx:444` Also send it on WhatsApp · `OrderConfirmedClient.tsx:99` Send order on WhatsApp | The booking form's main action looks like a WhatsApp button but posts a form |
| L | Inverse on dark footer | `h-11`, 14px, cream fill | `NewsletterForm.tsx:83` Sign up | Its email field above is 20px tall on phones (bug) |
| M | Icon buttons | 44 × 44 except where noted | `SiteHeader.tsx:150,434,477,560,584,600,607,620` · `CartDrawer.tsx:254` · `ShopCatalogView.tsx:487` · `ProductRail.tsx:289,296` arrows · **`WishlistButton.tsx:66` heart 40 × 40** · **`WhatsAppPreviewModal.tsx:104` close 32 × 32** · steppers `CartDrawer.tsx:331,344` (44 × 42) | Hearts and modal close under 44; close icons drawn at 16px (hard to see); "0" badges on the heart and bag |
| N | Text-only actions | 12–14px, underline | Remove: `CartDrawer.tsx:317` (12px), `cart/page.tsx:127` · Clear bag `cart/page.tsx:60` · Clear all `ShopCatalogView.tsx:356` (36px tall) · What's included `page.tsx:232` · View all `HomeShopShowcase.tsx:95`, `shop/[slug]/page.tsx:347` · Edit bag `checkout/page.tsx:781` (12px) · `BagLineNotice.tsx:18,31` (12px) · `LoginClient.tsx:147` · `WishlistButton.tsx:53` (text variant) · `ProductDetailClient.tsx:237,246` (forest, WhatsApp) · `OrderConfirmedClient.tsx:113` · `InvoiceClient.tsx:99` | 12px labels; destructive "Remove" in the same style as "View all" |
| O | Choice chips (`.choice` and hand-made) | `.choice` 40px, 13px (cards) / 56px (product page) / pill 40px (filters); hand-made pill about 28px (checkout areas); 44px 4px (booking dishes) | `ProductRail.tsx:116` · `ProductDetailClient.tsx:137` · `ShopCatalogView.tsx:272` (pill), `:333,345` active-filter chips (ink pill, 36px) · `checkout/page.tsx:681` · `BookingForm.tsx:305` · `CateringConfigurator.tsx:132,151` · `ProductReviews.tsx:96` · `SiteHeader.tsx:70` top-strip tabs (40px, 15px) · `HomeShopShowcase.tsx:71` tabs (44px, 14px) | Three radii (4px, pill, none); two "selected" styles (ink + beige vs terracotta tint) |
| P | Pseudo-button on photo | `span` 36px, 11px/700, uppercase, white | `page.tsx:184` "PLAN NOW" / "SHOP NOW" ×3 on category tiles | 11px uppercase; "Shop now" repeated; not a real button (the whole tile is the link) |

### 1.2 States today

| State | Where it exists | Gap |
|---|---|---|
| Hover | All looks | Fine |
| Pressed | Global `button:active { scale: .96 }` plus `.control-transition:active { scale(.985) }` | Two different scale bounces. The research (§4.5) asks for a darker fill and a 1px move, no bounce. |
| Focus | Global `:focus-visible` 2px terracotta outline | Fields remove it with `focus:outline-none` and only change a 1px border: `checkout/page.tsx:76`, `LoginClient.tsx:15`, `BookingForm.tsx:340,368,394`, `NewsletterForm.tsx:70`, `TrackOrderClient` INPUT. The research asks for a 2px ink ring. |
| Disabled | `.btn:disabled` grey (readable) | Hand-made buttons use `opacity-60/70` (white on 60% terracotta falls to about 3:1). Native `disabled` removes focus; the research asks for `aria-disabled`. |
| Loading | Text only: "Placing order…", "Sending…", "Checking…", "Opening payment…", "Sending your review…" | No spinner anywhere and no width lock. Card and product "Add to bag" are fast (measured 53–67 ms to visible feedback), so they need none. |
| Success | Card button turns into an ink "1 in bag" stepper; product page opens the bag drawer; heart fills and pops | No brief "Added" check (research §4.5); "Copied" on the WhatsApp modal only |

### 1.3 Labels that should change

| Today | Where | Problem | New label |
|---|---|---|---|
| Checkout | `CartDrawer.tsx:395` | Vague; differs from the bag page | **Go to checkout · ₹{subtotal}** |
| Proceed to checkout | `cart/page.tsx:211` | Same step, different words | **Go to checkout · ₹{subtotal}** |
| Add to bag (product page) | `ProductDetailClient.tsx:210` | No price | **Add to bag · ₹{price × qty}** |
| Add to bag (phone sticky bar) | `ProductDetailClient.tsx:270` | Ambiguous next to card buttons in "More in…" | **Add {size} · ₹{price}** (e.g. "Add 250 g · ₹195") |
| Place order & pay · ₹X | `checkout/page.tsx:765` (online on) | Two verbs | **Pay ₹{total}** (offline: keep "Place order · ₹{total}") |
| Track | `TrackOrderClient.tsx:109` | One word, vague | **Track order** |
| Send me a code | `LoginClient.tsx:110` | Wordy | **Send code** |
| Use another email | `LoginClient.tsx:147` | – | **Use a different email** |
| Browse shop | `CartDrawer.tsx:283` | To where? | **Shop Telanganam Kitchen** (+ quiet "Browse handlooms") |
| Go to shop | `checkout/page.tsx:409` | – | **Shop Telanganam Kitchen** |
| Explore Handlooms | `cart/page.tsx:89` | – | **Browse handlooms** (quiet) |
| Telanganam Kitchen / Handlooms / Gifts | `wishlist/page.tsx:66` (empty state) | Nouns, not actions | **Shop Telanganam Kitchen** (primary) · **Browse handlooms** · **Browse gifts** (quiet) |
| PLAN NOW / SHOP NOW ×3 | `page.tsx:184` | 11px, uppercase, repeated | **Plan an event** · **Shop kitchen** · **Shop handlooms** · **Shop gifts** (sentence case, 15px) |
| Plan an Event | `page.tsx:134` | Title case | **Plan an event** |
| Shop Telanganam Kitchen (outline) | `page.tsx:251` | Repeats "View all" two rows lower | Delete (keep **View all** in the tab row) |
| Explore Handlooms | `page.tsx:295` | Different word for the same job | **View all handlooms** (quiet) |
| Shop gift boxes | `page.tsx:323` | Same | **View all gift boxes** (quiet) |
| What's included ×3 | `page.tsx:232` | Same text on three cards | **What's in catering** / **What's in a festival** / **About the artists** |
| SEE ALL EVENTS (and the other menu panels) | `SiteHeader.tsx:298` | Uppercase | Sentence case: **See all events** etc. |
| Send enquiry (green, WhatsApp glyph) | `BookingForm.tsx:455` | Looks like a WhatsApp action | **Send enquiry** (primary, no glyph); loading **Sending…** |
| Filter / Search & filter | `ShopCatalogView.tsx:303` | Sort lives in a separate select | **Filter and sort** (+ count) |
| Yes, cancel the order / Keep it | `TrackOrderClient.tsx:148,151` | Destructive action in terracotta | **Cancel order** (danger) / **Keep my order** (secondary) |
| Done | `WhatsAppPreviewModal.tsx:127` | Primary colour on a close action | **Done** as secondary |
| Accept analytics / Decline | `ConsentBanner.tsx:80,87` | Unequal weight nudges "Accept" | Both secondary, same size |

---

## 2. Screen audit

Key: **✓** pass, **✗** fail, **~** partly. "P" = phone 375 × 812, "D" = desktop 1366 × 768.
Feedback times were measured with Playwright from the click to the visible
change. The squint test used each screenshot blurred by 5px. Contrast was
checked by script: the only flags were white words on photos (category tiles),
which read well by eye because of the 28% shade and text shadow, so those
count as passes.

### 2.1 Home, below the banner

| Check | Result | Evidence |
|---|---|---|
| Jakob | ✓ | Bag top right, menu left, search icon: like other Indian shops |
| Hick | ~ | P: "Plan an Event" + "Shop Telanganam Kitchen" then 4 tiles; fine. D: three equal "Book…" buttons in one row ask for a three-way decision |
| 60-30-10 | ✓ | White/grey canvas, brown header and footer, terracotta about 5% |
| Von Restorff | ✗ | D: Book catering / Book a festival / Book an artist are three identical terracotta bars at y 2067 (squint shows three equal blobs) |
| Aesthetic-usability | ~ | Tidy, but 13px truncated size selects on gift cards ("1.25 kg box (5 × 250 g"), and filter-chip links look the same as "Explore Handlooms" |
| Peak-end | n/a | No finishing task on this screen |
| Zeigarnik | n/a | – |
| 44px targets | ✗ | P: banner CTAs 40px, tile labels 36px, hearts 40, size chips 40; 66 sub-44 targets on phone |
| 16px text | ✗ | Tabs 14px, chips 13px, tile labels 11px, card description 13px |
| Proximity | ✓ | Each section's heading, text and products sit together |
| 400ms feedback | ✓ | Card Add to bag → stepper in 53–65 ms |
| Miller | ✓ | Four categories, three services, tabs of three |
| 4.5:1 contrast | ✓ | Muted text 6.2:1; tile words on shaded photos read well |
| Common region | ~ | Kitchen section: an outlined "Shop Telanganam Kitchen" box above the tab row's "View all" splits one group into two |
| Serial position | ✓ | Categories first, trust facts last |
| Tesler | ✓ | Event buttons pre-select the service in the form |
| Goal gradient | n/a | – |
| Squint | ~ | P: each event card's button stands out. D: three equal bars, and the black "FOOD" tab in the top strip competes |
| 5-second | ~ | "Telangana food, sarees and event catering; I'd tap Plan an Event." Four businesses at once blur the answer. The Gifts tile and Gifts section use the ikat dupatta photo, so gifts read as textiles |
| Delete | ✗ | Could go: outline "Shop Telanganam Kitchen" (`page.tsx:251`, duplicates "View all"), the "0" badges on the heart and bag, the repeated "What's included" text |

### 2.2 Header, desktop menus, phone drawer, search

| Check | Result | Evidence |
|---|---|---|
| Jakob | ✓ | Hamburger left, logo centre, search / wishlist / bag right; desktop mega-panel per category |
| Hick | ~ | Phone drawer: 5 groups, 7 sub-links and 4 outlined buttons (All products, Wishlist, Track your order, Your account) all look equally important |
| 60-30-10 | ✓ | Dark brown bar, beige strip, white panels |
| Von Restorff | ~ | Phone search sheet uses a terracotta "Search" button; desktop menu panel uses a dark-brown uppercase "SEE ALL EVENTS" |
| Aesthetic-usability | ✓ | Icons from one set, aligned |
| Peak-end / Zeigarnik | n/a | – |
| 44px targets | ✗ | Top-strip tabs 40px; desktop nav 44 ✓; drawer rows 44–48 ✓ |
| 16px text | ✗ | Desktop header search field 14px (`SiteHeader.tsx:141`); phone sheet field 16px ✓; nav labels 14px uppercase |
| Proximity | ✓ | Sub-links indented under each group |
| 400ms feedback | ✓ | Drawer and panels open at once |
| Miller | ✓ | Five top items, at most four per panel |
| 4.5:1 contrast | ✓ | Light text on #25211e is 13:1 |
| Common region | ✓ | Each drawer group divided by rules |
| Serial position | ✗ | The top strip lists Events · Food · Handlooms: **Gifts is missing**, and "Food" is called "Telanganam Kitchen" everywhere else (DESIGN.md order rule); on /gifts no tab is active |
| Tesler | ~ | Search shows "No products match 'karam'" with no next step |
| Goal gradient | n/a | – |
| Squint | ✓ | Logo and bag stand out |
| 5-second | ✓ | Clear categories |
| Delete | ✗ | "0" badges on heart and bag (`SiteHeader.tsx:612,628`); drawer "Your account" and desktop account icon while accounts are off (the login page says so) |

### 2.3 Bag drawer (`CartDrawer.tsx`)

| Check | Result | Evidence |
|---|---|---|
| Jakob | ✓ | Slides from the right, X top right, items then total then button |
| Hick | ✓ | One main action, two quiet ones |
| 60-30-10 | ✓ | White sheet, one terracotta bar |
| Von Restorff | ✓ | "Checkout" is the only terracotta |
| Aesthetic-usability | ~ | X icon drawn at 16px looks tiny; quantity digit 12px |
| Peak-end | ~ | Opening after "Add to bag" confirms the add, but nothing points to where it went on cards (see §3) |
| Zeigarnik | ✓ | "Add ₹804 more for free delivery in Hyderabad city" with a bar |
| 44px targets | ~ | Remove 52 × 44 ✓, steppers 44 × 42 ✗, X 44 ✓ |
| 16px text | ✗ | Remove 12px, variant 12px, quantity 12px, View bag / WhatsApp 14px |
| Proximity | ✓ | Price beside the stepper on each line |
| 400ms feedback | ✓ | Product page Add to bag → drawer visible in 63–67 ms |
| Miller | ✓ | – |
| 4.5:1 contrast | ✓ | – |
| Common region | ✓ | Footer block groups total and actions |
| Serial position | ✓ | Total and button last |
| Tesler | ✓ | Delivery explained once |
| Goal gradient | ✓ | Free-delivery meter |
| Squint | ✓ | Terracotta bar and product photo stand out |
| 5-second | ✓ | "One item, ₹195, tap Checkout" |
| Delete | ~ | The long payment note (3 lines) could be one line plus a link |

### 2.4 Collection pages: /food, /handlooms, /gifts, /shop

| Check | /food | /handlooms | /gifts | /shop | Evidence |
|---|---|---|---|---|---|
| Jakob | ✓ | ✓ | ✓ | ✓ | Breadcrumb, title, count, filter, sort, grid |
| Hick | ✓ | ✓ | ✓ | ~ | /shop: "Search & filter" + sort + 20 products in 3 groups |
| 60-30-10 | ✓ | ✓ | ✓ | ✓ | No terracotta on grids (cards are outlined): good |
| Von Restorff | ✓ | ✓ | ✓ | ✓ | No competing accent |
| Aesthetic-usability | ✓ | ✗ | ✗ | ✓ | Truncated card selects: "6.2 m saree w/ blouse", "2.5 m handloom cotto", "1.25 kg box (5 × 250 g" |
| Peak-end / Zeigarnik | n/a | n/a | n/a | n/a | – |
| 44px targets | ✗ | ✗ | ✗ | ✗ | Hearts 40, size chips 40, filter pills 40 (D), active-filter chips 36, Clear all 36 |
| 16px text | ✗ | ✗ | ✗ | ✗ | Sort select 14px, card selects 13px, catalog search field 14px (iOS zoom), chips 13–14px |
| Proximity | ✓ | ✓ | ✓ | ✓ | Price, size and button stacked per card |
| 400ms feedback | ✓ | ✓ | ✓ | ✓ | 53–65 ms |
| Miller | ✓ | ✓ | ✓ | ✓ | D: 4 filter groups of 2–4 |
| 4.5:1 contrast | ✓ | ✓ | ✓ | ✓ | – |
| Common region | ✓ | ✓ | ✓ | ✓ | – |
| Serial position | ✗ | ✗ | ✗ | ✗ | P: first product starts at about y = 620 (top strip, header, banner, breadcrumb, title, intro) |
| Tesler | ✓ | ✓ | ✓ | ✓ | Price per 100 g shown |
| Goal gradient | n/a | n/a | n/a | n/a | – |
| Squint | ✓ | ✓ | ✓ | ✓ | Photos and titles stand out |
| 5-second | ✓ | ✓ | ~ | ~ | /gifts banner and card photos show single masalas; /shop shows the "Sweets & Savouries" banner above "All products" |
| Delete | ~ | ~ | ~ | ~ | The intro sentence repeats the banner's words; the phone filter bar is not sticky (research S7) |

### 2.5 Product page (`/shop/sakinalu`, `/shop/ikat-silk-saree`)

| Check | Result | Evidence |
|---|---|---|
| Jakob | ✓ | Gallery, name, price, sizes, quantity, Add to bag, details, related |
| Hick | ✗ | Add to bag + Buy now (same size, both strong) + Save to wishlist + bulk WhatsApp |
| 60-30-10 | ✓ | – |
| Von Restorff | ✗ | Black "Buy now" (`ProductDetailClient.tsx:221`) is as heavy as terracotta "Add to bag" in the squint test; the gallery's selected thumbnail has a terracotta border |
| Aesthetic-usability | ✓ | Clean pack-size tiles with price each |
| Peak-end | ✓ | Add opens the drawer with the item |
| Zeigarnik | n/a | – |
| 44px targets | ✓ | Steppers 44, sizes 56, buttons 48 (related cards below fail as in §2.4) |
| 16px text | ✗ | Buttons 15px, size tiles 14 / 12px, "Save to wishlist" 14px, delivery facts 14px |
| Proximity | ✓ | Delivery, returns and payment facts right under the buttons |
| 400ms feedback | ✓ | Drawer in 63–67 ms |
| Miller | ✓ | – |
| 4.5:1 contrast | ✓ | "In stock" green 5.4:1 |
| Common region | ✓ | Facts grouped with rules |
| Serial position | ✗ | **P: price at y = 854, below the first screen**: breadcrumb (2 lines), photo, caption, name, subtitle and a long description come first |
| Tesler | ✓ | Price per 100 g, batch and best-before shown |
| Goal gradient | n/a | – |
| Squint | ✗ | Two equal dark bars; on desktop the name (36px) outweighs the price (30px), against playbook ch. 03 |
| 5-second | ~ | P: "Sakinalu, a snack… how much?" Price not visible without scrolling |
| Delete | ~ | Description could move under the buy box; the sticky bar label "Add to bag" sits over related cards that also say "Add to bag" |

Also seen: "[Company name to be confirmed]", "[Email to be confirmed]" and "[Phone to be confirmed]" in the product details table (BUG-004, now on product pages too).

### 2.6 Bag page `/cart` (two items)

| Check | Result | Evidence |
|---|---|---|
| Jakob | ✓ | Lines left, summary right (D) |
| Hick | ✓ | One main action + WhatsApp alternative |
| 60-30-10 | ✓ | – |
| Von Restorff | ✓ | Only "Proceed to checkout" is terracotta |
| Aesthetic-usability | ✗ | Summary row reads "DeliveryShown at checkout for your PIN code or country" (no space, wraps under the label; `cart/page.tsx:189-192`), both widths |
| Peak-end | n/a | – |
| Zeigarnik | ✓ | Free-delivery meter in the summary |
| 44px targets | ✓ | Steppers 44, Remove 44 tall, Clear bag 44 |
| 16px text | ✗ | Remove 14px, summary 14px, buttons 14–15px |
| Proximity | ✓ | – |
| 400ms feedback | ✓ | Stepper updates at once |
| Miller | ✓ | – |
| 4.5:1 contrast | ✓ | – |
| Common region | ✓ | Summary in a bordered box |
| Serial position | ✗ | **P: the checkout button is below the first screen**; the first view has no main action (squint) |
| Tesler | ✓ | – |
| Goal gradient | ~ | Meter yes, but no "Bag → Details → Pay" steps |
| Squint | ✗ | P: no terracotta in the first view |
| 5-second | ~ | "Two items, ₹340… where do I pay?" (P) |
| Delete | ~ | "Items (2) ₹340" and "Subtotal ₹340" repeat the same number |

### 2.7 Checkout `/checkout` (two items)

| Check | Result | Evidence |
|---|---|---|
| Jakob | ✓ | Delivery form, summary, coupon, total |
| Hick | ✓ | One main button |
| 60-30-10 | ✓ | – |
| Von Restorff | ✗ | Field errors and their borders are terracotta (`checkout/page.tsx:420-426`) instead of `--semantic-error`; area chips selected in terracotta tint |
| Aesthetic-usability | ✗ | **P: the State drop-down overflows to 411px, so the page scrolls sideways** (`checkout/page.tsx:631-648`) |
| Peak-end | ~ | Button shows "Place order · ₹489", good; the confirmation page has a one-off diamond burst (`OrderConfirmedClient.tsx:81`), not tested live (needs a real order) |
| Zeigarnik | ✗ | No step indicator |
| 44px targets | ✗ | Area chips about 28px (`:681`), "Edit bag" 12px link, checkbox 16px |
| 16px text | ✓ | All checkout fields 16px and 44px tall; labels 14px; errors 12px |
| Proximity | ✓ | Labels sit 8px over fields, fields 16px apart |
| 400ms feedback | ✓ | Validation appears at once; "Placing order…" on submit (no spinner) |
| Miller | ~ | About 10 fields plus coupon, in one block (research S2: 7–8 fields) |
| 4.5:1 contrast | ✓ | – |
| Common region | ✓ | Form and summary in separate grey boxes |
| Serial position | ✗ | P: the order summary and total come after the Place order button |
| Tesler | ✓ | PIN fills city, state and delivery charge |
| Goal gradient | ✗ | No "Bag → Details → Pay → Done" |
| Squint | ✓ | D: total ₹489 is the biggest number |
| 5-second | ✓ | "Fill in address, place order for ₹489" |
| Delete | ~ | The newsletter "offers" checkbox and the payment paragraph could be shorter |

### 2.8 Wishlist `/wishlist` (empty)

| Check | Result | Evidence |
|---|---|---|
| Jakob / Hick | ✓ / ✗ | Familiar empty state, but three equal-looking buttons (one ink, two outline) |
| 60-30-10 / Von Restorff | ✓ / ✗ | No primary; the ink button looks primary |
| Aesthetic-usability | ✓ | – |
| 44px / 16px | ✓ / ✗ | Buttons 44 ✓, labels 14px |
| Proximity / Common region | ✓ / ✓ | – |
| 400ms / Miller / contrast | ✓ / ✓ / ✓ | – |
| Serial position / Tesler | ✓ / ✓ | Saved on the device, no account needed (research S10) |
| Peak-end / Zeigarnik / Goal gradient | n/a | – |
| Squint | ✓ | – |
| 5-second | ~ | Buttons are nouns ("Handlooms"), not actions |
| Delete | ~ | Title "Your wishlist (0)" + "Nothing saved yet" say the same thing |

### 2.9 Sign in `/account/login`

| Check | Result | Evidence |
|---|---|---|
| Jakob | ✓ | – |
| Hick | ✓ | One action |
| Von Restorff | ~ | Only action is a forest "Message us on WhatsApp" (accounts are off) |
| 44px / 16px | ✓ / ✗ | 48px button, 14px label |
| Others | ✓ | One short card; contrast, proximity, region fine |
| 5-second | ✗ | "Sign in" title, then "accounts are not switched on": a dead end reached from the header account icon and the drawer |
| Delete | ✗ | While `supabasePublicConfig()` is null, hide the account icon (`SiteHeader.tsx:600`) and "Your account" (`SiteHeader.tsx:518`) |
| When accounts are on (code review) | ~ | `LoginClient.tsx`: 16px fields ✓, `one-time-code` ✓, 30 s resend ✓; buttons 44px, 8px radius, 14px/500 |

### 2.10 Track order `/track`

| Check | Result | Evidence |
|---|---|---|
| Jakob / Hick | ✓ / ✓ | Two fields, one button |
| Von Restorff | ✓ | One terracotta |
| 44px / 16px | ✓ / ~ | Fields 16px; button label 14px, "Track" |
| Proximity / region | ✓ / ✓ | – |
| 400ms | ✓ | Error appears at once |
| Contrast | ✓ | – |
| Tesler | ~ | Order number placeholder in monospace helps; no "Where's my order number?" link |
| Goal gradient | n/a | Order view not tested live; research S9 lists six details to show |
| Squint / 5-second | ✓ / ✓ | – |
| Delete | ✓ | Nothing extra |
| Order view (code) | ✗ | `TrackOrderClient.tsx:148` "Yes, cancel the order" is a terracotta fill; `:156,:177` terracotta outlines at 40px |

### 2.11 Events `/events`

| Check | Result | Evidence |
|---|---|---|
| Jakob / Hick | ✓ / ✓ | Three service tiles, one enquiry button |
| Von Restorff | ✓ | Only "Send an enquiry" is terracotta |
| 44px / 16px | ✓ / ✗ | Tile links 44px; text links 14px |
| Serial position | ~ | The main button is at the very bottom (y 1709 on phone); fine as "last" |
| Others | ✓ | – |
| 5-second | ✓ | "Catering, festivals, artists; send an enquiry" |
| Delete | ✓ | – |
| Sub-pages (code) | ✗ | `events/festivals/page.tsx` uses 8px-radius 40px buttons; `events/artists/page.tsx:58` "Book {artist}" is a 36px terracotta outline |

### 2.12 Booking `/book`

| Check | Result | Evidence |
|---|---|---|
| Jakob | ✗ | Main "Send enquiry" is green with a chat glyph (`BookingForm.tsx:455`), so it reads as "opens WhatsApp" |
| Hick | ~ | About 9 fields plus 13 dish chips |
| Von Restorff | ✗ | The main action is not terracotta; selected dish chips are terracotta-tinted |
| 44px / 16px | ✓ / ✓ | Fields 16px, 44px; dish chips 44px, 14px |
| Proximity / region | ✓ / ✓ | Form in one grey box |
| 400ms | ✓ | "Sending your enquiry…" plus `aria-busy` |
| Zeigarnik / goal gradient | ✓ | "How booking works" 1-2-3 |
| Tesler | ✓ | Service pre-filled from the event cards; catering tiers pre-fill guests |
| Peak-end | ✓ | Reference number and "Also send it on WhatsApp" after sending |
| Squint | ~ | The green button stands out, but in the wrong colour |
| 5-second | ✓ | "Tell them about my event" |
| Delete | ~ | "Serving style" could default and hide behind "More options" |

### 2.13 Footer

| Check | Result | Evidence |
|---|---|---|
| Jakob / order | ✓ | Events, Shop (Kitchen, Masalas, Pindi Vantalu, Handlooms, Gifts), Help, Family: order rule kept |
| Miller | ~ | P: about 22 links in one long column, 4 screens tall |
| 44px | ✗ | P: rows 44 ✓ but legal links 34–48 × 44; D: links 28px tall, legal links 16px tall |
| 16px | ✗ | Links 14px, legal 12px, currency select 12px, newsletter field 14px |
| Aesthetic-usability | ✗ | **P: newsletter email field is 343 × 20px** (`NewsletterForm.tsx:62-71`) |
| Contrast | ✓ | Cream on dark brown |
| Delete | ~ | "Shopping bag" and "Wishlist" repeat header icons |

---

## 3. The two small details (playbook chapter 07)

What already exists, so it doesn't count as new:
- "Icons that react": the wishlist heart fills and pops (`WishlistButton.tsx:45`).
- Badge pops: the bag badge (`SiteHeader.tsx:630`) and the card quantity (`ProductRail.tsx:164`).
- A one-time order burst (`OrderConfirmedClient.tsx:81`).

The research (§1.4) suggests "show where it went" and "icons that react". The heart already reacts, so the second pick below is "numbers that roll".

### Pick 1: Show where it went (card Add to bag → header bag)

- **Why:** a card's "Add to bag" doesn't open the drawer. It only turns into a stepper (measured: `cardAddOpensDrawer = false`). On a phone the bag icon is far away, so nothing links the tap to the bag (peak-end, Jakob for quick-commerce apps).
- **Where:**
  - `ProductRail.tsx` `add()` (line 48): after `addItem`, clone the card image (`.card-media img`) into a fixed 48px rounded square. Fly it to the bag button in about 600 ms with the existing `--ease-out`, using a curved path (the Web Animations API, no dependency), then remove it.
  - `SiteHeader.tsx:620`: give the bag button `data-bag-target` so the flight knows where to land. The existing `juice-pop` badge plays when it lands; delay the badge key change by the flight time, or start the flight before `addItem`.
  - Also on the wishlist heart → header heart (`WishlistButton.tsx:41`), only when saving, not removing.
- **Rules:**
  - Under 1 second.
  - Skip under `prefers-reduced-motion`, where the badge pop alone stays.
  - Not on the product page, where the drawer already opens.
  - Only one flight at a time.
  - Announce "Added to bag" in the existing polite live region.

### Pick 2: Numbers that roll (bag totals)

- **Why:** the totals change whenever someone taps − / + or applies a coupon. Today they swap instantly (drawer, bag) or do a scale "pop" (checkout `juice-pop` at `checkout/page.tsx:911`). Rolling digits show which number changed, and together with the free-delivery line they support the goal gradient.
- **Where:** add one small `RollingNumber` component (`src/components/ui/RollingNumber.tsx`, CSS transforms on per-digit columns, no dependency) and use it for:
  1. the drawer "Estimated subtotal" (`CartDrawer.tsx:376-381`),
  2. the bag page "Subtotal" (`cart/page.tsx:195-198`),
  3. the checkout "Total" (`checkout/page.tsx:911`, replacing `juice-pop`),
  4. the amount inside "Go to checkout · ₹…" and "Add to bag · ₹…", once those labels carry prices,
  5. the "Add ₹X more for free delivery" amount (`FreeDeliveryMeter.tsx`).
- **Rules:**
  - Under 400 ms, `tabular-nums`.
  - The screen-reader text is the final value only.
  - No roll on first render.
  - Off under reduced motion.

**Also take motion away (playbook: "motion everywhere feels as fake as none"):**
- Remove the global `button:active { scale: .96 }` (`globals.css:425-432`) and `.control-transition:active` scale (`globals.css:236-238`), and use the research's pressed state instead.
- Keep the hover zoom on product photos only.
- Drop the `-rotate-6` wiggle on header nav icons (`SiteHeader.tsx` nav icons) and the `-translate-y-1` hop on menu-panel icons.

---

## 4. Ranked change list for Agent 3

Each item has: what to change, why, the files, and its priority. The button
system follows `01-research.md` §4 and §6. P1 is the button system plus bugs
that break a phone purchase; P2 is screen-level wins; P3 is polish.

### P1: must do (8 items)

**P1-1 · Create one shared Button component.**
- **What:** add `src/components/ui/Button.tsx`. It exports `Button` (a `<button>`), `ButtonLink` (a Next `<Link>`) and `buttonClasses({ variant, size, full })`. Server components, and the `<span>` on the category tiles, use `buttonClasses`.
- **Variants** (research §4.2):
  - `primary`: terracotta fill
  - `secondary`: white fill, 1px ink border, ink text
  - `quiet`: text only, 44px hit area
  - `icon`: 44 × 44, `aria-label` required
  - `whatsapp`: secondary look with the glyph in `--whatsapp`; `whatsappSolid` only when WhatsApp is the main action
  - `danger`: quiet look in `--semantic-error` with an icon
  - `chip`: replaces `.choice`; 44px, 4px radius, ink border and beige fill when selected
- **Sizes:** `lg` 52px, `md` 48px, `sm` 44px, `icon` 44 × 44.
- **Type:** 16px, weight 600, sentence case (chips 15px).
- **States:**
  - hover 150 ms
  - pressed: `--accent-pressed`, 1px down, no scale
  - focus: 2px `--ink` ring, 2px offset
  - disabled: `aria-disabled`, grey and readable, still focusable, with a reason shown nearby
  - `loading`: a 16px spinner plus an "-ing" label, width locked, `aria-busy`
  - `success`: a check plus "Added" for 1.5 s
- **Tokens:** add the research §6 tokens to `src/app/globals.css` (`--btn-h-lg/md/sm`, `--btn-font-size`, `--btn-font-weight`, `--accent-pressed`, `--whatsapp`, `--focus-ring`). Then retire `.btn*` and `.choice` (lines 459–567) once nothing uses them.
- **Why:** consistency is the research's top finding (§0); 14 looks today (§1.1).
- **Files:** new `src/components/ui/Button.tsx`, `src/app/globals.css`, `DESIGN.md` (components section).

**P1-2 · Migrate every button to it.** Exact mapping (file:line = today's element):

| File:line | Today | Variant · size | Label (new if changed) |
|---|---|---|---|
| `src/app/page.tsx:134` | Plan an Event | primary · lg | **Plan an event** |
| `src/app/page.tsx:140` | Shop Telanganam Kitchen (forest outline) | secondary · lg | Shop Telanganam Kitchen |
| `src/app/page.tsx:184` | PLAN NOW / SHOP NOW span | `buttonClasses(secondary, sm)` on the span (not focusable; the tile is the link) | **Plan an event** · **Shop kitchen** · **Shop handlooms** · **Shop gifts** |
| `src/app/page.tsx:229` | Book catering / a festival / an artist (primary ×3) | **secondary** · md · full | unchanged |
| `src/app/page.tsx:232` | What's included | quiet · sm | **What's in catering** · **What's in a festival** · **About the artists** |
| `src/app/page.tsx:251` | Shop Telanganam Kitchen (outline) | **delete** | – |
| `src/app/page.tsx:285` | Silk / Cotton / Fabric by the metre | chip · sm (as links) | unchanged |
| `src/app/page.tsx:295` | Explore Handlooms | quiet · sm | **View all handlooms** |
| `src/app/page.tsx:323` | Shop gift boxes | quiet · sm | **View all gift boxes** |
| `src/components/home/HomeShopShowcase.tsx:71` | Category tabs | keep tabs; 44px, **16px** | – |
| `src/components/home/HomeShopShowcase.tsx:95` | View all | quiet · sm | View all {masalas…} |
| `src/components/home/EventTiles.tsx:63` | Events text link | quiet | – |
| `src/components/shop/ProductRail.tsx:116` | size chips (40px, 13px) | chip · sm | – |
| `src/components/shop/ProductRail.tsx:129` | size `<select>` (13px) | 44px, **16px**, options show `weightOrMeasure` only | – |
| `src/components/shop/ProductRail.tsx:152,166` | stepper − / + | icon (inside a 44px ink stepper) | – |
| `src/components/shop/ProductRail.tsx:177` | Add to bag (outline) | **secondary** · sm · full (see P1-3) | Add to bag · success "Added" |
| `src/components/shop/ProductRail.tsx:289,296` | rail arrows | icon | – |
| `src/components/shop/WishlistButton.tsx:66` | heart 40px | icon (44) | – |
| `src/components/shop/WishlistButton.tsx:53` | Save to wishlist (text) | quiet · sm with heart | Save to wishlist / **Saved** |
| `src/components/shop/ProductDetailClient.tsx:137` | pack-size tiles | chip · lg (56px tile), 16 / 14px text | – |
| `src/components/shop/ProductDetailClient.tsx:187,199` | quantity − / + | icon (52px stepper to match) | – |
| `src/components/shop/ProductDetailClient.tsx:210` | Add to bag | primary · lg | **Add to bag · ₹{price × qty}** (when unavailable: "Sold out", disabled style, never terracotta) |
| `src/components/shop/ProductDetailClient.tsx:221` | Buy now (ink) | **secondary** · lg · full | Buy now |
| `src/components/shop/ProductDetailClient.tsx:237` | Ask the price on WhatsApp | whatsapp · md | **Ask price on WhatsApp** |
| `src/components/shop/ProductDetailClient.tsx:246` | bulk pricing text | whatsapp · quiet | **Ask for bulk pricing on WhatsApp** |
| `src/components/shop/ProductDetailClient.tsx:270` | sticky Add to bag | primary · lg | **Add {size} · ₹{price}** |
| `src/components/shop/ProductGallery.tsx:46` | thumbnails | keep image buttons; selected border **ink**, not accent | – |
| `src/components/shop/CartDrawer.tsx:254` | Close bag | icon, 20px glyph | – |
| `src/components/shop/CartDrawer.tsx:283` | Browse shop (ink) | primary · md | **Shop Telanganam Kitchen** + quiet **Browse handlooms** |
| `src/components/shop/CartDrawer.tsx:317` | Remove (12px) | danger · sm | Remove |
| `src/components/shop/CartDrawer.tsx:331,344` | stepper | icon (44 × 44); quantity 16px | – |
| `src/components/shop/CartDrawer.tsx:395` | Checkout | primary · lg · full | **Go to checkout · ₹{subtotal}** |
| `src/components/shop/CartDrawer.tsx:400` | View bag | secondary · md | **View full bag** |
| `src/components/shop/CartDrawer.tsx:403` | Order on WhatsApp | whatsapp · md | Order on WhatsApp |
| `src/components/shop/BagLineNotice.tsx:18,31` | Remove / Change to N | danger · sm / quiet · sm (14px) | unchanged |
| `src/app/cart/page.tsx:60` | Clear bag | danger · sm | Clear bag |
| `src/app/cart/page.tsx:86` | Shop Telanganam Kitchen (ink) | primary · md | unchanged |
| `src/app/cart/page.tsx:89` | Explore Handlooms | quiet · md | **Browse handlooms** |
| `src/app/cart/page.tsx:127` | Remove | danger · sm | Remove |
| `src/app/cart/page.tsx:139,150` | stepper | icon | – |
| `src/app/cart/page.tsx:211` | Proceed to checkout | primary · lg · full | **Go to checkout · ₹{subtotal}** |
| `src/app/cart/page.tsx:215` | Order on WhatsApp instead | whatsapp · md · full | unchanged |
| `src/app/checkout/page.tsx:409` | Go to shop (ink) | primary · md | **Shop Telanganam Kitchen** |
| `src/app/checkout/page.tsx:681` | area chips (about 28px, terracotta selected) | chip · sm | – |
| `src/app/checkout/page.tsx:765` | Place order · ₹X / Place order & pay · ₹X | primary · lg · full, `loading` while placing | offline: **Place order · ₹{total}**; online: **Pay ₹{total}**; loading **Placing order…** / **Opening secure payment…** |
| `src/app/checkout/page.tsx:781` | Edit bag (12px) | quiet · sm | Edit bag |
| `src/app/checkout/page.tsx:857` | Apply | secondary · md (field 48px to match) | Apply |
| `src/components/shop/ShopCatalogView.tsx:272` | filter pills | chip · sm (4px radius) | – |
| `src/components/shop/ShopCatalogView.tsx:303` | Filter / Search & filter | secondary · md, sticky on phones (P2-6) | **Filter and sort ({n})** |
| `src/components/shop/ShopCatalogView.tsx:333,345` | active-filter chips (36px) | chip · sm, removable, `aria-label` "Remove filter: …" | – |
| `src/components/shop/ShopCatalogView.tsx:356` | Clear all (36px) | quiet · sm | Clear all |
| `src/components/shop/ShopCatalogView.tsx:384` | Clear filters | secondary · md | Clear filters |
| `src/components/shop/ShopCatalogView.tsx:422` | Request bulk quote | secondary · md | unchanged |
| `src/components/shop/ShopCatalogView.tsx:487` | Close filters | icon | – |
| `src/components/shop/ShopCatalogView.tsx:497` | Show N products (ink) | **primary** · lg · full (the sheet's main action) + secondary **Clear all** beside it | Show {n} products |
| `src/components/layout/SiteHeader.tsx:70` | top-strip tabs (40px) | chip · sm (segmented) | see P2-7 |
| `src/components/layout/SiteHeader.tsx:150,434,477,560,584,600,607,620` | header icons | icon | – |
| `src/components/layout/SiteHeader.tsx:187` | See all results | quiet · sm | unchanged |
| `src/components/layout/SiteHeader.tsx:298` | SEE ALL EVENTS (forest, uppercase) | secondary · md | **See all events** (sentence case, each panel) |
| `src/components/layout/SiteHeader.tsx:431` | Search (terracotta) | **secondary** · md | Search |
| `src/components/layout/SiteHeader.tsx:509-518` | drawer: All products, Wishlist, Track your order, Your account | quiet list rows with icons (navigation, not buttons); hide Your account while accounts are off | unchanged |
| `src/components/layout/SiteHeader.tsx:593` | Track order (desktop) | quiet · sm with icon | unchanged |
| `src/components/layout/SiteFooter.tsx:62` | WhatsApp us | whatsapp · quiet (on dark) | unchanged |
| `src/components/layout/NewsletterForm.tsx:83` | Sign up (cream) | secondary-inverse · md | unchanged |
| `src/components/layout/ConsentBanner.tsx:80,87` | Accept analytics (terracotta) / Decline | both **secondary** · md | unchanged |
| `src/components/layout/ConsentBanner.tsx:103` | Cookie settings | quiet | – |
| `src/components/layout/WhatsAppPreviewModal.tsx:104` | Close (32px) | icon | – |
| `src/components/layout/WhatsAppPreviewModal.tsx:119` | Copy message | secondary · md, success "Copied" | unchanged |
| `src/components/layout/WhatsAppPreviewModal.tsx:127` | Done (terracotta) | secondary · md | Done |
| `src/components/legal/ContactWhatsApp.tsx:12` | Message us on WhatsApp (forest) | whatsappSolid · md (only action on the page) | unchanged |
| `src/components/account/LoginClient.tsx:110` | Send me a code | primary · md · full, `loading` | **Send code** / **Sending…** |
| `src/components/account/LoginClient.tsx:141` | Sign in | primary · md, `loading` | Sign in / **Checking…** |
| `src/components/account/LoginClient.tsx:144` | Send a new code | quiet · sm | **Resend code** / "Resend in 30 s" |
| `src/components/account/LoginClient.tsx:147` | Use another email | quiet · sm | **Use a different email** |
| `src/components/account/SignOutButton.tsx:18` | Sign out | secondary · md | Sign out |
| `src/components/account/MyOrders.tsx:56,58` | View / Invoice | quiet · sm | **View order** / **Invoice** |
| `src/components/order/TrackOrderClient.tsx:109` | Track | primary · md | **Track order** |
| `src/components/order/TrackOrderClient.tsx:156` | Cancel order (terracotta outline) | danger · md | Cancel order |
| `src/components/order/TrackOrderClient.tsx:148` | Yes, cancel the order (terracotta fill) | danger · md (red outline) | **Yes, cancel order** |
| `src/components/order/TrackOrderClient.tsx:151` | Keep it | secondary · md | **Keep my order** |
| `src/components/order/TrackOrderClient.tsx:177` | Request a return (terracotta outline) | secondary · md | unchanged |
| `src/components/order/TrackOrderClient.tsx:172` | Send return request | primary · md | unchanged |
| `src/components/order/TrackOrderClient.tsx:205` | Write a review: {name} | secondary · sm | **Review {name}** |
| `src/components/order/OrderConfirmedClient.tsx:47` | Track an order | primary · md | Track an order |
| `src/components/order/OrderConfirmedClient.tsx:99` | Send order on WhatsApp (green) | whatsapp · md | **Send order details on WhatsApp** |
| `src/components/order/OrderConfirmedClient.tsx:102` | Track this order | primary · lg (if no Pay button shows; else secondary) | unchanged |
| `src/components/order/OrderConfirmedClient.tsx:106` | Copy tracking link | secondary · md, success "Copied" | unchanged |
| `src/components/order/OrderConfirmedClient.tsx:110` | Print summary | quiet · sm | unchanged |
| `src/components/order/OrderConfirmedClient.tsx:113` | Continue shopping | quiet · sm | **Keep shopping** |
| `src/components/order/OrderConfirmedClient.tsx:210` | Pay now · ₹X | primary · lg, `loading` | **Pay ₹{total}** / **Opening secure payment…** |
| `src/components/order/InvoiceClient.tsx:76` | Track an order | primary · md | unchanged |
| `src/components/order/InvoiceClient.tsx:96` | Print | primary · md | **Print or save as PDF** |
| `src/components/order/InvoiceClient.tsx:99` | Back to the order | quiet · sm | unchanged |
| `src/components/order/OrderView.tsx:104,154` | text links | quiet | – |
| `src/components/reviews/ReviewForm.tsx:139` | (link) | secondary · sm | – |
| `src/components/reviews/ReviewForm.tsx:148` | Back to … | quiet · sm | unchanged |
| `src/components/reviews/ReviewForm.tsx:320` | Send review | primary · md, `loading` | Send review / **Sending…** |
| `src/components/reviews/ProductReviews.tsx:96,136` | star filter / clear | chip · sm / quiet | – |
| `src/components/booking/BookingForm.tsx:305` | dish chips (terracotta tint) | chip · sm | – |
| `src/components/booking/BookingForm.tsx:455` | Send enquiry (green, chat glyph) | **primary** · lg · full, no glyph, `loading` | Send enquiry / **Sending…**; after sending: **Send another enquiry** (secondary) |
| `src/components/booking/BookingForm.tsx:444` | Also send it on WhatsApp | whatsapp · md | unchanged |
| `src/components/booking/CateringConfigurator.tsx:70` | tier select (terracotta when chosen) | secondary · md; chosen = chip-selected look + check | **Choose this package** / **Chosen** |
| `src/components/booking/CateringConfigurator.tsx:132,151` | diet tabs / dish toggles | chip · sm | – |
| `src/app/events/page.tsx:36` | Send an enquiry | primary · md | unchanged |
| `src/app/events/festivals/page.tsx:41` | Book a festival | primary · md | unchanged |
| `src/app/events/festivals/page.tsx:47,103,150,199` | secondary links (about 40px, 8px) | secondary · md | unchanged |
| `src/app/events/artists/page.tsx:58` | Book {artist} (36px terracotta outline) | secondary · sm | unchanged |
| `src/app/not-found.tsx:26,29` | Go to the shop / Back to home | primary · md / secondary · md | **Browse the shop** / Back to home |
| `src/app/error.tsx:40,43` | Try again / Go to the shop | primary · md / secondary · md | unchanged / **Browse the shop** |
| `src/app/global-error.tsx:43,61` | inline styles | keep inline (no CSS there) but 48px, 4px radius, 16px/600 | unchanged |
| `src/app/wishlist/page.tsx:66` | three section links | first primary · md, rest quiet · md | **Shop Telanganam Kitchen** · **Browse handlooms** · **Browse gifts** |

**P1-3 · One terracotta fill per view (Von Restorff, 60-30-10).**
- **What changes** (most of it is already in the P1-2 table):
  - Home event cards → secondary.
  - Product page "Buy now" → secondary.
  - Search, consent and modal buttons → secondary.
  - Cancel order → danger.
  - Selected chips, gallery thumbnails and catering tiers → ink plus beige, not terracotta tint.
  - Checkout, booking and track field errors → `--semantic-error` text and border (`checkout/page.tsx:420-426`, `BookingForm.tsx` error spans, `TrackOrderClient.tsx` alerts, `LoginClient.tsx` alerts). Errors should also carry an icon, not colour alone.
- **One difference from the research:** research §4.2 counts a product card as its own view, which would make every card's Add to bag terracotta. On a grid page that puts 8–20 terracotta buttons on screen, and the squint test then shows nothing standing out. Keep card buttons **secondary**, as the code already does. The research's own B9 ("a colour nothing else uses") supports this.
- **Files:** as listed in P1-2.

**P1-4 · Words say what happens.**
- **What:** apply every label in §1.3 and the research §4.6 wording guide. Use "bag" everywhere and sentence case everywhere. That means removing `uppercase` from the menu-panel buttons (`SiteHeader.tsx:298`), the tile labels (`page.tsx:184`) and the drawer group names (`SiteHeader.tsx:485`), where 15px is fine.
- **Why:** research B2, B7 and §4.6; playbook ch. 03 ("buttons that say what happens").
- **Files:** as in §1.3. Update `tests/e2e.mjs` for the changed words.

**P1-5 · 44px floor and 16px labels everywhere (Fitts, 16px rule).**
- **What:** the Button component sets both, so no target in the P1-2 list stays under 44px. Also fix the controls that are not buttons:
  - `ProductRail.tsx:129` card selects (40px)
  - `SiteFooter.tsx` currency select (36px, 12px)
  - checkout checkboxes: wrap each in a 44px label row (`checkout/page.tsx:720`, `BookingForm.tsx:407`)
  - desktop footer links (28px tall): make them `min-h-11` at every width
- **Files:** as listed.

**P1-6 · Fix: the checkout State drop-down overflows on phones.**
- **What:** add `min-w-0 w-full` to the `<select>` and `min-w-0` to its `<label>` (`src/app/checkout/page.tsx:631-648`). Check the same pattern for the other grid `<label>`s on that page.
- **Why:** at 375px the page is 411px wide and scrolls sideways in the middle of checkout (aesthetic-usability, Baymard S11).

**P1-7 · Fix: the footer newsletter field collapses to 20px on phones.**
- **What:** in `src/components/layout/NewsletterForm.tsx:70`, `flex-1` inside a `flex-col` turns the field's height into a flex basis of 0. Use `h-12 w-full sm:flex-1 text-base`, and make the button `h-12` to match.
- **Why:** the field is visible on every page.

**P1-8 · 16px text in every field (no iPhone zoom).**
- **What:** change these to `text-base`:
  - `SiteHeader.tsx:141` (desktop header search)
  - `ShopCatalogView.tsx:256` (catalog search)
  - the `catalog-sort` select (`ShopCatalogView.tsx:318`)
  - `ProductRail.tsx:137` (card size select)
  - `NewsletterForm.tsx:70`
  - the footer currency select
  - the checkout currency select
- **Why:** the playbook's 16px rule; measured at 12–14px.

### P2: should do (16 items)

| # | What to change | Why | Files |
|---|---|---|---|
| P2-1 | **Product page, phone: show the price on the first screen.** Move name, price and pack sizes directly under the photo; move the long description below the buy box. Make the price at least as big as the name (ch. 03). | Price at y = 854 (below 812); 5-second test fails "how much?" | `src/app/shop/[slug]/page.tsx` (order of blocks), `ProductDetailClient.tsx:113-125` |
| P2-2 | **Bag page, phone: put the main action in the first screen.** A sticky bottom bar "Go to checkout · ₹{subtotal}" (the same pattern as the product page bar), with page padding so it covers nothing (research A7). | Squint and serial position: no terracotta in the first view | `src/app/cart/page.tsx` |
| P2-3 | **Checkout steps and phone summary.** A small step line **Bag → Delivery → Pay → Done** at the top (current step marked). On phones, a collapsed "Order summary · ₹{total}" at the top that opens the item list. | Goal gradient, Zeigarnik, research #6; summary currently after the button on phone | `src/app/checkout/page.tsx` |
| P2-4 | **Hide "0" badges** on the wishlist heart and bag; show the badge only when the count is above 0. | Delete test; playbook ch. 02 "no meaningless badges" | `SiteHeader.tsx:612-616, 626-632` |
| P2-5 | **Home sections, one pattern:** heading + quiet "View all …" on the right, no outlined duplicate. Keep the handloom collection chips as chips. | Delete test, common region (chips and section links looked alike) | `src/app/page.tsx:247-299, 320-327` |
| P2-6 | **Collection pages, phone:** sticky "Filter and sort" bar (secondary, 48px) once the header scrolls; in the sheet, primary "Show N products" plus secondary "Clear all"; applied filters as chips above the grid (they exist). Shorten the space above the first product (title and intro tighter). | Research S7; first product at y = 620 | `src/components/shop/ShopCatalogView.tsx`, `CollectionHeader.tsx` |
| P2-7 | **Top strip tabs:** show all four in the fixed order (Events · Kitchen · Handlooms · Gifts), named as elsewhere ("Telanganam Kitchen", or "Kitchen" where space is tight), 44px. Gifts gets an active state on /gifts. | DESIGN.md order rule; /gifts has no active tab | `SiteHeader.tsx:54-80` (SECTIONS) and `src/data/sections.ts` |
| P2-8 | **Booking form:** primary terracotta "Send enquiry" without the chat glyph; WhatsApp stays as the after-send alternative. | Jakob (green + glyph = WhatsApp), Von Restorff | `src/components/booking/BookingForm.tsx:444-463` |
| P2-9 | **Accounts off → no account entry points.** When `supabasePublicConfig()` is null, hide the header account icon and the drawer "Your account". | Delete test: the icon leads to "accounts are not switched on" | `SiteHeader.tsx:600-606, 518`; `src/lib/supabase/env.ts` |
| P2-10 | **Visible focus on fields:** replace `focus:outline-none focus:border-[var(--accent)]` with the 2px ink ring from the Button system. | Research A6, WCAG 2.4.7 | `checkout/page.tsx:76`, `LoginClient.tsx:15`, `BookingForm.tsx` inputs, `TrackOrderClient.tsx` INPUT, `NewsletterForm.tsx:70`, `ShopCatalogView.tsx:256` |
| P2-11 | **Less motion:** remove the two global press-scales and the nav icon wiggles (see §3). | Playbook ch. 07: motion everywhere feels fake; research §4.5 pressed state | `src/app/globals.css:236-238, 425-432`; `SiteHeader.tsx` nav icons |
| P2-12 | **Add the two small details** in §3 (show where it went; numbers that roll). | Playbook ch. 07 | `ProductRail.tsx`, `SiteHeader.tsx`, `WishlistButton.tsx`, new `src/components/ui/RollingNumber.tsx`, `CartDrawer.tsx`, `cart/page.tsx`, `checkout/page.tsx`, `FreeDeliveryMeter.tsx` |
| P2-13 | **Bag summary row bug:** "DeliveryShown at checkout…" runs together. Give the `<dd>` `text-right` and the row a `gap-4`, or shorten it to "Delivery: at checkout". Drop the repeated "Items (2) ₹340" or the "Subtotal ₹340". | Aesthetic-usability, delete test | `src/app/cart/page.tsx:180-200` |
| P2-14 | **Card size choice that fits:** when sizes are long (sarees, gift boxes), show chips with the short `weightOrMeasure` ("6.2 m", "5.5 m", "400 g"), not truncated selects; use a select only above 3 options, at 16px. | Truncated text on /handlooms and /gifts | `src/components/shop/ProductRail.tsx:44-46, 112-140` |
| P2-15 | **Bag drawer details:** close glyph 20–24px, quantity 16px, Remove as danger with an **Undo** line for 5 s instead of instant loss. | Research §4.2 Danger ("use Undo"), 16px rule | `src/components/shop/CartDrawer.tsx:254-360` |
| P2-16 | **Phone drawer:** the four outlined buttons at the bottom become quiet list rows with icons (Track your order, Wishlist, All products), below the category groups, so the categories stay the focus. | Hick, Von Restorff, Jakob (menus list links, not buttons) | `src/components/layout/SiteHeader.tsx:508-520` |

### P3: nice to have (9 items)

| # | What to change | Why | Files |
|---|---|---|---|
| P3-1 | Footer on phones: make the four link groups collapsible (Events, Shop, Help, Our family) or two columns, so the footer is about 1 screen, not 4. | Miller | `src/components/layout/SiteFooter.tsx` |
| P3-2 | Search with no results: show the four categories and 3 real product names ("Try: Sakinalu, Mutton Masala, Ikat Dupatta"). | Tesler; "karam" gave a dead end | `SiteHeader.tsx` (HeaderSearch, around line 163), `src/lib/search.ts` |
| P3-3 | `/shop` shows the "Sweets & Savouries" banner over "All products". If the owner agrees, use the general "Telangana." banner for /shop. The banner images themselves don't change. | 5-second test mismatch | `src/data/banners.ts` / `CollectionHeader.tsx` |
| P3-4 | Gifts imagery: the Gifts tile and the Gifts section use the ikat dupatta photo, and gift boxes reuse single-product photos. Replace when a real gift-box photo exists; don't invent one. | 5-second test: gifts read as textiles | `src/data/sections.ts:92`, `src/app/page.tsx:315` |
| P3-5 | "[Company name to be confirmed]" and related placeholders on product pages (BUG-004 now also on `/shop/*`). Content fix by the owner. | Trust | `src/app/shop/[slug]/page.tsx:190-205` (details table), `src/data/config.ts:43,102` |
| P3-6 | Product page desktop: make the price the biggest text in the buy box (name 36px → about 32px, price 30px → about 36px). | Playbook ch. 03 "price is biggest" | `src/app/shop/[slug]/page.tsx`, `ProductDetailClient.tsx:118` |
| P3-7 | Order tracking: show the research S9 details that already exist in the order data (status steps, dates, what's in the parcel); nothing invented. | Goal gradient, research S9 | `src/components/order/OrderView.tsx`, `TrackOrderClient.tsx` |
| P3-8 | Bag drawer payment note: one line plus a "How payment works" quiet link. | Delete test | `CartDrawer.tsx:374-378` |
| P3-9 | Research §6 dark-brown-theme button tokens: no page uses the brown theme today (`BROWN_THEME_PATHS = []` in `src/lib/theme.ts`), so add them only if that theme comes back. | Scope | `src/app/globals.css` |

**Totals: 8 P1 items, 16 P2 items, 9 P3 items.**

### Rules kept (plan §6)

- The hero banner is untouched; P3-3 only changes which existing collection banner is used, and only if the owner agrees.
- The Events → Kitchen → Handlooms → Gifts order is kept and enforced (P2-7).
- No ratings, offers, timers or badges are invented. Two badges are removed (P2-4).
- No new npm dependencies: the flight uses the Web Animations API, the rolling numbers use CSS.
- Real prices, products, variants and flows stay. "Buy now", WhatsApp ordering, coupons and the booking tiers all remain; only their look and words change.
- Admin is not touched.

---

## 5. Method and evidence

- **Live site:** http://localhost:3000 (the running dev server, not restarted), 10 Dec 2026. Playwright 1.65 Chromium at 375 × 812 (mobile and touch emulation) and 1366 × 768. The consent choice was pre-set to "declined" so the banner didn't cover the pages.
- **Screens captured:** home, food, handlooms, gifts, shop, sakinalu, ikat-silk-saree, wishlist, login, track, events, book, the empty bag, and the states: phone drawer, phone and desktop search, desktop mega-menu, bag drawer, card added, phone sticky buy bar, bag with 2 items, checkout with 2 items, checkout errors, track error and footer.
- **Files** (scratchpad, not in the repo), all under `/private/tmp/claude-501/s/789410897089/scratchpad/ux-audit/`:
  - `shots/`: screenshots
  - `m/`: side-by-side sheets, including the blurred squint sheets `m/squint1.png` to `m/squint3.png`
  - `metrics.json`: per page: tap targets under 44px, field and button font sizes, terracotta-filled elements, contrast flags
  - `states.json`: feedback times, drawer and footer control sizes, checkout fields
  - `inventory.tsv`: every button and link with its classes
- **Measured feedback:** product page Add to bag → drawer 63–67 ms; card Add to bag → stepper 53–65 ms (both under 400 ms).
- **Not covered:**
  - the order-confirmed and order-tracking views with a real order (that needs placing an order; reviewed from code only)
  - signed-in account pages (accounts are off)
  - the consent banner, which only shows when analytics is configured (reviewed from code)
- **The Next.js dev "N" badge** in the screenshots is the dev tool, not the site.
