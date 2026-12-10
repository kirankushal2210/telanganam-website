# Screen states

UX designer · 10 December 2026 · for the Tjori-inspired redesign

There is one table per in-scope screen. Each table covers the screen's
states:

- **Empty:** nothing to show yet, or no results.
- **Loading:** waiting for something.
- **Error:** something went wrong.
- **Success:** the action worked.
- **Partial:** some of it worked, or something needs attention.

In each table:
- **Today** says what shows now, with `file:line`. **missing** means
  nothing handles that case.
- **Should be** is the target for the designers. The exact words are in
  `copy.md` under the row ID given in brackets, e.g. (CO-12).
- "n/a" means the state can't happen on that screen (for example, static
  pages have no loading).

**Rules for every screen** (interaction-patterns.md, accessibility.md):
- Loading keeps the space the content will take. Anything slower than
  400ms shows progress.
- Buttons that wait show a spinner and their `loadingLabel`, and keep their
  width.
- Errors say what happened and what to do, sit under the field with an
  icon (`FieldError`), and **keep everything typed**.
- Results and bag changes are announced in a polite live region.
- Empty states offer **one** main next step.

**Offline, for every screen.** The site has **no service worker**, so
nothing is cached for offline use on purpose. A page the browser already
has open, or one Next.js has already prefetched, may still work. Moving to
any other page while offline shows the browser's own error. The actions
that need the network are:
- the PIN lookup,
- the server price check,
- the tracking link,
- payment,
- sending an enquiry, a review or a newsletter sign-up,
- reviews loading.

Each has its own error below. For page moves, an offline message (GL-3)
is proposed, but **the builder must first confirm it can be done without a
service worker**. For example, the client error boundary could check
`navigator.onLine` when a navigation fails. If it can't be done, the
browser's own error stays, and that is acceptable.

---

## Home `/` (below the header)

The **home** banner stays exactly as it is. The only addition is the
discreet pause/play button (owner decision 4). Decision 4 covers the home
banner only: the section-page banners on `/food`, `/handlooms` and `/shop`
are in scope for the redesign, and `/gifts` has none (decision 11; site
audit #6). Where a section page keeps a banner with 2+ pictures, the pause
states below apply to it too.

| State | Today | Should be |
|---|---|---|
| Banner: playing | Cross-fades every 5s with no control (`HeroBanners.tsx:30, 94-98`). The code says "Nothing pauses the loop" (`:11-14`). | **New pause button**, bottom corner of the banner, 44×44px, on every banner with 2+ pictures (home; and `/shop`, `/food` if their banners stay). Shows a pause icon. Accessible name "Pause the banner slideshow" (HB-1). Focus ring visible on the picture. |
| Banner: paused by the person | missing | Play icon, name "Play the banner slideshow" (HB-2). Stays paused until pressed again, and while moving between pages if possible (designer's call; not required). Swipe and arrow keys still change the picture. |
| Banner: paused while hovered or focused | missing | The slideshow stops while the pointer is over the banner, or focus is on the banner or its button. It restarts when they leave, **unless** the person pressed pause. The button doesn't change for this, because it isn't the person's choice. |
| Banner: reduced motion | The fade still runs (`HeroBanners.tsx:131-133`). | Same as today on the home banner (decision 4). The pause button covers WCAG 2.2.2. Starting paused under reduced motion is optional (designer to propose; open question Q11). |
| Banner: 1 picture (`/handlooms`) | No loop (`:95`) | No pause button. (`/gifts` has no banner: decision 11.) |
| Banner: loading | The first picture is preloaded and the rest come after load (`:75-91`). The grey box keeps its 2:1 space (`:141`). | Keep as is. |
| Category cards: loading | Images load lazily; the square space is kept (`page.tsx:155-168`). | Keep: reserved 1:1 (or the designer's ratio) with a `--surface-subtle` fill. |
| Category cards: error (image fails) | The grey box shows the white label (`page.tsx:155`). | The label must stay readable on the fallback fill (contrast check). |
| Kitchen tabs and rail: empty | A tab with no visible products is dropped. If all are hidden, the section returns nothing (`HomeShopShowcase.tsx:43, 50`). The heading still shows. | Hide the whole band when there are no products, or show "New batches are on their way. See everything in the kitchen." with a link to `/food` (HM-14). |
| Product rails: loading | The cards render at once (static data). Stock shows "Checking stock…" on the button (`ProductRail.tsx:224`). | Keep. The button keeps its width while checking. |
| Product rails: partial (sold out / low) | "Sold out" or "Only N left" on the photo (`ProductRail.tsx:101-109`). | Keep. Sold-out cards use a grey, readable, disabled button. |
| Card: Add to bag success | Photo flies to the bag; "✓ Added" for 1.5s, then "N in bag" stepper (`ProductRail.tsx:65-70, 181-189`). | Keep. Announce "Added Sakinalu, 250 g, to your bag" politely (missing on cards today: only the visual "Added", `:180` aria-live on the span). |
| Card: at stock or line limit | "All available stock is already in your bag." under the card (`ProductRail.tsx:62`). | Keep (CD-4). |
| Gifts band: empty | `HomeProducts` returns null (`HomeShopShowcase.tsx:129`), leaving a heading and an image with no products. | Show the band only if there are products. |
| Trust facts | Static (`page.tsx:119-124`). | n/a. Keep the facts true (HM-20 to HM-22). |

## Events `/events`

| State | Today | Should be |
|---|---|---|
| Empty | n/a (three fixed pages, `sections.ts:17-42`) | n/a |
| Loading | Static. The first tile image loads eagerly (`EventTiles.tsx:36-37`). | Reserve the 4:3 space. |
| Error | Image fallback: grey (`EventTiles.tsx:29`) | Keep. The text sits below the image, so nothing is lost. |
| Success | n/a | n/a |
| Partial | n/a | n/a |

## Events: Catering `/events/catering`

| State | Today | Should be |
|---|---|---|
| Package chosen | The chip shows "Chosen" with a check, the border goes ink, the page scrolls to the form, and guests and style are **overwritten** (`CateringConfigurator.tsx:80-101`). | The button reads "{package name} chosen", its visible text and name matching (EV-1). Fill the guest count only when it is empty (owner decision 9) and the serving style only when none is chosen (owner decision 13). Announce the choice in a polite status message (EV-2). |
| Dish shortlist: empty | Plain list; nothing chosen | Keep. Hint: "Tap dishes to add them to your enquiry." (EV-3) |
| Dish filter: no results | Can't happen (both diets exist) | n/a |
| Form states | See `/book` below. The same `BookingForm`. | Same as `/book` |
| Partial | The dishes show twice (panel `:133-174` and form `showDishPicker` `:187`). | Show them once (owner decision 13): the shortlist panel stays, and the form shows the chosen dishes as a summary, not a second picker (designer to settle the layout). |

## Events: Festivals `/events/festivals`

| State | Today | Should be |
|---|---|---|
| Empty, loading, error, success | Static page; image preload (`festivals/page.tsx:51-58`) | Reserve the image space. Every action leads to `/book` with the service chosen. |
| Partial | n/a | n/a |

## Events: Book an artist `/events/artists`

| State | Today | Should be |
|---|---|---|
| Empty | n/a (4 sample artists) | If `ARTISTS` is empty: "Artist listings are coming soon. Tell us the occasion and we'll suggest performers." plus Send an enquiry (EV-8) |
| Partial (sample listings) | A note above the grid and a "Sample" tag on each card (`artists/page.tsx:33-49`) | Keep both. The tag needs 4.5:1 contrast on the photo. |
| Loading, error | Static; images | Reserve 4:3 |
| Success | Book {artist} → `/book` with "Artist: {name}" in notes (`:58-65`) | Keep |

## Telanganam Kitchen `/food`, Handlooms `/handlooms`, Gifts `/gifts`, All products and search `/shop`

All four use `ShopCatalogView`. Gifts has no filters.

| State | Today | Should be |
|---|---|---|
| Loading | A server-built grid without filters, while the URL is read (`ShopSectionPage.tsx:16`, `ShopCatalogView.tsx:113-119`). No skeleton is needed. Buttons show "Checking stock…". | Keep. No layout jump when filters from the URL apply. |
| Empty: no match | "No products match these filters." / "No products match "{q}"." + "Try fewer filters or another word." + Clear filters (`ShopCatalogView.tsx:372-381`) | Keep the heading (test). **Filters with no match:** a hint (SC-10) and the button; the active filters stay as removable chips above. **Search with no match** (site audit #13): the hint (SC-10), then the same suggestions as the header search panel, three featured products and the four sections in order (SC-11, reuse `SiteHeader.tsx:105-135`), then a "Clear search" button (SC-12). |
| Empty: Non-veg filter | "Everything in our kitchen is vegetarian." + explanation (`:364-369`) | Keep (test string). |
| Error | n/a (static catalogue) | Offline: cards still show. Stock may stay on "Checking stock…". **Missing:** a timeout. After about 5s, show the price and Add to bag and let checkout do the stock check. Ask builders whether `useVariantStock` can time out. |
| Success | The count updates, "N products" is live (`:294-296`), and filter chips are pressed. | Keep. The drawer button reads "Show N products" (`:481-483`). |
| Partial | Hidden products are left out silently | Fine (they are withdrawn). |
| Filter drawer (phone) | Focus trap, Escape, focus returns (`:430-462`) | Keep. "Clear all" inside the drawer is **missing**. Add it as a quiet button beside "Show N products" (SC-8). |
| Search (`/shop?q=`) | Title "Search results", description, a search field in the controls (`:202-207`) | Keep. A search for a Telugu word works (Telugu search kept; Telugu stays off screens, owner decision 6). |
| Section banner (`/food`, `/handlooms`, `/shop`, `/gifts`) | Banner first: at 1366 the h1 sits at 949px and products at 1147–1298px (site audit #6). `/food` opens on the sweets picture (`banners.ts:59`); `/gifts` shows the general home picture with "Shop all" → `/shop` (`banners.ts:61`) (audit #24). | In scope (decision 11; decision 4 is the home banner only). The page leads with its title and line (SC-14), then products; any banner is short or below (ui-designer, audit #6). **`/gifts`: no banner**; it opens on its heading and the gift boxes (SC-15). |

## Product page `/shop/[slug]`

| State | Today | Should be |
|---|---|---|
| Not found | `notFound()` → 404 page (`shop/[slug]/page.tsx:126`, `not-found.tsx`) | Keep (GL-1). |
| Hidden (withdrawn) | "This product isn't available right now. Please check back soon." (`ProductDetailClient.tsx:106-112`) | Add one next step: "See more in {section}" (PD-1). |
| Loading stock | "Checking stock…" line and main button (`:48-49, 170-171`); the button is disabled | Keep. The main button keeps its 52px and its width. |
| In stock | "In stock" in green (`:177`) | Keep, with text and not colour alone (it is text). |
| Low stock | "Only N left in this size" (`:175`) | Keep. |
| Sold out (this size) | "Sold out in this size. Try another size or check back soon." The buttons read "Sold out" (`:173`). | Keep. Sold-out size chips show "Sold out" as their second line instead of the price (missing today: only the price shows, `:154-157`) (PD-3). |
| Unpriced | "Price on WhatsApp" button disabled; "Ask price on WhatsApp" (`:53, 251-255`) | Keep. (Today every product has a price.) |
| At the limit | "All available stock is in your bag" (`:55`) | Keep. |
| Success: Add to bag | Status "Added N × {name}, {size}, to your bag." and the drawer opens (`:77-79`) | Keep. |
| Success: Buy now | Adds the item, then goes to `/checkout` (`:82-86`) | Keep. |
| Reviews: loading | "Loading reviews…" (`ProductReviews.tsx:65`) | Reserve about 120px so the page doesn't jump. |
| Reviews: error | "Reviews could not be loaded just now." (`:67`) | Add "Try again" (a quiet button that refetches) (PD-15). |
| Reviews: empty | "No reviews of {name} yet." + how to review (`:69-71`) | Keep, shorter (PD-16). |
| Reviews: success | Average, star bars, aspects, list, sort (`:74-183`) | Keep. A star filter with no results can't happen (bars with 0 are disabled). Real, approved reviews only (PD-17). |
| Reviews: store not connected | The API answers with no reviews and `connected: false` (`ProductReviews.tsx:40`); the empty state shows | Keep: the empty state (PD-18, PD-16). Never fill with sample reviews (PD-17). |
| Gallery: image error | Grey box | Keep the ratio. The alt is the product name. |
| Ask about this saree (saree pages only) | **missing** (new; approved, owner decision 9) | A quiet button under the main actions (PD-9). With the number set, it opens WhatsApp with PD-10; while blank, it opens the dialog with its fallback routes (WA-2, WA-6). |
| Sticky bar (phone) | Shows after the main button scrolls away (`:270-295`) | Keep. The page reserves space for it. Focus must not be hidden behind it. |

## Bag drawer (all pages)

| State | Today | Should be |
|---|---|---|
| Empty | "Your bag is empty" + line + Shop Telanganam Kitchen (primary) + Browse handlooms (quiet) (`CartDrawer.tsx:268-286`) | Keep (test strings). Add a quiet "See your saved items" link when the wishlist has items (BD-4). |
| Loading | The drawer opens after hydration; it reads the browser storage | n/a. It only opens on a tap. |
| Error: a line is sold out or withdrawn | "Sold out." / "No longer available." + Remove (`BagLineNotice.tsx:14-22`) | Keep (test). |
| Partial: too many | "Only N left." / "At most 25 per order…" + "Change to N" (`BagLineNotice.tsx:24-35`) | Keep (test "Change to N"). |
| Partial: price changed | "Price changed from ₹145 to ₹150 since you added it." (`:37-42`) | Keep (test). |
| Partial: excluded from total | Red line "Sold-out or no-longer-sold items… are not in this total." (`CartDrawer.tsx:376-378`) | Keep the meaning (test "are not in this total"). Shorter copy in BD-6. |
| Partial: unpriced item | Subtotal reads "Confirm on WhatsApp"; the meter is hidden (`:261, 372`) | Keep. |
| Success: remove | "Removed {name} ({size})." + Undo for 5s (`BagLineNotice.tsx:84-97`) | Keep. |
| Success: Undo pressed | The line comes back; the status line empties, so nothing is announced (`BagLineNotice.tsx:64-81`). **missing** | Announce the restore in the same status line (BN-3). Focus goes to the restored line's quantity stepper. |
| Success: quantity change | The amount rolls (`RollingNumber`) | Keep. Announce "Sakinalu, 250 g: 2 in your bag" (missing: the quantity in the drawer has no live region, `CartDrawer.tsx:335-337`). |
| Free delivery reached | "Free delivery across India" (`FreeDeliveryMeter.tsx:28`) | Keep. |

## Bag `/cart`

| State | Today | Should be |
|---|---|---|
| Loading | "Loading your bag…" with 70vh kept (`cart/page.tsx:102-105`) | Keep. A skeleton of 2 lines plus a summary would jump less (designer). |
| Empty | "Your bag is empty" + Shop Telanganam Kitchen + Browse handlooms (`:106-123`) | Keep (tests). No step line while empty (`:95`). |
| Error / partial lines | As in the drawer (`BagLineNotice`) | As in the drawer. |
| Clear bag | Browser `window.confirm("Remove everything from your bag?")` (`:88`) | An in-page dialog that names both outcomes: "Yes, clear bag" / "Keep my bag" (CT-3 to CT-5). |
| Success: cleared | Shows the empty state | Plus status "Your bag is empty now." (CT-6) |
| Sticky bar (phone) | When the summary button leaves view (`:265-278`) | Keep. |

## Checkout `/checkout`

| State | Today | Should be |
|---|---|---|
| Loading (bag not read yet) | **missing.** Shows "Nothing to check out yet" first, because the server snapshot is empty (`checkout/page.tsx:409`; `CartContext.tsx:94-96`). | "Loading your bag…" with the form space kept, as on `/cart` (CO-1). |
| Empty | "Nothing to check out yet" + Shop Telanganam Kitchen (`:409-423`) | Keep, after loading (CO-2). |
| PIN: looking up | "Finding your area…" (`:626-627`) | Keep. Live region. |
| PIN: found | City, state and area fill in silently; area chips (2+ areas); "Delivery to this PIN code: ₹79, free over ₹999." (`:656-662, 708-718`) | Keep (test strings). Announce what was found (CO-24). Give the chips a visible label (CO-25). City, state and area names come from `/api/pincode` exactly as India Post spells them; designs use marked placeholders. |
| PIN: not found | "We couldn't find this PIN code. Please check it." (`:278`) | Shorter, says what to check (CO-10). |
| PIN: India Post down | "We couldn't reach India Post…" (`:628-631`) | Keep. Shorter (CO-11). |
| PIN not served | n/a: every Indian PIN is served (Hyderabad zone or rest of India) | n/a. Abroad: only the countries in the list (`config.ts:60-77`). |
| Field errors | Shown after leaving a field or on submit, with icon, aria-invalid and describedby (`:257-282, 426-431`) | Keep the errors under each field. |
| Failed Place order (empty or invalid fields) | Focus stays on the button; nothing is announced (`:306-315`). At 375px the button is at about y=1754 and the first error at y=290, so nothing seems to happen (site audit #3). **missing** | 1. Show an error summary box directly above the Place order button, so it is on screen where the person tapped (CO-15). 2. Move focus to the summary heading (`tabindex="-1"`); screen readers read it once on focus (no `role="alert"` too). 3. The summary lists one link per problem, in form order (CO-22). Each link moves focus to its field and scrolls it clear of the pinned header (`scroll-margin-top` = header height). 4. The summary updates as fields are fixed and disappears when none are left. 5. The button never becomes disabled; the person can tap it again. |
| Coupon | Applied / reasons (`:284-297`; `orders.ts:49-71`) | Keep (tests: "WELCOME10 applied", "already been used…"). |
| Bag problems | "Some items in your bag need changing first (see the notes beside them)." (`:318`) | Link "Edit bag" in the message (CO-16). |
| Sweets abroad | Names the items and asks to remove them (`:322-326`) | Keep. |
| Price changed on the server | "Prices have changed… Please refresh the page and check your bag." (`:360`) | Keep (test). Add a "Refresh prices" button (CO-17). |
| Server offline | The order is placed anyway as "offline" price check (`:348-349`) | Fine. No message needed. |
| Placing | "Placing order…" with spinner; double taps ignored (`:299-304, 796-805`) | Keep. |
| Place order error | `result.error` in an alert above the button (`:387-391, 784-792`) | Keep. Input kept. |
| Success | Goes to `/order?no=…&new=1` (`:404-406`) | Keep. |
| Partial: abroad, delivery later | Note + "Confirmed on WhatsApp" in the summary (`:586-597, 918-919`) | Keep (tests). |

## Order confirmation `/order`

| State | Today | Should be |
|---|---|---|
| Loading | "Loading your order…" (`order/page.tsx:15`, `OrderConfirmedClient.tsx:31-36`) | Keep, with the space kept. |
| Not found | "We couldn't find that order on this device" + Track an order (`:39-52`) | Keep (test regex "couldn.t find"). |
| Success: new, UPI link | "Thank you, your order is placed", plus phone note and UPI-link panel (`:88-95, 184-190`) | Keep the heading (OC-1, test). Put the order number straight under it, large (OC-2). Then one "what happens next" line with the payment deadline (OC-3). |
| Success: new, online pay | Razorpay opens by itself (`:159-164`), "Opening secure payment…" | Keep. Before or after the window, the panel shows what to pay, how, and by when (OC-10). |
| Payment unavailable | Reason + "Our team will send a UPI payment link on WhatsApp instead." (`:202, 211`) | Keep (OC-13). |
| Payment failed | "Your payment didn't go through: {reason}" + "Try again · ₹" (`:197-199, 214-218`); the fallback reason repeats the first line (`lib/payments/client.ts:170`) | Split into a heading line and the reason (OC-11); a fallback reason that doesn't repeat it (OC-12). Keep "Try again · ₹" (OC-9). |
| Payment dismissed | "Payment not completed yet." (`:204-205`) | Add the deadline (OC-8). |
| Payment unavailable | "Online payment isn't available… Our team will send a UPI payment link on WhatsApp instead." (`:200-211`) | Keep. |
| Paid | "Payment of ₹ received. Thank you!" (`:166-181`) | Keep. |
| Partial: no tracking link (server not set up) | "Track this order from this device…" (`:128-130`) | Keep. Warn more clearly that tracking works on this device only, and show the number to note (OC-5). |
| Copy link fails | "Open Track this order and copy the link from the address bar." (`:74`) | Keep. |
| Not new (revisit) | Heading "Your order" (`:89`) | Keep. |

## Track `/track`

| State | Today | Should be |
|---|---|---|
| Empty (first visit) | Form with the order number and mobile (`TrackOrderClient.tsx:104-121`) | Keep. A hint under the order number (TR-1). |
| Loading (from a link) | "Opening your order…" (`:123-125`) | Keep, with the space kept. |
| Error: fields | One message for both fields (`:77`) | Per-field errors (TR-2, TR-3). The not-found message keeps the words the test matches (TR-4). |
| Error: not on this device | A 50-word paragraph (`:83`) | Short version with one next step (TR-4). |
| Error: link invalid / server / too many tries | The server message (`:126-131`; `receipt.ts:171-174`; `api/receipt/open/route.ts:14-28`) | Keep the server texts. Add a quiet next-step button below (TR-12) that moves focus to the order number field. |
| Success: own device | OrderView + review links + cancel + return (`:144-194`) | Keep. |
| Success: from link only | "This is your order as it was placed on … For the latest status… message us on WhatsApp" (`:132-141`) | Keep (test "opened from your tracking link"). |
| Cancel: confirm | "Yes, cancel order" / "Keep my order" (`:155-170`) | Keep. |
| Cancel: success | Only the progress changes to "This order was cancelled." (`OrderView.tsx:26-31`) | Status: "Order {no} is cancelled. Anything you paid will be refunded to the same account." (TR-5) |
| Return: request | A textarea with no label text visible, and "Send return request" with no validation (`:180-186`) | A visible label and hint (TR-7, TR-8). The reason is required (**approved, owner decision 9**), with an error if empty (TR-9). After sending, a success status that doesn't assume approval (TR-10). |
| Return window | Shows "within 7 days" even though it isn't confirmed (`:178`) | Only show the days when `returnWindowConfirmed`, as the product page does (TR-6). |
| Partial: awaiting payment | "Awaiting payment. Please pay the UPI link… by {date}" (`OrderView.tsx:70-76`) | Keep. |
| Partial: shipped, no courier yet | "Courier: —" (`OrderView.tsx:88`) | "Courier details coming soon" (OV-1). |

## Shared: wishlist heart (product cards and `/shop/[slug]`)

Checkpoint A-8. The heart is on every card photo (`variant="icon"`) and is
the "Save to wishlist" button on the product page (`variant="text"`),
`WishlistButton.tsx:27-76`. The list is kept in this browser only
(`lib/wishlist.ts`).

| State | Today | Should be |
|---|---|---|
| Not saved | Outline heart. Card: name "Save {name} to wishlist", `aria-pressed="false"` (`:54, 68-69`). Product page: "Save to wishlist" (`:59`). | Keep (🧪 "Save Mutton Masala to wishlist"). |
| Saving (tap) | The heart fills and pops; on a card, the photo flies to the header heart (`:44-48`); the header count goes up. Nothing is announced. **missing** | Keep the fill, pop and fly (none under reduced motion, as today). Add a polite status message (WL-4). |
| Saved | Filled heart in accent. Card: the name changes to "Remove {name} from wishlist" **and** `aria-pressed="true"`. Product page: "Saved" with `aria-pressed`. | Card: keep one name and let `aria-pressed="true"` carry the state (WL-6). Product page: the visible text changes (PD-6), so drop `aria-pressed` there. Colour is not the only cue: the heart is filled. |
| Removing (tap again) | The heart empties; nothing is announced. **missing** | A polite status message (WL-5). No Undo on cards or the product page: tapping again restores it. |
| Remove on `/wishlist` | See the Wishlist table below. | |
| Error: storage blocked | Nothing happens or the save is lost on reload (private browsing). **missing** | Low priority: see the Wishlist table, Error row. |

## Wishlist `/wishlist`

| State | Today | Should be |
|---|---|---|
| Loading | "Loading your wishlist…" (`wishlist/page.tsx:52-55`) | Keep, space kept. |
| Empty | "Nothing saved yet" + Shop Telanganam Kitchen + Browse handlooms + Browse gifts (`:56-79`) | Keep (test). |
| Success | Grouped grids (`:80-91`) | Keep. |
| Remove (heart on a card here) | The card leaves the grid at once; nothing is announced; focus is lost with the card (`wishlist/page.tsx:16-20`, `WishlistButton.tsx:44-48`) | The card leaves; a polite status message with Undo for 5 seconds (WL-5). This is the site's existing remove pattern (interaction-patterns.md:39, DESIGN.md:56, `useUndoableRemove`), not new behaviour. Focus moves to the next card's heart, or the previous one if it was the last. Removing the last item shows the empty state, with focus on its heading. |
| Undo pressed (on `/wishlist`) | n/a today (no Undo) | The card returns to its place; announce it (WL-7); focus goes to its heart. |
| Partial: a saved item withdrawn | Dropped silently (`:20`) | A neutral notice above the grid saying how many saved items are no longer available (WL-2). |
| Error | n/a (browser storage) | If browser storage is blocked: an info notice (WL-8). Missing; low priority. |

## Write a review `/review`

| State | Today | Should be |
|---|---|---|
| Loading | "Loading…" (`review/page.tsx:16`), then "Checking your order…" (`ReviewForm.tsx:65-67`) | Keep. "Checking your order…" in both. |
| Error: no link | "Open this page from your order's tracking link." + explanation (`:32, 68-77`) | Add the button "Track an order" (RV-3). |
| Error: product unknown | "This product could not be found." (`:62-64`) | Add "Browse the shop" (RV-2). |
| Error: product not in order | "This product is not in that order." (`:41`) | Keep. Add the button. |
| Field errors | "Please check the highlighted parts." + per-field errors (`:91-94`) | Move focus to the first error (missing). |
| Sending | "Sending your review…" (`:326`) | Keep. |
| Send error (offline) | "Your review could not be sent. Check your connection and try again." (`:114`) | Keep. The review text is kept (it is). |
| Success | "Thank you for reviewing {name}." + when it appears + review the others + Back (`:121-153`) | Keep (tests). |

## Book `/book`

| State | Today | Should be |
|---|---|---|
| Loading | "Loading booking planner…" (`book/page.tsx:68`) | "Loading the enquiry form…" (BK-3) with the form height kept. |
| Empty | The form; the service is preselected from the link (`BookPageClient.tsx:9`) | Keep. |
| Field errors | Under each field (`BookingForm.tsx:204-208` etc.; `enquiry-rules.ts:53-98`) | Keep. Move focus to the first error (missing). |
| Sending | "Sending your enquiry…" (`:439`) | Keep. |
| Server error | Field errors + "Please check the highlighted fields." (`:133-136`) | Keep. |
| Partial: saved on device only | Shares "Enquiry received… Our team will call you" with the sent case, then "Our server could not be reached…" (`:413-424`) | Own heading (BK-18) and body (BK-19); no "we'll call you" line. The form stays filled; the main button reads "Try sending again" (BK-20). Keep "could not be reached" (test). WhatsApp stays as the second action (WA-2, WA-6 while there's no number). |
| Success | Green box with the reference above the button; the form stays filled; the button becomes "Send another enquiry" (`:413-441`) | Replace the form with the confirmation; move focus to its heading; "Start a new enquiry" clears it (BK-14 to BK-16). **Approved by the owner (decision 9).** |

## Our story `/about`

| State | Today | Should be |
|---|---|---|
| All | Static; image | Reserve the image space. No other states. Facts from `services.ts`. |

## FAQ `/faq`

| State | Today | Should be |
|---|---|---|
| All | Static list (`faq/page.tsx:57-66`) | If grouped with expanders (the designer may choose): all closed by default except the first; each opens with a keyboard; no state is lost on refresh. No loading or error. |

## Contact `/contact`

| State | Today | Should be |
|---|---|---|
| Partial: details missing | "[Phone number to be confirmed]" etc. (`contact/page.tsx:39, 47, 51`; `PolicyPage.tsx:12`) | Keep the visible gaps (CN-2) and add one for WhatsApp (CN-4). This is the owner's to fill (Q1, Q4). |
| WhatsApp with no number | The preview dialog (`ContactWhatsApp.tsx:18`; `WhatsAppPreviewModal.tsx`) | See the WhatsApp dialog below. |

## Policy pages `/shipping-policy`, `/refund-policy`, `/terms`, `/privacy`

| State | Today | Should be |
|---|---|---|
| Partial: owner details missing | "[Dispatch time to be confirmed]" etc. (`Fill`, `PolicyPage.tsx:8-14`) | Keep. The designer styles the gap as clearly unfinished but calm. |
| Others | Static | n/a |

## Footer (all pages)

| State | Today | Should be |
|---|---|---|
| Newsletter: empty | Field + "Sign up" + privacy note (`NewsletterForm.tsx:51-96`) | Keep. |
| Newsletter: invalid | "Enter a valid email address." (`:22`), as text only, no icon, no aria-invalid | `FieldError` with icon + aria-invalid; "Enter an email address like name@example.com" (FT-4). |
| Newsletter: sending | "Adding…" (`:87`) | Renamed to match the button (FT-5). |
| Newsletter: success | "You're on the list. See you at the next festival!" / already (`:38`) | Keep (test "already on the list"). |
| Newsletter: server / offline | Server message, or "We couldn't reach the server…" (`:42-45`) | Keep. The typed email is kept (it is; it only clears on success). |
| WhatsApp us | Opens the dialog (`SiteFooter.tsx:66`) | See below. |
| Phone / Instagram | Hidden while blank (`:71-76`) | Keep. |
| Links: privacy | Listed twice: Help column (`SiteFooter.tsx:46`) and policy row (`:127`). Site audit #25. | Once, in the policy row (FT-8). |
| Links: Our family | "Our story" plus only brands with a website, so Telangana Dhaba is missing (`:100-105`). Site audit #25. | Add Telangana Dhaba linking to `/events/artists`, same tab (owner decision 12; FT-9). |

## Shared: WhatsApp message dialog

| State | Today | Should be |
|---|---|---|
| Number set | Opens wa.me in a new tab (`CartContext.tsx:249-255`) | Keep. |
| Number blank | "WhatsApp message ready" / "Copy this message and send it to us on WhatsApp" + Copy message + Done (`WhatsAppPreviewModal.tsx:81-120`) | **Owner fills in the number (Q1).** Until then: a title that doesn't promise WhatsApp (WA-1); a line saying the number isn't on the site yet (WA-2); links to routes that work today: Track your order, Send an enquiry, and Go to checkout when the bag has items (WA-6); the close button renamed (WA-3). |
| Copy failed | Ignored silently (`:44-46`) | "Couldn't copy. Select the message and copy it yourself." (WA-4) |

## Shared: 404 and error pages

| State | Today | Should be |
|---|---|---|
| 404 | "We couldn't find that page" + Browse the shop + Back to home (`not-found.tsx:15-36`) | Keep. Add the four sections as links in mandatory order (GL-1). |
| Page error | "Something went wrong on this page" + Try again + Browse the shop + reference (`error.tsx:28-46`) | Keep. Offline variant (GL-3), only if the builder confirms it can be done without a service worker. |
