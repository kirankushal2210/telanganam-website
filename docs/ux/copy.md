# Interface copy

UX designer · 10 December 2026 · for the Tjori-inspired redesign

These are the words for every in-scope screen.

**How each row works**
- **Current** is the text on the site today.
- **Proposed** is the new text, or **Keep**.
- **file:line** is where the text lives. **new** means the text doesn't
  exist yet.
- **Why** gives the reason. ⚑ means the owner must confirm a fact first.
  🧪 means a test checks this text, so it is kept or the change is safe for
  the test.

**Rules followed** (DESIGN.md → Buttons → Wording; brand.md):
- Sentence case. Indian English. ₹ with Indian grouping.
- A verb first on buttons, saying what happens. The amount goes in the
  label when money moves.
- Repeated buttons name their thing, or have a full aria-label.
- No "Submit", "Click here", "Shop now" or "Proceed".
- Facts come only from `src/data/` and the policy pages. No invented
  offers, ratings, timings or certifications.
- **The header is not changed.** No header string appears here.
- **Telugu:** no new Telugu text. Telugu was taken off the screens on
  7 December 2026 (commit `df0b559`). Owner decision 6 (10 Dec 2026): Telugu stays
  off the screens; Telugu search keeps working (Q10, answered).

`{braces}` are values filled in by the code: `{name}` is the product name,
`{size}` the chosen size, `{no}` the order number, `{deadline}` the payment
deadline (from `paymentDeadline()`), `{phone}` the customer's mobile.

**Count:** 227 rows. 192 propose a change: 123 change an existing string
(some only add to it) and 69 add a string or state that doesn't exist
today. The other 35 rows are **Keep**: the Proposed cell is exactly "Keep"
(or "Keep ⚑"), meaning no change, recorded for builders and tests. Rows
that start "Keep, then add…" or "Keep visible text…" change something, so
they count as changes.

---

## Home: hero banner pause button (owner decision 4)

The banner itself is unchanged. This is the one new control. It is an
icon-only button, so it has no visible text, but it needs these accessible
names.

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| HB-1 | Pause button, accessible name while playing | (none) | Pause the banner slideshow | new (`HeroBanners.tsx`, inside the `<section>` at :121-174) | WCAG 2.2.2. Says what happens. Icon variant needs an `aria-label`. |
| HB-2 | Same button, accessible name while paused | (none) | Play the banner slideshow | new | A label change rather than `aria-pressed`, so the name says what the next press does. |
| HB-3 | Tooltip on hover or focus (optional) | (none) | Same text as HB-1 or HB-2 | new | Only if the designer adds a tooltip. It must be dismissible (1.4.13). |
| HB-4 | Screen-reader status when paused or played | (none) | No announcement | new | The button's name change is enough. Avoid extra chatter. |

## Home: sections below the banner

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| HM-1 | Category section heading | Shop by category | Everything Telangana, in one place | `page.tsx:147` | Events isn't shopping. This is the brand's own tagline (`config.ts:4`). |
| HM-2 | Category card craft line: Events (now screen-reader only) | Catering, festivals & folk artists | Catering, festivals and folk artists, across Hyderabad and Telangana | `page.tsx:178` (reads `sections.ts:183`) | Make it visible (Tjori principle 4). True per `sections.ts:48`. |
| HM-3 | Craft line: Telanganam Kitchen | Masalas & pindi vantalu | Stone-ground masalas and handmade pindi vantalu | `page.tsx:178` (`sections.ts:73`) | Names the craft. True per `sections.ts:70`. |
| HM-4 | Craft line: Handlooms | Pochampally & Gadwal sarees | Pochampally ikat and Gadwal, handwoven | `page.tsx:178` (`sections.ts:84`) | Both are handwoven (`catalog.ts:684-686, 762-764`). Covers dupattas and fabric too. |
| HM-5 | Craft line: Gifts | Boxes for weddings & festivals | Masalas, pindi vantalu and ikat, boxed for gifting | `page.tsx:178` (`sections.ts:93`) | Says what's inside. True per `catalog.ts:98`. Note: the header doesn't read `line`, so changing it doesn't touch the header. |
| HM-6 | Category card action: Events | Plan an event | Keep | `page.tsx:103` | Verb plus thing. |
| HM-7 | Category card action: Kitchen | Shop kitchen | Shop the kitchen | `page.tsx:104` | Reads as English. Tjori uses "Explore", but ours says what happens. The designer may use "Explore {section}" as a quiet link only if HM-2 to HM-5 are visible. |
| HM-8 | Category card actions: Handlooms, Gifts | Shop handlooms / Shop gifts | Keep | `page.tsx:105-106` | |
| HM-9 | Events band heading | Events & celebrations | Keep | `page.tsx:201` | |
| HM-10 | Events band intro | What are you planning? Pick one, tell us the date and the number of guests, and we confirm the rest on WhatsApp. | Pick what you're planning and tell us the date and number of guests. Our Hyderabad team plans the rest with you on WhatsApp or a call. | `page.tsx:204-205` | Matches `/book` (`book/page.tsx:25-27`): replies on WhatsApp **and** calls. |
| HM-11 | Events card link: artists | About the artists | Keep | `page.tsx:89` | Listings are samples, so "meet" would overpromise. |
| HM-12 | Kitchen band intro (new paragraph under the heading) | (none) | Stone-ground masalas and handmade pindi vantalu from our Hyderabad kitchens. | new, after `page.tsx:243` | Every band gets one line (editorial rhythm). Text is `sections.ts:70`. |
| HM-13 | Kitchen tabs "View all" on the All tab | View all | View all kitchen products | `HomeShopShowcase.tsx:100` | The link must make sense on its own (accessibility.md). |
| HM-14 | Kitchen band, no products (new state) | (section renders empty) | New batches are on their way. See everything in the kitchen. | new (`HomeShopShowcase.tsx:50`) | Empty state with one next step. Hide the band if preferred. |
| HM-15 | Handlooms band heading | Handlooms & traditional textiles | Handlooms from Pochampally and Gadwal | `page.tsx:263` | Names the real places. "Traditional textiles" is vague. |
| HM-16 | Handloom collection: Silk (craft line, if shown as a card) | Silk | Silk: Pochampally double ikat and Gadwal silk | `page.tsx:270` | True (`catalog.ts:680-695, 779-784`). |
| HM-17 | Handloom collection: Cotton | Cotton | Cotton: ikat sarees and dupattas | `page.tsx:271` | True (`catalog.ts:719-747, 801-823`). |
| HM-18 | Handloom collection: By the metre | Fabric by the metre | Fabric by the metre: Pochampally ikat, 44 inches wide, cut to order | `page.tsx:272` | True (`catalog.ts:845`). Also see SC-5 for consistent naming. |
| HM-28 | Handloom card cue: Silk (new) | (none; today a chip "Silk", `page.tsx:270`) | Shop silk sarees → `/handlooms?fabric=silk` | new, home Handlooms band (`docs/designs/home.html` HL cards) | Verb + what you get, like HM-6 to HM-8. True: both silk pieces are sarees (`catalog.ts` ikat-silk-saree, gadwal-saree, `subType: "silk"`). If a silk dupatta is added, change to "Shop silk". |
| HM-29 | Handloom card cue: Cotton (new) | (none; chip "Cotton", `page.tsx:271`) | Shop cotton sarees and dupattas → `/handlooms?fabric=cotton` | new, same band | True: the cotton pieces are ikat-cotton-saree and ikat-dupatta (`subType: "cotton"`). |
| HM-30 | Handloom card cue: Fabric by the metre (new) | (none; chip "Fabric by the metre", `page.tsx:272`) | Shop fabric by the metre → `/handlooms?fabric=fabric` | new, same band | Same name as HM-18 and SC-5. True: ikat-fabric (`subType: "fabric"`). |
| HM-19 | Gifts band heading | Gifts & festive hampers | Gift boxes for weddings and festivals | `page.tsx:298` | Our catalogue says "gift boxes" and "packed for weddings and festivals" (`catalog.ts:94-96`). |
| HM-20 | Trust row heading (screen-reader only today) | Why shop with Telanganam | Good to know before you order | `page.tsx:327` | Make it visible. Plain, not salesy. |
| HM-21 | Trust fact 4 title and body | Track every order / Use your order number and mobile number on the tracking page. | Track every order / Your confirmation page gives you a tracking link that opens on any phone or computer. | `page.tsx:123` | Tracking by number only works on the ordering device (`TrackOrderClient.tsx:83`). ⚑ This is only true while the receipt key is set in production. If not, keep the current text. |
| HM-22 | New trust fact (when online payment is off) | (none) | Pay by UPI link / Place your order now. Our team confirms it and sends a UPI payment link. | new, `page.tsx:119-124` | The payment question comes up in every group (users.md). The text follows `ProductDetailClient.tsx:344`. Show the online variant when Razorpay is on: "Pay by UPI, card or net banking at checkout." |
| HM-23 | Craft stories band heading (new band) | (none) | Craft stories | new | Tjori principle 5. **Approved by the owner (decision 7)**, using only four facts from `src/data`: Pochampally double ikat, Gadwal's GI-tagged interlocked border, stone-ground masalas, about 300 artists through Telangana Dhaba. No other claims in this band. |
| HM-24 | Story card 1 | (none) | **Pochampally double ikat** / The pattern is dyed into the threads before a single row is woven. / Link: Explore Pochampally ikat → `/handlooms?fabric=silk` | new | True per `page.tsx:265-266` and `catalog.ts:686`. |
| HM-25 | Story card 2 | (none) | **Gadwal's GI-tagged interlocked border** / The body and the contrast silk border are interlocked on the loom by the kuttu technique. / Link: See the Gadwal saree → `/shop/gadwal-saree` | new | Word for word from `catalog.ts:764` ("the body and the contrast silk border are interlocked on the loom by the kuttu technique"; "GI-tagged"). No body fabric named: the two versions are silk-cotton and pure silk (`catalog.ts:773, 780`). Owner decision 7. |
| HM-26 | Story card 3 | (none) | **Stone-ground in our own kitchen** / Whole spices roasted and ground in small batches, the Pakka Telangana way. / Link: Explore masalas → `/food?category=masalas` | new | True per `catalog.ts:69-71`. |
| HM-27 | Story card 4 | (none) | **The Telangana Dhaba stage** / About 300 artists on the Telangana Dhaba stage in 3 months. / Link: See the artists → `/events/artists` | new | Word for word from `PROOF_STATS` (`services.ts:55-58`: "~300 artists", "on the Telangana Dhaba stage in 3 months"). No "folk" and no "first": keep to the data. Owner decision 7. |

## Collection pages: `/food`, `/handlooms`, `/gifts`, `/shop`

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| SC-1 | Search label (all products) | SEARCH (uppercase, tracked) | Search products | `ShopCatalogView.tsx:239-241` | No capitals (DESIGN.md). |
| SC-2 | Filter group: diet | Veg / non-veg | Veg or non-veg | `ShopCatalogView.tsx:58` | Plain words, no slash. |
| SC-3 | Filter group: taste | Pindi vantalu | Sweet or savoury | `ShopCatalogView.tsx:66` | Says what the choice is. The options are Savoury and Sweet. |
| SC-4 | Filter group: kitchen size | Pack size | Keep | `ShopCatalogView.tsx:74` | |
| SC-5 | Fabric option | By the metre | Fabric by the metre | `ShopCatalogView.tsx:87` | Same name as the home page and menu (`sections.ts:161`). The 🧪 "Cotton" chip is unchanged. |
| SC-6 | Phone filter button | Filter / Search and filter (+ count) | Keep | `ShopCatalogView.tsx:307-308` | 🧪 "Filter". |
| SC-7 | Sort control visible label | (screen-reader only: "Sort products") | Sort | `ShopCatalogView.tsx:311-313` | A visible label helps on phones. Keep the full screen-reader text. |
| SC-8 | Filter drawer: clear button | (none) | Clear all | new, beside `ShopCatalogView.tsx:481` | People can reset without closing the drawer. Quiet variant. |
| SC-9 | Filter drawer title | Filter | Filter products | `ShopCatalogView.tsx:473` | Clearer dialog name. |
| SC-10 | No-match hint | Try fewer filters or another word. | Remove a filter, or try another word, like sakinalu or saree. | `ShopCatalogView.tsx:376` | Concrete examples from the catalogue. 🧪 "No products match" is kept (`:374`). |
| SC-11 | Search with no match: suggestions (new) | (none) | Try: {featured product}, {featured product}, {featured product} / then four section chips: Events · Telanganam Kitchen · Handlooms · Gifts | new, under `ShopCatalogView.tsx:376` | Audit #13. The same content as the header search panel (the first 3 `featured` products, then `CATEGORY_GROUPS` in order, as `SiteHeader.tsx:105-135` shows). Build it in the shop view; the header file stays frozen (decision 10). Only for a search with no match; a filter with no match keeps SC-12. |
| SC-12 | No-match button, search only | Clear filters | Clear search | `ShopCatalogView.tsx:380` | When only `q` is set, say what it clears. Keep "Clear filters" when filters are set. |
| SC-13 | Bulk band | Wedding favours & bulk hampers / … / Request bulk quote | Keep | `ShopCatalogView.tsx:408-415` | Verb first, says what happens. |
| SC-14 | Collection header: `/food` | Telanganam Kitchen / Stone-ground masalas and handmade pindi vantalu from our Hyderabad kitchens. | Keep the words; move them to the top | `ShopCatalogView.tsx:222` (`sections.ts:70`) | Audit #24 and #6. Section banners are in scope (owner decision 11; decision 4 covers the home banner only). The page leads with this title and line, then products; any banner is short or below (ui-designer, audit #6). The line already names masalas and pindi vantalu, so the sweets-first banner no longer speaks for the page. Same for `/handlooms` and `/shop`. |
| SC-15 | Collection header: `/gifts` | Gifts / Gift boxes pairing our masalas, pindi vantalu and ikat for weddings and festivals. | Keep the words, as the first thing on the page | `ShopCatalogView.tsx:222` (`sections.ts:90`) | Audit #24. **Owner decision 11: no banner on `/gifts`.** The page opens on this heading and the gift boxes. |

## Product card (every grid and rail)

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| CD-1 | Add to bag | Add to bag | Keep | `ProductRail.tsx:224` | 🧪 `/^Add to bag$/`. The aria-label "Add to bag: {name}, {size}" is 🧪 too (`:222`). |
| CD-2 | Added announcement (new, polite live region) | (visual "Added" only) | Added {name}, {size}, to your bag. | new, `ProductRail.tsx:65-70` | Bag changes must be announced (accessibility.md). |
| CD-3 | Ask price button | Ask price | Keep visible text. aria-label: Ask the price of {name} on WhatsApp | `ProductRail.tsx:211` | A repeated short label needs a full name (DESIGN.md). |
| CD-4 | Stock badges, stepper, limit notice | Sold out / Only {n} left / {n} in bag / All available stock is already in your bag. | Keep | `ProductRail.tsx:62, 107, 187` | Already clear. |

## Product page `/shop/[slug]`

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| PD-1 | Withdrawn product | This product isn't available right now. Please check back soon. | This product isn't available right now. + link: See more in {section} | `ProductDetailClient.tsx:109` | One next step (empty state rule). |
| PD-2 | Size legend for handlooms | Size or length | Size or fabric | `ProductDetailClient.tsx:114` | Gadwal and the dupattas choose a fabric (sico/silk, cotton/silk-cotton), not a length (`catalog.ts:772-784, 811-823`). Food stays 🧪 "Pack size". |
| PD-3 | Sold-out size chip (second line) | ₹{price} | Sold out | `ProductDetailClient.tsx:155-157` | The size's state shows before tapping. Text, not just grey. |
| PD-4 | In-stock line | In stock | Keep | `ProductDetailClient.tsx:177` | |
| PD-5 | Main button, quantity, Buy now, sticky bar | Add to bag · ₹{total} / Decrease and Increase quantity / Buy now / Add {size} · ₹{total} | Keep | `ProductDetailClient.tsx:199, 211, 227-228, 237, 292` | Follows DESIGN.md. 🧪 "Increase quantity", `/^Buy now$/`. |
| PD-6 | Wishlist text button, saved state | Saved | Saved to wishlist | `WishlistButton.tsx:59` | "Saved" alone is unclear out of context. The screen-reader name already adds the product. Because the visible text changes, drop `aria-pressed` on this text button (`:58`); the status message (WL-4) confirms the change. |
| PD-7 | Delivery fact: add dispatch time when set | Free over ₹999 in Hyderabad city and over ₹1,999 across India. The charge for your PIN code is shown at checkout. | Keep, then add: Dispatched {dispatchTime}. (only when `policies.dispatchTime` is set) | `ProductDetailClient.tsx:312-313` | Delivery timing is the top unknown (users.md G2). ⚑ Q3. |
| PD-8 | Payment fact (online off) | Order now; we confirm it and send a UPI payment link. | Place your order now. Our team confirms it and sends a UPI payment link on WhatsApp. | `ProductDetailClient.tsx:344` | Says who does what, and where. "Order now" reads like a sales push. |
| PD-9 | Ask about a saree (new, saree pages only) | (none) | Ask about this saree on WhatsApp | new, near `ProductDetailClient.tsx:256` | High-value buyers want to ask first (users.md G3). Uses the existing WhatsApp route. **Approved by the owner (decision 9)** for saree pages. Dupattas and fabric were not part of the approval, so they don't get it. While the number is blank it opens the dialog (WA-2). |
| PD-10 | WhatsApp message for PD-9 | (none) | Namaste Telanganam. I have a question about {name} ({size}): | new | Same pattern as the existing messages (`ProductDetailClient.tsx:88-93`). Approved with PD-9. |
| PD-11 | Gift line on gift-box pages (new) | (none) | Sending it as a gift? Enter the receiver's address at checkout and add your message there. | new, gift boxes only, under `PurchaseFacts` | Gift options on the product page (research R4). ⚑ Add "A message card is included" only if the owner confirms (Q7). |
| PD-12 | Help box heading | Need help? | Questions? | `shop/[slug]/page.tsx:319` | Shorter. The box also gains a Contact us link (PD-13). |
| PD-13 | Help box: contact link (new) | (none) | Ask us: Contact us | new, `shop/[slug]/page.tsx:322-336` | A route to a person from the product page. |
| PD-14 | Related heading / link | More in {category} / View all | More in {category} / View all {category} | `shop/[slug]/page.tsx:348, 354` | The link must make sense alone, e.g. "View all Telangana masalas". |
| PD-15 | Reviews: error | Reviews could not be loaded just now. | Reviews couldn't load just now. + quiet button: Try again | `ProductReviews.tsx:67` | Give a way to retry. |
| PD-16 | Reviews: how to review | Bought it? Open your order's tracking link (…) and choose Review beside the product. Only verified buyers can review, and every review is checked by our team before it appears. Track an order | Bought it? Open your order's tracking link and choose Review {name}. Reviews come only from buyers and are checked before they appear. Link: Track an order | `ProductReviews.tsx:192-195` | Shorter. Matches the real button label "Review {name}" (`TrackOrderClient.tsx:220`). |
| PD-17 | Reviews: the rule (no visible text) | (n/a) | Show only real reviews: approved reviews from `GET /api/reviews?product=` (`api/reviews/route.ts:11, 25`; `ProductReviews.tsx:36`). No placeholder, sample or invented review, rating or count ever ships. With none, or with the review store not connected (`connected: false`), show the empty state. | `ProductReviews.tsx:64-74` | Truth rules (brand.md). Designs may mark placeholders for layout only. |
| PD-18 | Reviews: empty state (exists) | No reviews of {name} yet. + how to review | Keep "No reviews of {name} yet.", then PD-16 | `ProductReviews.tsx:70-71` | Already says it plainly. No star summary, no "0 reviews", no "Be the first" promise beyond PD-16. |

## Bag drawer

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| BD-1 | Dialog name | Your Telanganam shopping bag | Your bag | `CartDrawer.tsx:218` | Matches the visible heading. Shorter for screen readers. |
| BD-2 | Heading, empty title and buttons | Your bag ({n}) / Your bag is empty / Shop Telanganam Kitchen / Browse handlooms | Keep | `CartDrawer.tsx:250-253, 274, 281, 284` | 🧪 "Your bag is empty", "Shop Telanganam Kitchen". |
| BD-3 | Empty body | Add masalas, pindi vantalu or handlooms and they will appear here. | Add masalas, pindi vantalu, sarees or gift boxes and they'll appear here. | `CartDrawer.tsx:277-278` | Names all three shop sections. |
| BD-4 | Empty: wishlist link (new, only when the wishlist has items) | (none) | See your saved items | new, under `CartDrawer.tsx:284` | Brings back saved items. Quiet link. |
| BD-5 | Subtotal when an item has no price | Confirm on WhatsApp | Price on WhatsApp | `CartDrawer.tsx:372` | The same words as the product page (`ProductDetailClient.tsx:53`). |
| BD-6 | Excluded-lines note | Sold-out or no-longer-sold items, and any amount above what is in stock, are not in this total. | Sold-out and withdrawn items, and anything above the stock left, are not in this total. | `CartDrawer.tsx:377` and `cart/page.tsx:230` | Plainer. 🧪 keeps "are not in this total". |
| BD-7 | Delivery and payment note (online off) | Delivery added at checkout. No online payment yet: we confirm and send a UPI link. | Delivery is added at checkout. There is no online payment yet: we confirm your order and send a UPI link. | `CartDrawer.tsx:384` | Full sentences. 🧪 keeps "no online payment yet". |
| BD-8 | Quantity announcement (new) | (none) | {name}, {size}: {qty} in your bag | new, `CartDrawer.tsx:335-337` | Bag changes must be announced. |
| BD-9 | Footer actions | Go to checkout · ₹{subtotal} / View full bag / Order on WhatsApp | Keep | `CartDrawer.tsx:390-424` | Follows DESIGN.md. |

## Bag line notices (drawer and bag page)

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| BN-1 | Over the per-order limit | At most {n} per order; message us for a bulk quote. | You can order up to {n} of one size. For more, ask us for a bulk quote. | `BagLineNotice.tsx:29` and `orders.ts:109` | Says the rule, then the way forward. 🧪 "Change to N" (`:32`) unchanged. |
| BN-2 | Other notices | Sold out. / No longer available. / Only {n} left. / Price changed from ₹… to ₹… since you added it. / Removed {name} ({size}). Undo | Keep | `BagLineNotice.tsx:17, 30, 40, 89-92` | 🧪 several. Already clear. |
| BN-3 | Undo done (new, polite status) | (the status empties; nothing is announced, `BagLineNotice.tsx:64-81`) | {name} ({size}) is back in your bag. | new, same `role="status"` line (`BagLineNotice.tsx:84`) | Results are announced (accessibility.md). Matches "Removed {name} ({size})." Bag drawer and `/cart`. Clears after 5 seconds like the remove message. |

## Bag `/cart`

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| CT-1 | Empty body | Add masalas, pindi vantalu or handlooms to start an order. | Add masalas, pindi vantalu, sarees or gift boxes to start an order. | `cart/page.tsx:113` | Same as BD-3. |
| CT-2 | Subtotal when unpriced | On WhatsApp | Price on WhatsApp | `cart/page.tsx:224` | Same as BD-5. |
| CT-3 | Clear bag: confirm (replaces `window.confirm`) | Remove everything from your bag? [OK] [Cancel] | Dialog title: Clear your bag? / Body: This removes all {n} items. | `cart/page.tsx:88` | DESIGN.md: a confirmation names both outcomes. A browser "OK" doesn't. |
| CT-4 | Clear bag: confirm button | OK | Yes, clear bag | new (dialog) | Names the outcome. Danger variant. |
| CT-5 | Clear bag: cancel button | Cancel | Keep my bag | new (dialog) | Names the safe outcome. Secondary. |
| CT-6 | Clear bag: done status | (none) | Your bag is empty now. | new | Confirms what happened (polite). |
| CT-7 | Other summary text | Clear bag / Loading your bag… / Order summary / Delivery: Added at checkout for your PIN code or country / payment note / Order on WhatsApp instead / More from Telanganam Kitchen | Keep | `cart/page.tsx:91, 104, 208, 214, 233-235, 259, 283` | Clear. 🧪 the "no online payment yet" note. |

## Checkout `/checkout`

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| CO-1 | Loading the bag (new) | (shows "Nothing to check out yet" first) | Loading your bag… | new, before `checkout/page.tsx:409` | Stops the empty state flashing. Same text as `/cart`. |
| CO-2 | Empty body | Add Telanganam masalas, pindi vantalu, or handlooms to your bag first. | Add something to your bag first: masalas, pindi vantalu, sarees or gift boxes. | `checkout/page.tsx:416` | Plainer. Names all sections. |
| CO-3 | Form heading | Delivery | Delivery details | `checkout/page.tsx:480` | Clearer than one word. The step line still says "Delivery". |
| CO-4 | Required-fields note (new) | (none) | Fields marked * are needed to deliver your order. | new, under `checkout/page.tsx:480` | Half of sites don't explain required marks (Baymard S4 in 01-research). |
| CO-5 | Gift hint (new) | (none) | Sending a gift? Enter the receiver's name and address. The mobile number below gets our payment link and the courier's call, so add any second number in the gift message. | new, above `checkout/page.tsx:484` | One phone field serves the payer and the receiver (`shipping-policy/page.tsx:113`). This is honest about it. ⚑ Q6. |
| CO-6 | Mobile label | Mobile (WhatsApp) * | Mobile number (WhatsApp) * | `checkout/page.tsx:499` | Clearer. 🧪 `getByLabel(/Mobile/)` still matches. |
| CO-7 | Mobile hint (new) | (none) | We send order updates and the payment link here. The courier may call it. | new, under `checkout/page.tsx:510` | Says why we ask (Baymard S4: 47% don't). True per `OrderConfirmedClient.tsx:93` and `shipping-policy/page.tsx:113`. |
| CO-8 | Email label | Email (optional, for the order receipt) | Email (optional) | `checkout/page.tsx:534` | No receipt email is sent: there is no mail code outside sign-in. ⚑ Q14. If receipts are emailed later, restore the hint. |
| CO-9 | Email error | Check the email address. | Enter an email like name@example.com, or leave it empty. | `checkout/page.tsx:264` | Says how to fix it. |
| CO-10 | PIN not found | We couldn't find this PIN code. Please check it. | We couldn't find this PIN code. Check the 6 digits. | `checkout/page.tsx:278` | Says what to check. |
| CO-11 | PIN lookup down (state guessed) | We couldn't reach India Post, so we filled in the state from your PIN. Please check your city. | India Post isn't answering, so we filled in the state from your PIN. Check your city. | `checkout/page.tsx:630` | Shorter. |
| CO-12 | PIN lookup down (no guess) | We couldn't check this PIN right now. Type your city and choose your state. | Keep | `checkout/page.tsx:631` | Clear. |
| CO-13 | Gift note label | Gift or packing note (optional) | Gift message or packing note (optional) | `checkout/page.tsx:735` | "Message" is the word gift senders look for. |
| CO-14 | Gift note placeholder | Greeting card note or spice preference | e.g. Happy Sankranti! With love, Asha | `checkout/page.tsx:740` | Shows what a message looks like. A placeholder example, not a fact. Don't promise a card (⚑ Q7). |
| CO-15 | Error summary heading on submit (new) | (none) | 1 thing to fix before you place the order. / {n} things to fix before you place the order. | new, directly above the Place order button (`checkout/page.tsx:784`, where `submitError` shows) | Audit #3: today focus stays on the button and nothing is announced. On a failed submit, show this box above the button, move focus to its heading (`tabindex="-1"`), so screen readers read it once. No `role="alert"` as well, or it is read twice. |
| CO-22 | Error summary items (new) | (none) | One link per problem, in form order: {field label}: {the field's own error}. Example: "Mobile number: Enter a 10-digit mobile number." | new, inside CO-15 | Each link moves focus to its field and scrolls it clear of the pinned header. The error under the field stays (FieldError). The field's error text is reused, not rewritten. |
| CO-23 | Error summary link labels (new) | (none) | Full name · Mobile number (abroad: Mobile with country code) · Email · PIN code (abroad: Postcode or ZIP) · City or town · State · House or flat and street | new, inside CO-15, before each field's error (CO-22) | One per field that can fail (`checkout/page.tsx:257-280`), in form order (`:484-721`). Short forms of the visible labels, so people match link to field. Country, the abroad state, area and gift note can't fail, so they have none. The field error text follows unchanged (CO-10 for PIN not found). 🧪 `tests/e2e.mjs:190` checks the body contains "Enter your name.": repeating it in the summary is safe. |
| CO-24 | PIN found (new, polite status) | (live region stays empty when found, `checkout/page.tsx:617-633`) | Found {city}, {state}. Check the city and pick your area. | new, same live region (`:617-633`) | Today city and state fill in silently. {city} and {state} are what `/api/pincode` returns (`api/pincode/route.ts:48-56`): city is India Post's most common district (else block), state its most common state. Shown exactly as India Post spells them. "pick your area" only when there are 2+ areas; else "Check the city." |
| CO-25 | Area chips label (new visible label) | (aria-label only: Areas for this PIN code, `:711`) | Your area (from India Post) | new, above the chips (`:708-718`) | Shown when India Post returns 2+ post offices. The chips are India Post office names as returned (delivery offices first, up to 6 shown of 12, `route.ts:50-55`; `checkout/page.tsx:713`), never edited or invented. Group name = this label. Designs keep "[India Post area]" placeholders. |
| CO-16 | Bag problems | Some items in your bag need changing first (see the notes beside them). | Some items in your bag have changed. Check the notes beside them, or edit your bag. + link: Edit bag | `checkout/page.tsx:318` | Gives the way out. |
| CO-17 | Server price changed: action (new) | (none) | Refresh prices | new, after `checkout/page.tsx:360` | One tap instead of "refresh the page". 🧪 "Prices have changed" kept. |
| CO-18 | Summary heading | Items ({n}) | Your order ({n} items) | `checkout/page.tsx:811` | Reads as a summary. |
| CO-19 | Coupon: unknown code | That code isn't valid. | We don't recognise that code. Check the spelling. | `orders.ts:49` | Says how to fix it, no blame. |
| CO-20 | Payment note (online off) | Nothing is charged now. After you place the order, our team confirms it on WhatsApp or a call and sends a UPI payment link. | Keep | `checkout/page.tsx:780` | Already says what happens. |
| CO-21 | Other checkout text | Full name * / Choose state / Delivery to this PIN code: … / Place order · ₹{total} / Placing order… / Apply / Edit bag | Keep | `checkout/page.tsx:485, 674, 659-660, 804, 802, 887, 466, 814` | 🧪 all of these. |

## Order confirmation `/order`

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| OC-1 | Heading (new order) | Thank you, your order is placed | Keep | `OrderConfirmedClient.tsx:89` | 🧪 "your order is placed". |
| OC-2 | Order number line, directly under the heading (new) | (number only shown lower, in OrderView) | Order {no} | new, after `OrderConfirmedClient.tsx:90` | The thing to keep goes first (peak-end). Large, selectable. |
| OC-3 | What happens next (online off), merging the two notes | Keep your order number to track it. We'll confirm the order on WhatsApp or a call to {phone}. / Our team confirms the order and sends a UPI payment link on WhatsApp. Unpaid orders are cancelled after 24 hours. | What happens next: our team confirms your order on WhatsApp or a call to {phone}, then sends a UPI payment link. Please pay by {deadline}. Unpaid orders are cancelled after {paymentWindowHours} hours. | `OrderConfirmedClient.tsx:93, 187-188` | One clear "next" with a real deadline (`paymentDeadline()`). The hours come from `SITE_CONFIG.paymentWindowHours` (`config.ts:34`, 24 today), never typed in. 🧪 keeps "sends a UPI payment link". ⚑ The value is a suggested default (Q2). |
| OC-4 | Tracking link note (link exists) | Your tracking link opens this order on any phone or computer. It is also in the WhatsApp message. | Keep this link. It opens your order on any phone or computer, and you'll need it to leave a review. It's also in the WhatsApp message. | `OrderConfirmedClient.tsx:129` | The link is the key to everything after the order (users.md). |
| OC-5 | Tracking note (no link) | Track this order from this device with your order number and mobile number. | Tracking works on this device only. Note your order number: {no}. | `OrderConfirmedClient.tsx:130` | Warns clearly. |
| OC-6 | Print button | Print summary | Print this order | `OrderConfirmedClient.tsx:117` | Names the thing. |
| OC-7 | Not found body | Use order tracking with your order number and mobile number. | Open the tracking link from your confirmation or our WhatsApp message. Or track with your order number on the device you ordered from. | `OrderConfirmedClient.tsx:46` | Gives the route that works on any device. 🧪 heading "couldn't find" kept (`:43`). |
| OC-8 | Payment dismissed | Payment not completed yet. | Payment not completed yet. Pay by {deadline} to keep your order. | `OrderConfirmedClient.tsx:205` | Says the consequence and the time. |
| OC-9 | Other buttons and payment text | Track this order / Send order details on WhatsApp / Copy tracking link / Link copied / Keep shopping / Pay ₹… / Try again · ₹… / Opening secure payment… / Payment of ₹… received. Thank you! | Keep | `OrderConfirmedClient.tsx:106-120, 174, 216-217` | 🧪 "Copy tracking link". Follows DESIGN.md. |
| OC-10 | Online payment on: before paying | Pay ₹{total} to confirm your order. / UPI, cards and net banking, in a secure Razorpay window. Unpaid orders are cancelled after {paymentWindowHours} hours. | Pay ₹{total} to confirm your order. / Pay by UPI, card or net banking in a secure Razorpay window. Please pay by {deadline}. Unpaid orders are cancelled after {paymentWindowHours} hours. | `OrderConfirmedClient.tsx:207, 212` | Only when Razorpay keys are set (`online.enabled`). Same words as HM-22 and FQ-11 (online on), plus the real deadline, like OC-3. The button stays "Pay ₹{total}" (OC-9). |
| OC-11 | Payment failed: heading line | Your payment didn't go through: {reason} | Your payment didn't go through. / then {reason} on its own line | `OrderConfirmedClient.tsx:197-199` | One sentence ends; the reason follows as the next line. No colon joining two sentences. Button stays "Try again · ₹{total}" (OC-9). |
| OC-12 | Payment failed: fallback reason | The payment did not go through. Nothing was charged. | Try again, or choose another way to pay in the payment window. | `lib/payments/client.ts:170` | Shown when Razorpay gives no reason. It no longer repeats OC-11. "Nothing was charged" is dropped until confirmed: a failed payment can still leave a debit that the bank reverses. ⚑ Q27. Razorpay's own reason (`e.error.description`) is shown as it comes. |
| OC-13 | Online payment unavailable | Online payment isn't available for this order right now. {reason} / Our team will send a UPI payment link on WhatsApp instead. | Keep | `OrderConfirmedClient.tsx:202, 211` | Clear, with the fallback. |

## Order details panel (confirmation, track)

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| OV-1 | Courier not set yet | Courier: — | Courier details coming soon | `OrderView.tsx:88` | A dash reads as an error. |
| OV-2 | History heading | Updates | Order updates | `OrderView.tsx:188` | Clearer alone. |
| OV-3 | Status, payment and invoice labels | Placed / Packed / Shipped / Delivered; Awaiting payment: our team will send a UPI link; Proforma invoice (PDF) / Download GST invoice (PDF) | Keep | `orders.ts:326-332`; `OrderView.tsx:19, 158` | 🧪 "Proforma invoice (PDF)". |

## Track `/track`

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| TR-1 | Order number hint (new) | (none) | Starts with TLG-. It's on your confirmation page. | new, under `TrackOrderClient.tsx:107` | Helps people find the right number. The format is real (`orders.ts:142`). |
| TR-2 | Missing order number (new, per field) | Enter your order number and the 10-digit mobile number used at checkout. (one message for both) | Enter your order number, starting with TLG-. | `TrackOrderClient.tsx:77` (split) | Per-field errors with `aria-invalid` on the right field. |
| TR-3 | Missing or wrong mobile (new, per field) | (same message) | Enter the 10-digit mobile number you ordered with. | `TrackOrderClient.tsx:77` (split) | Same. |
| TR-4 | Not found on this device | No order with that number and mobile on this device. Orders open here on the phone or computer they were placed from; on any other device, open the tracking link from your confirmation page or WhatsApp message, or message us on WhatsApp. | No order with that number and mobile on this device. To see it on any device, open the tracking link from your confirmation page or our WhatsApp message. | `TrackOrderClient.tsx:83` | About half the length, with one next step. 🧪 keeps "No order with that number". |
| TR-5 | Cancel: done (new status) | (only the progress bar changes) | Order {no} is cancelled. Anything you paid will be refunded to the same account. | new, after `TrackOrderClient.tsx:159` | Confirms what happened. Refund wording is from `:153`. |
| TR-6 | Return body | Handlooms can be returned unused within {7} days of delivery. Food items can't be returned. | Handlooms can be returned unused, with tags and packing{, within N days of delivery}. Food can't be returned. | `TrackOrderClient.tsx:178` | Only show the days when `returnWindowConfirmed` is true, as the product page does (`ProductDetailClient.tsx:322`). ⚑ Q15. |
| TR-7 | Return reason label (visible, new) | (placeholder only: What's wrong with it?) | What's wrong with it? | `TrackOrderClient.tsx:182` | A visible label (accessibility.md). |
| TR-8 | Return reason hint (new) | (none) | For example: a flaw in the weave, or the wrong length. | new | Helps people write a useful reason. |
| TR-9 | Return reason empty (new error) | (sends with an empty reason) | Tell us what's wrong so we can help. | new | The reason is needed for staff to decide (`orders.ts:451-457`). Making it required is **approved by the owner (decision 9)**. |
| TR-10 | Return: sent (new status) | (no message) | Return requested for order {no}. Our team will review it and reply on WhatsApp. | new, after `TrackOrderClient.tsx:183` | Confirms it without assuming approval: staff approve or decline first (`orders.ts:469-474`, `refund-policy/page.tsx:44`). |
| TR-11 | Other track text | Track your order / intro / Track order / Opening your order… / link-only note / Cancel this order / Cancel order / Yes, cancel order / Keep my order / Request a return / Send return request / Review what you bought / Review {name} | Keep | `TrackOrderClient.tsx:96-220` | 🧪 "opened from your tracking link", "Cancel this order". |
| TR-12 | Link error: next step (new) | (none) | Track with your order number | new, under the link error (`TrackOrderClient.tsx:126-131`) | Quiet button. Moves focus to the order number field on the same page (`TrackOrderClient.tsx:104-107`). The server's error words above it are kept (`receipt.ts:171-174`). |

## Wishlist `/wishlist`

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| WL-1 | Intro | Products you have saved with the heart. They are kept in this browser on this device. | Things you've saved with the heart. They're kept in this browser only, so they won't show on another phone or computer. | `wishlist/page.tsx:48` | Says what "this browser" means in practice. |
| WL-2 | Withdrawn items (new, partial) | (dropped silently) | {n} saved item is no longer available. / {n} saved items are no longer available. | new, near `wishlist/page.tsx:20` | Explains why the count dropped. |
| WL-3 | Empty state | Nothing saved yet / Tap the heart on any product to keep it here for later. / Shop Telanganam Kitchen / Browse handlooms / Browse gifts | Keep | `wishlist/page.tsx:61-76` | 🧪 "Nothing saved yet". |
| WL-4 | Saved (new status message, polite) | (none; the heart fills, no announcement) | Saved {name} to your wishlist. | new, `WishlistButton.tsx:44-48` | Results are announced (accessibility.md). One shared live region, as for CD-2. |
| WL-5 | Removed (new status message, polite) | (none) | Removed {name} from your wishlist. + Undo (5 seconds) | new, `WishlistButton.tsx:44-48`; on `/wishlist` the card also leaves the grid (`wishlist/page.tsx:16-20`) | Not a new behaviour: it applies the existing site pattern, interaction-patterns.md → Bag feedback ("Remove acts at once with Undo for 5 seconds", line 39) and DESIGN.md → Cart (line 56), using the bag's `useUndoableRemove`. On cards and the product page there's no Undo: tapping the heart again restores it. |
| WL-6 | Heart on a card: name | Save {name} to wishlist / Remove {name} from wishlist (changes with state, plus `aria-pressed`) | Save {name} to wishlist (always) with `aria-pressed` true or false | `WishlistButton.tsx:54, 68-69` | A name that changes and a pressed state together are read as "Remove X, pressed", which is confusing. Keep one name and let `aria-pressed` carry the state. 🧪 "Save Mutton Masala to wishlist" still matches. |
| WL-7 | Wishlist Undo done (new, polite status) | (none) | {name} is back in your wishlist. | new, with WL-5 | Same pattern as BN-3. No size: the wishlist saves products, not sizes (`lib/wishlist.ts`). |
| WL-8 | Storage blocked (new, info notice) | (nothing; the heart seems to work but nothing is kept) | We can't save items in this browser, so your wishlist won't be kept. Check that this site is allowed to store data, or try another browser. | new, top of `/wishlist` and with WL-4 when a save fails (`lib/wishlist.ts`) | Says what happened and what to try. Builder detects a failed browser-storage write. Low priority. |

## Write a review `/review`

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| RV-1 | Loading (route) | Loading… | Checking your order… | `review/page.tsx:16` | The same message as the next step (`ReviewForm.tsx:66`). |
| RV-2 | Unknown product | This product could not be found. | We couldn't find this product. + button: Browse the shop | `ReviewForm.tsx:63` | Not a dead end. |
| RV-3 | No or invalid link: button (new) | (none) | Track an order | new, after `ReviewForm.tsx:74` | Not a dead end. The error text (`:32`) and explanation (`:72-74`) are kept. |
| RV-4 | Form error | Please check the highlighted parts. | {n} things to fix: see the notes below each one. | `ReviewForm.tsx:93, 112` | Says how many and where. Colour isn't the only cue. |
| RV-5 | Other items: link text | {product name} | Review {product name} | `ReviewForm.tsx:141` | Verb plus thing, the same as the track page. |
| RV-6 | Other review text | Write a review / Your review of / Verified buyer / Send review / Sending your review… / Thank you for reviewing {name}. / Choose a star rating. | Keep | `ReviewForm.tsx:337, 169, 171, 327, 326, 125`; `reviews.ts:103` | 🧪 several. |
| RV-7 | Error summary link labels (new) | (none) | Overall rating · {part name} rating (e.g. Taste rating) · Title · Your review · Recommend · Your name · City | new, inside RV-4 | One per field that can fail (`reviews.ts:100-134`), in form order (`ReviewForm.tsx:179-303`), as "{label}: {error}" like CO-22. Short forms without "*". "Would you recommend it?" becomes "Recommend", so the line reads "Recommend: Say whether you would recommend it." Part names come from the product's aspects (`ReviewForm.tsx:195`). |

## Book `/book` (and the form on `/events/catering`)

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| BK-1 | Intro | Share your event date, guest estimate, and dishes or stations of interest. Our Hyderabad team replies on WhatsApp and calls back with a tailored quote. | Tell us the date, roughly how many guests, and what you'd like. Our Hyderabad team replies on WhatsApp or calls you with a quote. | `book/page.tsx:25-27` | Plainer, the same facts. |
| BK-2 | How booking works, step 3 | Our cooks, serving crew, and artists arrive on schedule and run the celebration end to end. | Our cooks, serving crew and artists arrive and run the celebration end to end. | `book/page.tsx:58-59` | "On schedule" is a promise. ⚑ Restore it if the owner wants it. |
| BK-3 | Loading the form | Loading booking planner… | Loading the enquiry form… | `book/page.tsx:68` | Names what's loading. |
| BK-4 | Service label | Service required * | What do you need? * | `BookingForm.tsx:186` | A question reads more warmly than a form term. |
| BK-5 | Date label | Event date | Event date (if you know it) | `BookingForm.tsx:213` | The date is optional (`enquiry-rules.ts`). |
| BK-6 | Guests label | Estimated guests | Number of guests (roughly) | `BookingForm.tsx:236` | Plainer. |
| BK-7 | Area label | Area / Venue | Area or venue | `BookingForm.tsx:261` | No slash. |
| BK-8 | Serving style: default option | Decide together on call | Not sure yet: decide on the call | `BookingForm.tsx:279` | Plainer. |
| BK-9 | Dish chips label | Shortlisted dishes | Dishes you'd like (optional) | `BookingForm.tsx:297` | Says it's optional. |
| BK-10 | Phone label | Phone / WhatsApp * | Mobile number (WhatsApp) * | `BookingForm.tsx:337` | The same as checkout (CO-6). |
| BK-11 | Notes label | Additional notes | Anything else? (optional) | `BookingForm.tsx:363` | Warmer, says it's optional. |
| BK-12 | Service missing | Please select a service. | Choose what you need from the list. | `enquiry-rules.ts:53` | Matches BK-4. Says how to fix it. |
| BK-13 | Date in the past | The event date has already passed. | Choose today or a later date. | `enquiry-rules.ts:70` | Says how to fix it, not what's wrong. |
| BK-14 | Success heading (sent to our team) | (none) | Enquiry sent | new, above `BookingForm.tsx:415` | Only when the server saved it. Heads the confirmation that replaces the form. The device-only case has its own heading (BK-18). |
| BK-15 | Success body | Enquiry received. Your reference is {ref}. Our team will call you on the number you gave to plan the details. | Your reference is {ref}. Our team will call you on {phone} to plan the details. | `BookingForm.tsx:416-417` | Shows the number so they can spot a typo. 🧪 the reference format ENQ-… is unchanged. |
| BK-16 | Start over | Send another enquiry (resends the same details) | Start a new enquiry (quiet; clears the form) | `BookingForm.tsx:440` | Prevents duplicates. **Approved by the owner (decision 9).** |
| BK-17 | Other booking text | Tell us about your occasion / Choose a service / Send enquiry / Sending your enquiry… / Also send it on WhatsApp / the device-only note | Keep | `book/page.tsx:21`; `BookingForm.tsx:197, 439-440, 432, 421-422` | 🧪 `/send enquiry/i`, "could not be reached". |
| BK-18 | Device-only heading (new; server not reached) | (shares "Enquiry received…" with the sent case, `BookingForm.tsx:415-418`) | Enquiry not sent yet | new, `BookingForm.tsx:413-424` when `savedOnDeviceOnly` | Today this case also says "Enquiry received… Our team will call you", which isn't true: our team doesn't have it. The form stays filled (it isn't replaced as in BK-14). |
| BK-19 | Device-only body | Our server could not be reached, so this enquiry is saved on this device only. Please also send it on WhatsApp below so it reaches us. | Our server could not be reached, so we haven't received it yet. It's saved on this device as {ref}. Try sending it again. | `BookingForm.tsx:421-422` | Says what happened and the next step. 🧪 "could not be reached" kept. BK-15 ("Our team will call you…") is not shown in this case. |
| BK-20 | Device-only main button | Send another enquiry | Try sending again | `BookingForm.tsx:440` | Same action as today (it resends the same details), named for this case. Here a resend is wanted, not a duplicate. "Also send it on WhatsApp" stays as the second action; with no number it opens the dialog (WA-2, WA-6). |

## Events pages

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| EV-1 | Catering: package button, both states | Choose this package / Chosen (`aria-pressed`; no package name in either) | Choose {package name} / {package name} chosen | `CateringConfigurator.tsx:73-103` | WCAG 2.5.3 label in name: the visible text **is** the accessible name in both states, so no `aria-label`. The name is in the text, so repeated buttons are told apart (DESIGN.md). The check icon stays. Because the text now says the state, drop `aria-pressed` (same rule as PD-6); the status message EV-2 confirms the choice. Names from `CATERING_TIERS` (`services.ts:152, 167, 182`), e.g. "Choose Dawath at home" / "Dawath at home chosen". |
| EV-2 | Catering: package chosen (new announcement) | (none) | {package name} chosen. It's added to the enquiry form below. | new, `CateringConfigurator.tsx:80-101` | Explains the jump to the form. It doesn't say the form is "filled in": a typed guest count and a chosen serving style now stay (**owner decisions 9 and 13**). |
| EV-3 | Catering: dish panel hint | Select any signature dish to include it in your catering quote. | Tap dishes to add them to your enquiry. | `CateringConfigurator.tsx:122` | There is no instant "quote". It goes into the enquiry. |
| EV-4 | Festivals: second hero button | Book folk artists | See the folk artists | `festivals/page.tsx:45` | It opens the artists page and doesn't book anything. |
| EV-5 | Festivals: section intro | Traditional kitchen prep, serving, dappu percussion, and setup managed respectfully for your custom. | Kitchen prep, serving, dappu and setup, planned around your family's customs. | `festivals/page.tsx:73-74` | Plainer. Same meaning as `services.ts:218`. |
| EV-6 | Festivals: cultural package button | Plan celebration | Enquire about {title} | `festivals/page.tsx:152` | It was the same vague words on two buttons. Now it names the thing, like the festival cards (`:103`). |
| EV-7 | Festivals: station package button | Add a {title} | Enquire about a {title} | `festivals/page.tsx:203` | "Add" sounds like the bag. It opens an enquiry. |
| EV-8 | Artists: empty list (new) | (none) | Artist listings are coming soon. Tell us the occasion and we'll suggest performers. + Send an enquiry | new, `artists/page.tsx:40` | Empty state with one next step. |
| EV-9 | Other events text | Events headings, intros and "Send an enquiry" / tile links / "Book a festival" / "Enquire about {title}" / sample note / "Book {artist}" | Keep | `events/page.tsx:24-37`; `EventTiles.tsx:49`; `festivals/page.tsx:42, 103`; `artists/page.tsx:35, 64` | Already clear and true. |

## Our story `/about`

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| AB-1 | Pindi vantalu standard | Sakinalu, Ariselu, Chekkalu, and Sunnundalu made fresh with jaggery, sesame, and pure ghee. | Sakinalu, chekkalu, ariselu and sunnundalu, made in small batches. The sweets use jaggery and ghee. | `about/page.tsx:116-117` | Today it implies sakinalu and chekkalu contain jaggery and ghee. They don't (`catalog.ts:337-341, 385-389`). |
| AB-2 | Gadwal standard (new list item) | (none) | **Gadwal sarees:** woven in Gadwal, with the body and silk border interlocked on the loom (a GI-tagged weave). | new, after `about/page.tsx:124` | Gadwal is sold but missing from the standards. True per `catalog.ts:764, 793`. |
| AB-3 | Intro: "without middlemen" | …directly to your pantry, wardrobe, and family celebrations, without middlemen. | Keep ⚑ | `about/page.tsx:27-29` | The owner confirms that handlooms are bought direct from weavers (Q17). |

## FAQ `/faq`

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| FQ-1 | Page heading | Freshness, handloom care & ordering FAQ | Questions and answers | `faq/page.tsx:48` | Short and plain. Topics become group headings (FQ-2). |
| FQ-2 | Group headings (new, if grouped) | (none) | Events · Food · Handlooms · Delivery and payment | new | Easier to scan. Fixed order: the first three follow the section order (DESIGN.md:15-22, Events first); "Delivery and payment" covers all three, so it goes last. Decided here, not left to the designer. |
| FQ-3 | Masalas answer | …stone-ground in small batches inside our own kitchen with zero fillers or artificial colour. | We follow the kitchen standards of Pakka Telangana (SR Nagar and Kompally): whole spices are roasted and stone-ground in small batches in our own kitchen, with no fillers. | `faq/page.tsx:16` | "No artificial colour" isn't in the catalogue. ⚑ Restore it if confirmed (Q9). |
| FQ-4 | Pindi vantalu question | How long do pindi vantalu stay fresh, and can you ship outside Hyderabad? | Keep | `faq/page.tsx:19` | |
| FQ-5 | Pindi vantalu answer | Yes, we pack … in food-grade airtight pouches and boxes. Dry snacks stay crisp for 25–30 days; Ariselu and Garijalu are best enjoyed within 18–20 days. | Yes, we deliver them across India in sealed food-grade packs. Shelf life from the day they're made: ariselu 18 days, garijalu 20, chekkalu 25, sakinalu, murukulu and bellam gavvalu 30, sunnundalu 35, and nuvvula undalu 45. Each product page shows its batch and best-before date. | `faq/page.tsx:20` | The old answer put nuvvula undalu (45 days) and sunnundalu (35) under "25–30". Figures from `catalog.ts`. "Sealed food-grade packs" is from `shipping-policy/page.tsx:101`. ⚑ See Q18 (the stock system uses other numbers). |
| FQ-6 | Handloom sourcing answer | Yes. Every Pochampally ikat silk saree, cotton saree, dupatta and length of ikat yardage comes straight from handloom weavers in Bhoodan Pochampally (…2021). | Our Pochampally ikat sarees, dupattas and fabric come from handloom weavers in Bhoodan Pochampally, named one of the UNWTO's Best Tourism Villages in 2021. Our Gadwal sarees are woven in Gadwal, Jogulamba Gadwal district. | `faq/page.tsx:24` | Adds Gadwal, which is sold. "Straight from" ⚑ Q17. |
| FQ-7 | Care answer: add Gadwal | Silk sarees should be dry-cleaned only… Cotton … cold-washed… | Keep, then add: Gadwal sarees: dry clean the first few times, store folded in muslin and refold every few months. | `faq/page.tsx:28` | From `catalog.ts:792`. |
| FQ-8 | Guest count answer | Home dawaths start from 25 guests upwards… Weddings, family functions, and corporate buffets scale from 50 to 1,500+ guests… | Home dawaths start at 25 guests. Weddings and functions run from 100 to 1,500+ guests, and corporate events and thalis from 30 to 500+, served on istharaku or as a buffet. | `faq/page.tsx:32` | "From 50" contradicts the packages (`services.ts:154, 169, 184`). |
| FQ-9 | Advance booking answer | …booking 10–21 days ahead ensures availability… reach out via WhatsApp and we confirm same-day. | Tell us your date as early as you can. Send an enquiry and our team will confirm whether we're free. | `faq/page.tsx:36` | "10–21 days" and "same-day" are promises not in config. ⚑ Restore with the owner's real numbers (Q9). |
| FQ-10 | New Q: delivery cost | (none) | **How much is delivery?** Hyderabad city (PIN codes 500001 to 500100): ₹79, free on orders of ₹999 or more. Rest of India: ₹149, free on orders of ₹1,999 or more. The free amount is counted after any coupon, and checkout shows the charge for your PIN code before you order. | new | From `config.ts:22-25` and `shipping-policy/page.tsx:43-57`. Builders should read the amounts from config, not type them in. |
| FQ-11 | New Q: payment | (none) | **How do I pay?** (online off) There's no online payment yet. Place your order, and our team confirms it and sends a UPI payment link on WhatsApp. Orders not paid within {paymentWindowHours} hours are cancelled at no cost. (online on) Pay by UPI, card or net banking in a secure Razorpay window at checkout. | new | From `checkout/page.tsx:776-780` and `refund-policy/page.tsx:35`. {paymentWindowHours} comes from `config.ts:34` (24 today), never typed in. |
| FQ-12 | New Q: track and cancel | (none) | **How do I track or cancel my order?** Open the tracking link from your confirmation page or our WhatsApp message. You can cancel any time before the order ships. | new | From `refund-policy/page.tsx:30-34`. |
| FQ-13 | New Q: returns | (none) | **Can I return something?** Handlooms can be returned unused, with their tags and packing{, within N days of delivery}. Food and gift boxes can't be returned, unless they arrive damaged or wrong. | new | From `refund-policy/page.tsx:41-50`. The days appear only when confirmed (Q15). |
| FQ-14 | New Q: abroad | (none) | **Do you deliver outside India?** Yes, to {country list}. Masalas, savoury pindi vantalu and handlooms can travel. Fresh sweets, and boxes that hold them, stay in India. Our team confirms the delivery charge on WhatsApp before dispatch, and prices are charged in rupees. | new | From `shipping-policy/page.tsx:62-90` and `config.ts:57-77`. |
| FQ-15 | Closing line and buttons | Still planning an order or event? / Browse the shop / Plan an event | Didn't find your answer? / Browse the shop / Plan an event + quiet link: Contact us | `faq/page.tsx:71-79` | Adds the route to a person. |

## Contact `/contact` and policy pages

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| CN-1 | Intro while the WhatsApp number is blank | The quickest way to reach us is WhatsApp. … | Keep when the number is set. While it is blank: To follow an order, use Track your order with your order number. For events, bulk orders or a price question, send an enquiry and our team will call you on the number you give. (Links: Track your order → `/track`; Send an enquiry → `/book`) | `contact/page.tsx:23-24` | Names routes that work today, the same ones as WA-6 (Q1). |
| CN-2 | Gap marker | [{label} to be confirmed] | Keep | `PolicyPage.tsx:12` | Truth rule: a visible gap, never a guess. |
| CN-3 | Other contact and policy text | Message us on WhatsApp / See also: … policy links | Keep | `ContactWhatsApp.tsx:20`; `PolicyPage.tsx:54-58` | Clear. |
| CN-4 | WhatsApp gap on Contact (new) | (no line; only the WhatsApp button, `ContactWhatsApp.tsx:18`) | WhatsApp: [WhatsApp number to be confirmed] | new, in the "Reach us" list (`contact/page.tsx:33-52`), using `Fill` (`PolicyPage.tsx:12`) | Same pattern as Phone and Support email (CN-2). Shown only while `SITE_CONFIG.whatsapp` is blank (Q1); then the number shows. |

## Footer

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| FT-1 | Help link | Freshness & care FAQ | Questions and answers | `SiteFooter.tsx:43` | Matches FQ-1. |
| FT-2 | Help link | Shopping bag | Your bag | `SiteFooter.tsx:44` | The site says "bag" everywhere else. |
| FT-3 | Newsletter body | Festival boxes, fresh batches and the odd offer. A few emails a year, no more. | Keep ⚑ | `NewsletterForm.tsx:57` | "A few emails a year" is a promise. The owner confirms it (Q19). |
| FT-4 | Newsletter invalid email | Enter a valid email address. | Enter an email address like name@example.com. | `NewsletterForm.tsx:22` and `api/newsletter/route.ts:34` | Says how to fix it. Show it with `FieldError` (icon) and `aria-invalid`. |
| FT-5 | Newsletter sending | Adding… | Signing up… | `NewsletterForm.tsx:87` | Matches the button "Sign up" (🧪 kept). |
| FT-6 | Photo note | Product and event photographs are illustrative until studio photography is ready | Product and event photos are illustrative until our studio photos are ready. | `SiteFooter.tsx:137` | Plainer, with a full stop. |
| FT-7 | Other footer text | WhatsApp us / Festival post / Sign up / the success messages | Keep | `SiteFooter.tsx:68`; `NewsletterForm.tsx:54, 88, 38` | 🧪 "already on the list", "Sign up". |
| FT-8 | Help column: privacy link | Privacy policy | (remove from Help; keep "Privacy" in the policy row) | `SiteFooter.tsx:46`; kept at `:127` | Audit #25: the same page is listed twice. The policy row already holds all four policies. |
| FT-9 | Our family: Telangana Dhaba (new) | (none: only brands with a website are listed, `SiteFooter.tsx:101`) | Telangana Dhaba → `/events/artists` (same tab) | new, after `SiteFooter.tsx:105` | Audit #25; brand.md names it. It has no website (`services.ts:369-380`). **Owner decision 12** sets the link to the Book an artist page. List order: Our story, Pakka Telangana, Telangana Dhaba. |

## Shared: WhatsApp message dialog

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| WA-1 | Title | WhatsApp message ready | Your message is ready | `WhatsAppPreviewModal.tsx:82` | It only shows when WhatsApp can't open, so don't promise WhatsApp. |
| WA-2 | Instruction (number blank) | Copy this message and send it to us on WhatsApp | Copy this message to keep it. Our WhatsApp number isn't on the site yet, so use one of these instead: | `WhatsAppPreviewModal.tsx:100` | Today it gives no number, so it's a dead end. Points only to routes that work now (WA-6). No promise of "soon". Drop this line and WA-6 once the number is set (Q1). |
| WA-3 | Close button | Done | Close | `WhatsAppPreviewModal.tsx:119` | Says what happens (nothing was "done"). |
| WA-4 | Copy failed (new) | (silent) | Couldn't copy. Select the message and copy it yourself. | new, `WhatsAppPreviewModal.tsx:44-46` | An error must say something. |
| WA-5 | Copy button | Copy message / Copied | Keep | `WhatsAppPreviewModal.tsx:115-116` | |
| WA-6 | Routes that work today (new, number blank only) | (none) | Links: **Track your order** → `/track` · **Send an enquiry** → `/book` ("for events, bulk orders or a price question; our team calls you on the number you give") · **Go to checkout** → `/checkout` (only when the bag has items) | new, under `WhatsAppPreviewModal.tsx:100` | Each one works without WhatsApp: tracking uses the order number; an enquiry is saved on the server (`BookingForm.tsx:413-424`) and `BOOKING_SERVICES` already has "Other enquiry" and "Pindi vantalu (festival / bulk order)" (`services.ts:341-352`); checkout places the order. Link names say where they go. |

## Shared: 404, error, offline

| ID | Element | Current | Proposed | file:line | Why |
|---|---|---|---|---|---|
| GL-1 | 404: section links (new) | (Browse the shop, Back to home, enquiry link) | Keep those, then add: Or go to: Events · Telanganam Kitchen · Handlooms · Gifts | new, `not-found.tsx:29-37` | More ways on. Mandatory order. |
| GL-2 | Page error text | Something went wrong on this page / It's on our side, not yours. Your bag is safe. … / Try again / Browse the shop | Keep | `error.tsx:28-40` | Already good. |
| GL-3 | Offline (new) | (browser's own page) | You're offline / Check your connection and try again. Your bag is saved on this device. / Try again | new (error boundary or offline check) | Plain and reassuring. True: the bag is in browser storage (`CartContext.tsx:76-92`). **Builder to confirm it can be done without a service worker** (there is none). If not, the browser's own page stays and this row is dropped. |

---

## Count

- **Changed strings:** 123 rows. Each has a current text and a proposed
  one. Some only add a sentence to the current text.
- **New strings or states:** 69 rows. The current text is in brackets,
  because nothing exists there today.
- **Keep rows:** 35 (Proposed is exactly "Keep" or "Keep ⚑"). These are
  recorded so builders and tests know what must not change.
- **Rows that wait on the owner (⚑):** HM-21, PD-7, PD-11, CO-5, CO-8,
  CO-14, OC-3, TR-6, BK-2, AB-3, FQ-3, FQ-5, FQ-6, FQ-9, FQ-13 (days only
  when confirmed, Q15), FT-3, OC-12 (Q27). WA-2 and WA-6 are dropped once the
  number is set (Q1).
- **Approved by the owner on 10 Dec 2026, no longer waiting:** HM-23 to
  HM-27 (decision 7), PD-9, PD-10, TR-9, BK-16, EV-2 guest count
  (decision 9), SC-15 no banner on `/gifts` (decision 11), FT-9 (decision
  12), catering dishes once and serving style kept (decision 13). Telugu
  stays off (decision 6).
