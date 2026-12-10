# 01 · E-commerce UI/UX research: buttons and shop screens

Agent 1 (researcher) · 10 December 2026 · for the Telanganam redesign (`00-plan.md`)

This file answers three questions:

1. What do the best sources say makes buttons and shop screens work?
2. What do real stores like ours actually do (measured, not guessed)?
3. What button system and screen changes should Telanganam adopt?

No code was changed. Every finding has a source link. Where something could
not be measured, it says so.

---

## 0. Summary

- **Keep terracotta `#8B3026` and the 4px radius.** White on terracotta is
  8.24:1. Fabindia, the closest heritage reference, uses almost the same colour
  (`#822F2C`) with a 2px radius. Nothing in the research says a different
  colour or radius would sell more. The real problems are **consistency**
  (today there are five button heights and several colours for one action)
  and **wording**.
- **One filled terracotta button per view.** It is the main commerce action
  on that screen. Material 3 says filled buttons are for "only one action on a
  page". Apple says to keep prominent buttons to "one or two per view".
- **Heights:** 52px for the main action on product, bag, cart and checkout;
  48px for forms; 44px minimum for everything else, icons included. Labels are
  16px, weight 600, in sentence case (not UPPERCASE).
- **Every button says what happens**, and adds the price where money is
  involved: "Add to bag · ₹240", "Go to checkout · ₹1,240", "Pay ₹1,240".
- **The biggest screen-level wins:** show the full cost early (delivery charge
  and the real free-delivery threshold); add a sticky buy bar on phones that
  never covers content; make pack sizes visible buttons with a price per
  100 g; show a delivery date by PIN code without blocking "Add to bag"; and
  let guests check out and save to the wishlist.

---

## 1. Authoritative guidance

### 1.1 Buttons: hierarchy, labels, states

| # | Finding | Source |
|---|---------|--------|
| B1 | Filled buttons are for "important, final actions that complete a flow" and should be used "ideally for only one action on a page". Outlined buttons "pair well with filled buttons" for the second choice. Text buttons must still be "recognizable from non-button text". | [Material 3 · Buttons guidelines](https://m3.material.io/components/buttons/guidelines) |
| B2 | Labels should be "very brief, ideally 1–3 words", in **sentence case** ("Book with Flights, not BOOK WITH FLIGHTS"), never truncated or wrapped. Icons go before the label. | [Material 3 · Buttons guidelines](https://m3.material.io/components/buttons/guidelines) |
| B3 | Keep "prominent buttons to one or two per view". "Use style, not size" to mark the preferred choice. Start labels with a verb (Apple's own example is "Add to Cart"). | [Apple HIG · Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) |
| B4 | When an action doesn't finish at once, show an activity indicator in the button; Apple's example changes "Checkout" to "Checking out…". | [Apple HIG · Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) |
| B5 | Destructive buttons use the system red, and must never be the primary (default) button. | [Apple HIG · Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) |
| B6 | Button states: enabled, hover (slight darkening, about 150–200 ms), focus (keep an outline, not colour alone), pressed (visible within about 100–150 ms so people don't tap twice), disabled (muted but still readable; use `aria-disabled` so it stays focusable), loading (spinner beside the label, then a check on success). | [NN/g · Button States](https://www.nngroup.com/articles/button-states-communicate-interaction/) |
| B7 | Vague labels like "Get Started" make people stop looking for information, and lead them into flows they didn't expect. Labels should say what people will actually get. | [NN/g · "Get Started" Stops Users](https://www.nngroup.com/articles/get-started/) |
| B8 | Weak clickability signals (flat, ghost-like or grey text buttons) cost **22% more time** and **25% more fixations** in eyetracking. Strong signals help most when people are looking for something specific. | [NN/g · Flat UI Elements Attract Less Attention](https://www.nngroup.com/articles/flat-ui-less-attention-cause-uncertainty/) |
| B9 | Give the primary call to action its own colour so it stands out from secondary buttons. Grey ghost buttons fade into the page and need a filled button nearby. (From NN/g excerpts that came up in search. I did not open the full pages, so treat this as supporting evidence; B1, B3 and B8 carry the same point.) | [NN/g · Comparison Tables](https://www.nngroup.com/articles/comparison-tables/), [NN/g · Flat-Design Best Practices](https://www.nngroup.com/articles/flat-design-best-practices/) |
| B10 | Shopify's reference theme Dawn: `.button` has a 45px minimum height plus border (47px with the default 1px), a 120px minimum width, a 15px label with 1px letter spacing, and a default radius of 0. | [Shopify Dawn `assets/base.css`](https://github.com/Shopify/dawn/blob/main/assets/base.css), [`config/settings_data.json`](https://github.com/Shopify/dawn/blob/main/config/settings_data.json) |

### 1.2 Size, contrast, focus (WCAG 2.2 and platforms)

| # | Finding | Source |
|---|---------|--------|
| A1 | **2.5.8 Target Size (Minimum), AA:** at least **24×24 CSS px**, or enough spacing that a 24px circle on each target doesn't touch the next. Links inside sentences are exempt. The stricter **44×44 px** (2.5.5) is recommended for important controls. | [WCAG 2.2 · Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |
| A2 | Apple: a button needs a hit region of at least **44×44 pt**. Material 3: icon buttons need at least a **48×48 dp** target. | [Apple HIG · Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), [Material 3 · Button specs](https://m3.material.io/components/buttons/specs) |
| A3 | NN/g: touch targets of at least **1 × 1 cm** (about 38–44 CSS px on phones), with about 2 mm between them. Spacing doesn't make up for a target that is too small. | [NN/g · Touch Target Size](https://www.nngroup.com/articles/touch-target-size/) |
| A4 | **1.4.3 Contrast (Minimum):** text needs at least 4.5:1, or 3:1 if it is large (24px, or about 18.7px bold). | [WCAG 2.2 · Understanding 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| A5 | **1.4.11 Non-text Contrast:** what identifies a control and its state needs 3:1. A border isn't required when the label already identifies the button. Disabled controls are exempt. Custom focus indicators must have enough contrast. | [WCAG 2.2 · Understanding 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) |
| A6 | **2.4.7 Focus Visible (AA):** keyboard focus must be visible. **2.4.13 Focus Appearance (AAA):** at least a 2px outline around the control, at 3:1 against its unfocused state. | [WCAG 2.2 · 2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [2.4.13](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html) |
| A7 | **2.4.11 Focus Not Obscured (Minimum), AA:** a sticky header or footer must never fully hide the focused control. The fix is scroll padding equal to the bar's height (technique C43). | [WCAG 2.2 · Understanding 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), [C43](https://www.w3.org/WAI/WCAG22/Techniques/css/C43) |

### 1.3 Shop screens (Baymard Institute)

| # | Finding | Source |
|---|---------|--------|
| S1 | The average documented cart abandonment rate is **70.22%**. Reasons, leaving out "just browsing": **extra costs too high 40%**, delivery too slow 20%, didn't trust the site with card details 19%, **forced account creation 18%**, checkout too long or complicated 17%, errors 17%, returns policy 13%, **couldn't see the total up front 12%**. | [Baymard · Cart Abandonment Rate](https://baymard.com/blog/cart-abandonment-rate) |
| S2 | The average checkout shows 23.48 form elements; the ideal is **12–14** (7–8 fields). Better checkout design could lift conversion by 35.26%. | [Baymard · Cart Abandonment Rate](https://baymard.com/blog/cart-abandonment-rate) |
| S3 | Product pages: **67%** of sites don't estimate the total cost near the buy section. **44%** don't show or link the return policy, yet **60%** of shoppers look for it there. **57%** don't use buttons for sizes. **81%** don't show a price per unit. **89%** make "Save" hard to use. **78%** show no gifting options. | [Baymard · Product Page UX 2026](https://baymard.com/blog/current-state-ecommerce-product-page-ux) |
| S4 | Checkout: **56%** ask for account creation before the confirmation step. **48%** show shipping speed instead of a delivery date. **95%** don't use buttons for quantity in the cart. **50%** don't mark both required and optional fields. **47%** don't say why they need a phone number. **68%** can't mark gifts in the cart. | [Baymard · Checkout UX 2026](https://baymard.com/research-articles/current-state-of-checkout-ux) |
| S5 | Make guest checkout **the most prominent option**, as a button at the top, labelled with "Guest" (not just "Continue"). 47% of sites don't. Ask guests to create an account **after** the order. | [Baymard · Make Guest Checkout Prominent](https://baymard.com/blog/make-guest-checkout-prominent), [Delayed account creation](https://baymard.com/research-articles/delayed-account-creation) |
| S6 | Product lists: 78% of mobile sites are mediocre or worse. **67%** don't show unit prices. **69%** lack the four key sorts. **20%** don't show applied filters. 42% don't group variations into one item. | [Baymard · Product List UX](https://baymard.com/blog/current-state-product-list-and-filtering) |
| S7 | On phones, the **"Filter & Sort" button should stay visible** while scrolling. Use a prominent **"Show X Results"** apply button, and show applied filters as chips above the results. | [Baymard · Ecommerce Filter UI (2026)](https://baymard.com/blog/ecommerce-filter-ui) |
| S8 | Show a **delivery date, not a speed** ("by Fri 12 Dec", not "3–7 business days"). Shoppers treat the date as a promise. | [Baymard · Delivery Date vs Shipping Speed](https://baymard.com/research-articles/shipping-speed-vs-delivery-date) |
| S9 | Order tracking needs six details: expected delivery date, a status progress bar, carrier, a linked tracking number, shipping history, and what's in the package. Only 33% of sites give all six. 50% of shoppers rank tracking as the most important account feature. | [Baymard · Order Tracking UX](https://baymard.com/blog/integrate-tracking-info) |
| S10 | **75%** of sites require an account to use "Save" or wishlist features, which means most people won't use them. Save should work for guests. | [Baymard · Handling Out-of-Stock Products](https://baymard.com/blog/handling-out-of-stock-products), [Product Page UX 2026](https://baymard.com/blog/current-state-ecommerce-product-page-ux) |
| S11 | Mobile: **63%** of mobile users abandoned at least once because of avoidable usability issues. Hit areas that are too small were seen on every site tested. The open keyboard covers about half the screen. | [Baymard · Mobile E-Commerce UX](https://baymard.com/research-articles/mobile-commerce-design) |
| S12 | Sticky mobile add-to-cart buttons: one documented win report saw **at least an 8% lift**. Two other A/B tests disagreed: one saw a 6.5% lift, the other more adds but fewer purchases. **Treat sticky bars as a good default that must be measured, not a sure thing.** (I found no primary Baymard study on sticky buttons.) | [Conversion Rate Experts](https://conversion-rate-experts.com/sticky-cta-win-report/), [CleanCommit test](https://cleancommit.io/ab-tests/mobile-bottom-sticky-add-to-cart-button/) |

### 1.4 What the playbook adds (the laws we test against)

The playbook's laws match the research: **Von Restorff and 60-30-10**
(terracotta only on the main action), **Hick** (one main action, few
choices), **Fitts** (44px targets), **the 16px rule** (16px fields, so iPhones
don't zoom in), **Doherty** (feedback within 400 ms), **4.5:1 text**,
**goal gradient and Zeigarnik** (show bag → details → pay, and how close
the shopper is to free delivery), **peak-end** (a good confirmation screen), and
chapter 03/04: "say what happens" on buttons, the price is the biggest
thing, no fake timers, reassurance only where true, an X you can find.
Chapter 07: pick two small details. For a shop those are **"show where it went"**
(the bag icon bumps) and **"icons that react"** (the wishlist heart).

---

## 2. Real stores, measured

**Method.** I opened each page in a real browser at **375 × 812 px** (phone)
on 10 Dec 2026, and read the **computed styles** of every visible button:
height × width, corner radius, fill, text colour, border, font size and
weight, letter case, and whether it sits in a fixed or sticky bar. I calculated
contrast ratios with the WCAG formula. I copied no logos, photos or text.

**Not measured:** checkout pages (getting there means entering personal
details), sign-in pages, and order tracking on other stores; desktop sizes;
hover, focus and pressed states. Okhai's buttons are images, so their
contrast can't be read from CSS.

### 2.1 Measurements

| Store (type) | Screen | Label as shown | H × W (px) | Radius | Fill / text (contrast) | Notes |
|---|---|---|---|---|---|---|
| **Two Brothers Organic Farms** (Indian organic food) | Collection card | ADD TO CART | 44 × 178 | 0 | `#127748` / white (5.59:1) | 12px, weight 500, uppercase |
| | Card, out of stock | NOTIFY ME | 44 × 178 | 0 | `#5E716A` / white (5.19:1) | |
| | Collection | Filters · Sort | 43 × 187 each | 0 | off-white, 1px grey border | Sticky two-part bar, 11px text |
| | Product page | Pack-size tiles | 95 × 166 | 12 | selected: pale green fill + 1px dark green border | Each tile shows **price and price per ml**; one "most loved" label |
| | Product page | − / + | 54 × 46 | 0 | white / dark green | Quantity stepper |
| | Product page | ADD TO CART | **56** × 187 | 10 | `#2A431C` / white (10.95:1) | 16px, weight 600, uppercase |
| | Product page, fixed bottom bar | ADD TO CART | 50 × 150 | 10 | yellow `#F5B400` / dark text (8.68:1) | Bar also shows thumbnail, pack size and price |
| | Cart | Checkout | 50 × 279 | 8 | `#2B431C` / white | 15px, weight 500, sentence case. "Shipping & taxes calculated at checkout" |
| | Cart | Remove | **28 × 11** | – | grey at 70% opacity, **7px** text | Far below 24px (WCAG 2.5.8) and 44px |
| | Whole site | Bottom tab bar | – | – | – | Home · Shop · Get App · Cart |
| **Vellanki Foods** (Telangana sweets and pickles) | Card | ADD TO CART | 40 × 239 | 0 | `#C52F24` / white (5.52:1) | Weight chosen from a **drop-down** on the card |
| | Home | READ MORE | 47 × 138 | 0 | gold `#D2A355` text on white (**2.31:1, fails**) | Outline button |
| | Product page | 250 Gms / 500 Gms / 1 Kg | 40 × 94 | 0 | white / grey, 1px border | Size buttons |
| | Product page | CHECK (PIN code) | 46 × 80 | 0 | purple `#89216B` / white | A third button colour |
| | Product page | Add to Cart | 45 × 335 | 0 | **grey `#999` / white (2.85:1), disabled** | Stays disabled until the delivery check is done |
| **Taneira** (Tata handloom sarees) | Collection card | (no add button) | – | – | – | Wishlist heart; quick view icon 32 × 32 |
| | Collection | Filter chips | 38 tall | pill | white / black, 12px | |
| | Product page, sticky bar | Add to bag | 40 × 147 | pill | maroon text and 1px border on cream (7.4:1) | 16px serif, title case |
| | Product page, sticky bar | Buy now | 40 × 152 | pill | `#9A2047` / white (7.86:1) | Filled; sits beside "Add to bag" |
| | Cookie banner | Accept all · Reject all · Preferences | 39 each | pill | all the same style | Equal weight for accept and reject |
| **Okhai** (artisan textiles) | Product page, fixed bar | ADD TO CART · BUY NOW | 42 × 148 each | – | brush-stroke **image** behind white text | Contrast can't be measured. In the screenshot the bar **covered the price and help text**. |
| | Product page | Accordions | – | – | – | "15-Day Free Returns & Exchanges", "Estimated Delivery Time", "Gift Wrap Available", Call and Chat links |
| **Fabindia** (Indian handloom and crafts) | Product page | ADD TO BAG | 44 × 245 | **2** | **`#822F2C`** / off-white (8.33:1) | 14px, weight 500, uppercase; wishlist icon beside it; no sticky bar found |
| | Product page, sold out | SOLD OUT | 44 × 245 | 2 | same full maroon | Looks pressable even though it isn't |
| | Search results | FILTER · SORT | 42 × 139 each | 2 | white / black, 1px border | **Fixed to the bottom** of the phone screen |
| | Filter sheet | CLEAR ALL · APPLY | 44 × 158 each | 2 | outline · filled maroon | Clear pair: secondary next to primary |
| | 404 page | Continue shopping | 54 × 173 | 2 | maroon / off-white | |
| **Allbirds** (best-in-class global) | Product page | Select a size → **Add to cart - $70** | 49 × 315 | pill | `#212121` / white (16.1:1) | The label asks for the missing choice, then shows the price. A copy sits in a fixed bottom bar. |
| | Product page | Size grid | 42 × 57 | 2 | outline | Unavailable sizes in grey |
| | Collection | Filter and sort | 42 × 192 | pill | outline | One combined control |
| **Telanganam today** (from code) | All | various | 36 / 40 / 44 / 48 / 52 | 4 (token) | terracotta, ink, forest, outline | 125 hand-styled `<button>`s: `h-11` ×73, `h-10` ×23, `h-9` ×11, `h-12` ×7, `h-[52px]` ×2 |

### 2.2 Patterns across the stores

1. **Main buy-button heights on phones run from 40 to 56px.** The best ones
   (Two Brothers product page 56, Allbirds 49, Two Brothers cart 50) are 49px
   or taller. The 40px ones (Vellanki card, Taneira) fall below Apple's 44pt.
2. **Indian heritage and food stores use square or nearly square corners**
   (0–2px: Vellanki, Fabindia, Two Brothers cards). Fashion and global
   stores use pills (Taneira, Allbirds). Our 4px sits with the heritage
   group.
3. **Every Indian store writes labels in UPPERCASE at 12–14px.** Material
   recommends sentence case. Allbirds is the only one at 16px on its main
   control. Small uppercase labels are a habit, not a best practice.
4. **Sticky buy bars on phone product pages are common** (Two Brothers,
   Taneira, Okhai, Allbirds). The good ones repeat the chosen pack size and
   price. The bad one (Okhai) covers content.
5. **"Bag" vs "Cart":** handloom and fashion stores say *bag* (Taneira,
   Fabindia); food stores say *cart*. Telanganam already says "bag".
   Keep it, and use it everywhere.
6. **Most stores use too many button colours.** Two Brothers uses three
   greens and a yellow for the same "Add to cart" action. Vellanki uses red,
   purple, gold and grey. This is the very inconsistency we are fixing.
7. **Low-priority actions are often too small:** Two Brothers' 28 × 11 px
   "Remove", Taneira's 32px quick view, Fabindia's 35px cookie buttons.

---

## 3. Reference list ("References first", playbook chapter 11)

Each reference is labelled with what to borrow and what to avoid. Nothing is
copied: no logos, photos, copy or code.

| Reference | Borrow | Avoid |
|---|---|---|
| **Two Brothers Organic Farms** (twobrothersindiashop.com) | Pack-size tiles that show the **price and the price per unit** on each tile. A 56px main button. The sticky bar repeats thumbnail, pack size and price. The collection's sticky Filters/Sort bar. | Three different greens plus a yellow for one action. A 28 × 11 px, 7px "Remove". Promo bars stacked above the product. "Shipping & taxes calculated at checkout" hides the cost. |
| **Vellanki Foods** (vellankifoods.com) | Category sense and pack sizes for Telangana sweets and pickles. Size as buttons on the product page. | Gold outline text at 2.31:1. **Add to Cart disabled until the PIN check** (show delivery info, don't block the purchase). A size drop-down on cards. Four button colours. 0px squares with 1px black borders on filled buttons. |
| **Taneira** (taneira.com) | "Bag" wording. A sticky Add to bag + Buy now pair on phones: one outline, one filled, same height. Filter chips. Equal-weight cookie choices. | 40px buttons (under 44). A 32px quick-view icon. Pills (off-brand for us). |
| **Okhai** (okhai.org) | Reassurance next to the buy area: returns, delivery time, gift wrap, call and chat help. | Buttons drawn as images (contrast can't be guaranteed, can't be themed). A sticky bar that **covers the price**. |
| **Fabindia** (fabindia.com) | Proof that a **deep terracotta-maroon with a near-square radius** reads as "heritage commerce" in India. A filter sheet with "Clear all" (outline) + "Apply" (filled) side by side. A **bottom-fixed Filter/Sort bar**. | "SOLD OUT" in full primary colour. Uppercase 14px labels. 35px cookie buttons. |
| **Allbirds** (allbirds.com) | The **label tells you what's missing, then the price** ("Select a size" → "Add to cart - $70"). One combined "Filter and sort" control. Plenty of space; one dark main colour. | Pills; uppercase micro-labels on secondary buttons (33px "Shop now" is too short). |
| **Shopify Dawn** (theme code) | About 45–47px minimum button height and a 120px minimum width as a sensible floor. | 15px labels with letter-spacing. Radius 0 by default. |
| **Material 3** | One filled button per page. Outline for the second choice. Sentence case, 1–3 words, never wrapped. A 48dp target for icon buttons. | Pill shapes and shape-morphing on press (not our style). |
| **Apple HIG** | 44pt hit areas. One or two prominent buttons per view. Verb-first labels. In-button loading ("Checking out…"). Destructive actions are never primary. | – |

---

## 4. Proposed button system for Telanganam

Everything below uses existing tokens from `src/app/globals.css`. Only three
values are new: `--accent-pressed`, `--whatsapp`, and the brown-theme primary
fill.

### 4.1 Decisions on the two open questions

**Keep terracotta `#8B3026` for commerce actions.** White on it is
**8.24:1** (A4). It is clearly different from every other colour on the page,
so it passes the squint test and Von Restorff. Fabindia uses an almost
identical `#822F2C` (8.33:1) for its Add to bag, which shows the colour
already reads as "buy" to Indian heritage shoppers. Taneira's `#9A2047` is in
the same family. No source suggests a red-orange or green would sell more.
The research only says the main action needs **its own colour that nothing
else uses** (B9, NN/g). So the rule that matters is: **terracotta fills
appear only on the one main action**, never on tags, headings, badges or
second buttons.

*One change:* on the **dark brown theme** (`html[data-site-theme="brown"]`),
the current button fill `#954D41` against the page `#1F1411` is only
**2.93:1**. Text inside is fine (6.15:1), and WCAG doesn't require a visible
boundary (A5), but the button's shape fades on a phone in sunlight. Use
`#A65A4C` as the brown-theme fill: 3.59:1 against the page and 5.01:1 with
white text. Use `#B0604F` for hover (4.53:1 with white).

**Keep the 4px radius (`--radius-button`).** Measured heritage and food
stores use 0–2px (Fabindia 2, Vellanki 0, Two Brothers cards 0). Pills belong
to fashion and global brands (Taneira, Allbirds). No research links radius
to conversion; it is a brand choice, and 4px already fits ours. Fixes:
**one radius for every button**, including chips, steppers and the sticky
bar. Inside a card (8px) with 8px padding, the inner button's 4px already
follows "inner = outer − padding" (playbook ch. 02 fix 6), so no change is
needed.

### 4.2 Variants

| Variant | Looks like | Used for | Never for |
|---|---|---|---|
| **Primary** | Terracotta fill `--accent`, white text | The single main commerce action on a screen or card: Add to bag, Go to checkout, Pay, Send enquiry, Track order, Sign in | More than one per view (a product card counts as its own view). Navigation. "Learn more". |
| **Secondary** | White fill, 1px ink border `--ink`, ink text | The second choice beside a primary: Clear all (filters), View full bag, Ask on WhatsApp (when not the main action), Keep shopping on the empty bag | The main action. It must never be terracotta-outlined, so terracotta stays unique (B9). |
| **Quiet** | Text only, ink, underlined on hover, padded to a 44px tall hit area | Low-priority actions: View details, Clear filters inside a list, Edit address, Resend code, Read more | Anything a shopper must find to finish (B8: weak signals cost 22% more time). |
| **Icon** | 24px icon centred in a 44 × 44 hit area (visible circle optional), always with `aria-label` | Close (X), wishlist heart, search, bag, quantity − / +, gallery arrows | An action with no widely known icon (use a labelled button instead). |
| **WhatsApp** | **Default:** secondary style with the WhatsApp glyph in its brand green. **Solid** (only when WhatsApp *is* the main action): fill `--whatsapp: #1E7A4A`, white text (5.33:1) | Ask on WhatsApp, Price on WhatsApp, Send order on WhatsApp | Brand green `#25D366` behind white text: **1.98:1, fails**. Using it next to a terracotta primary (two loud colours break Von Restorff). |
| **Danger** | Quiet style in `--semantic-error #B42318` (6.57:1) with a trash or X icon; 44px hit area | Remove from bag, Remove from wishlist, Cancel order (if offered) | A filled red button (Apple B5: destructive is never primary). Confirmation pop-ups for routine removes: use **Undo** instead (the bag already has a line notice). |

### 4.3 Sizes

Heights are **the same on phone and desktop**, so layouts don't jump and the
mostly-phone audience gets full-size targets. What changes is width.

| Size | Height | Horizontal padding | Where | Phone width | Desktop width |
|---|---|---|---|---|---|
| **Large** | **52px** | 24px | Product page Add to bag, sticky buy bar, bag drawer and cart "Go to checkout", checkout "Pay", booking "Send enquiry" | Full width | Auto, at least 240px, at most 400px |
| **Medium** | **48px** | 20px | Sign-in, track order, filter sheet Apply / Clear all, secondary next to a large primary, empty-state actions | Full width in forms and sheets | Auto, at least 160px |
| **Small** | **44px** | 16px | Product card Add to bag, wishlist "Move to bag", chips, steppers, quiet links | Card width | Card width |
| **Icon** | 44 × 44 hit area | – | All icon buttons | – | – |

Why: 44px is the floor from Apple (A2), the playbook (Fitts) and NN/g's
1 cm (A3). WCAG AA's 24px (A1) is only a legal minimum. The 52px main
action matches the strongest measured stores (Two Brothers 56 and 50,
Allbirds 49) and is easy for the thumb in a sticky bar. 48px for forms
matches Material's 48dp target. **Nothing on the site goes below 44px**,
which retires today's `h-9` (36px) and `h-10` (40px).

### 4.4 Label type

| Property | Value | Why |
|---|---|---|
| Font | DM Sans (`--font-sans`) | DESIGN.md: DM Sans for all functional UI |
| Size | **16px** on all sizes (15px allowed only inside 44px chips) | Playbook 16px rule; measured stores' 11–14px labels are a weakness |
| Weight | **600** | Readable at 16px on terracotta; matches Two Brothers' product page |
| Case | **Sentence case**, no letter-spacing | Material B2. Easier to read than the UPPERCASE every Indian store uses. Keeps Telugu names readable when quoted. |
| Length | 1–3 words, plus the price where money is involved; never wrap or truncate | Material B2. At 375px with 24px padding, "Go to checkout · ₹12,480" fits on one line. |
| Icon | 20px, before the label, 8px gap | Material B2 |

### 4.5 States (all variants)

| State | Primary (light theme) | Secondary | Timing / notes | Source |
|---|---|---|---|---|
| **Default** | `--accent #8B3026`, white text (8.24:1) | white, 1px `--ink`, ink text (15.97:1) | – | A4 |
| **Hover** (only with `@media (hover: hover)`) | `--accent-hover #74271F` (10.23:1) | fill `--beige-soft #F6F0E1` (ink text 14.05:1) | 150 ms ease-out | B6, DESIGN.md motion |
| **Pressed** | new `--accent-pressed #5E1F19` (12.46:1), and move down 1px | fill `--beige #E7D9B2` | Shows within 100 ms; no scale bounce | B6 |
| **Focus** (`:focus-visible` only) | 2px solid outline `--ink #25211E`, 2px offset (on the brown theme: `#F6EADE`, 15.2:1) | same | Never `outline: none` without a replacement. Sticky bars get `scroll-padding-bottom` equal to their height | A5, A6, A7 |
| **Disabled** | fill `--surface-subtle #F4F4F4`, text `--text-muted #6E5B4D` (5.84:1), 1px `--border-strong` | same | Use `aria-disabled="true"`, keep it focusable, and explain why next to it (e.g. "Choose a pack size"). **Prefer not disabling**: let the tap show what's missing (Allbirds pattern, avoids Vellanki's grey wall). | B6, A5 |
| **Loading** | Same fill. Spinner (16px, white) replaces the icon; the label changes to the "-ing" form ("Adding…", "Opening payment…"). Width locked so it doesn't jump. `aria-busy="true"`. Repeat taps ignored. | same, ink spinner | Appears **within 400 ms** of the tap (Doherty); if the action finishes sooner, skip it | B4, B6, playbook law 4 |
| **Success** | Check icon + "Added" for **1.5 s**, then back to normal. The bag badge pops at the same moment (chapter 07 "show where it went"). Announced in a polite `aria-live` region. | – | Only for Add to bag and Save; everything else goes to its next screen | B6, playbook ch. 07 |
| **Sold out** | Disabled style, label "Sold out". No "Notify me" unless a real notification exists | – | Never in full terracotta (the Fabindia anti-pattern) | DESIGN.md: no invented features |

All animation is skipped under `prefers-reduced-motion` (DESIGN.md).

### 4.6 Wording guide (concrete labels)

Rules: start with a verb; say the result; add the price when money is
involved; use "bag" everywhere (never "cart" in labels); no "Submit",
"Click here", "Get started", "Shop now" repeated, or a bare "Continue"
(B7, S5).

| Screen | Main button (primary) | Second / quiet buttons | Avoid |
|---|---|---|---|
| **Product card** (food) | **Add to bag** (adds the shown pack size). After adding, it becomes a **− 1 +** stepper (`aria-label` "Remove one 250 g Karam podi" / "Add one…") | Heart icon: "Save to wishlist" / "Saved" | "ADD TO CART", "Buy", a size drop-down on the card |
| **Product card** (saree, one piece) | **Add to bag** | Heart icon | "Quick buy" |
| **Product card** (price on request) | **Ask price on WhatsApp** (WhatsApp, secondary style) | – | "Enquire" |
| **Product page**, no pack size chosen | **Choose a pack size** (tapping scrolls to the sizes and highlights them) | – | A disabled grey button with no explanation |
| **Product page**, size chosen | **Add to bag · ₹240** (sticky bar on phone: "Add 250 g · ₹240") | Heart icon; quiet "Delivery & returns" link | "Add to cart", uppercase |
| **Product page**, sold out | **Sold out** (disabled) | Quiet "See similar masalas" (only if real related products exist) | "Notify me" without a real system |
| **Bag drawer** | **Go to checkout · ₹1,240** | Secondary "View full bag"; Icon X "Close bag"; Danger "Remove"; then "Undo" | "Checkout" alone, "Proceed" |
| **Bag drawer**, empty | **Shop Telanganam Kitchen** | Quiet "Browse handlooms" | "Continue shopping" (to where?) |
| **Cart page** | **Go to checkout · ₹1,240** | Quiet "Keep shopping"; stepper − / +; Danger "Remove" | "Update cart" buttons (update at once) |
| **Checkout** (details step) | **Continue to payment** | Quiet "Edit bag" | "Next", "Submit" |
| **Checkout** (pay step) | **Pay ₹1,240** (loading: "Opening secure payment…") | Quiet "Change address" | "Place order & pay" when no amount is shown |
| **Order confirmed** | **Track this order** | WhatsApp "Send order details on WhatsApp"; quiet "Keep shopping" | Confetti on every order (save "peak" moments for rare ones) |
| **Wishlist** | **Move to bag** (on each item) | Danger "Remove"; empty state: **Explore Telanganam Kitchen** | "Add all to cart" |
| **Sign in** | **Send code** → **Sign in** (loading: "Sending…", "Checking…", already in the code) | Quiet "Resend code" (with a real countdown) · "Use a different email" | "Login", "Submit", "Get OTP" |
| **Checkout sign-in step** (if shown) | **Continue as guest** first, as a button | Secondary "Sign in for faster checkout" | Forcing sign-in (S1: 18%) |
| **Track order** | **Track order** | Quiet "Find my order number" | "Search", "Go" |
| **Collection, phone** | Sticky **Filter and sort** (secondary) | In the sheet: Primary **Show 24 products** · Secondary **Clear all** | "Apply" with no count |
| **Event tiles** | **Plan catering** / **Book an artist** / **Book a festival** (one per tile, primary) | – | "Learn more" on all three |
| **Booking enquiry form** | **Send catering enquiry** (loading: "Sending…"; success: a confirmation screen saying what happens next, without inventing a response time) | WhatsApp "Ask on WhatsApp instead" | "Submit", "Book now" (it's an enquiry, not a booking) |
| **Newsletter / footer** | Only if a real integration exists: "Subscribe" | – | – |

---

## 5. Top 15 screen-level recommendations (ranked by likely impact)

| Rank | Recommendation | Screens | Evidence |
|---|---|---|---|
| 1 | **Show the full cost early.** Near Add to bag: "Delivery ₹X · free over ₹999 in Hyderabad / ₹1,999 across India" (the real values in `src/data/config.ts`). In the bag and drawer: a free-delivery progress line, with the **total as the biggest number**. Never "calculated at checkout". | Product, bag drawer, cart, checkout | S1 (40% extra costs, 12% total not visible), S3 (67% no total estimate near the buy section), playbook ch. 04 (billed price big), goal gradient |
| 2 | **A sticky buy bar on phone product pages** that appears when the main button scrolls away. It shows pack size, price and **Add to bag** (52px), sits above the home indicator, and **never covers content** (padding at the page bottom, `scroll-padding-bottom`). | Product page | S12 (≥8% win, mixed tests: measure it), A7, measured at 4 of 6 stores; Okhai shows the failure mode |
| 3 | **Pack sizes as visible buttons, each showing price and price per 100 g**, with the chosen one clearly selected (beige fill + ink border, as in the tokens). | Product page, card (shown size) | S3 (57% no size buttons, 81% no unit price), S6 (67%), Two Brothers measured; playbook ch. 03 (show what differs, price biggest) |
| 4 | **Delivery date by PIN code** ("Arrives by Fri, 12 Dec") on the product page and at checkout. **Never block Add to bag on the PIN check.** | Product page, checkout | S8, S1 (20% slow delivery), Vellanki anti-pattern measured |
| 5 | **Let guests check out**; offer an account **after** the order; keep fields to about 12–14 elements; mark optional fields; say why a phone number is needed (delivery updates). | Checkout, sign-in | S1 (18%), S2, S4 (56%, 50%, 47%), S5 |
| 6 | **Show checkout steps** (Bag → Details → Pay → Done) with the current step marked, and collapse completed steps into summaries. | Checkout | Playbook ch. 04 + goal gradient / Zeigarnik, S4 (72% don't collapse completed steps) |
| 7 | **Reassurance under the buy button, only what's true**: a returns/refund policy link, "Secure payment by Razorpay: UPI, cards, net banking", delivery areas. One line each, with icons from the brand set. | Product, bag, checkout | S3 (44% hide returns, 60% look for them), S1 (19% distrust), playbook ch. 03 fix 6; Okhai's accordions as a model |
| 8 | **Filter and sort on phones:** one sticky "Filter and sort" control; a bottom sheet with **Show N products** + Clear all; applied filters as removable chips above the grid; sorts by price and newest (bestselling only if real data). Different filters for food (pack size, veg/sweet/spicy) and handlooms (weave, fabric, colour, price). | /food, /handlooms, /gifts, /shop | S6, S7, Fabindia and Two Brothers measured, DESIGN.md (filters from real catalogue fields) |
| 9 | **One clear product card:** one image ratio per grid (1:1 food, 4:5 sarees), English name + Telugu name, pack size, **price as the boldest text**, one 44px Add to bag that turns into a stepper after adding. The whole card (except the button and heart) opens the product. | All grids | Playbook ch. 03 (price biggest), Hick, Von Restorff; S4 (95% lack quantity buttons) and the stepper pattern familiar from Indian quick-commerce apps (Jakob's law; not measured here) |
| 10 | **Bag drawer:** a 44px **X** top right; line items with thumbnail, pack size, stepper and Remove (with Undo); the delivery meter; **one** primary "Go to checkout · ₹total" pinned to the bottom. Focus is trapped inside and returns to the bag icon on close. "Show where it went": the bag icon bumps on add. | Bag drawer | Playbook ch. 04 fix 9 and ch. 07, DESIGN.md (accessible dialogs), A2, B5 |
| 11 | **Wishlist works without an account**, saved on the device (and synced after sign-in if supported). Heart on card and product page, which fills with a small bounce (chapter 07 "icons that react"). Wishlist page: **Move to bag**. | Card, product, /wishlist | S10 (75% wall it off), S3 (89% make save hard) |
| 12 | **Order tracking shows the six details** it has data for: expected date, a status step bar, carrier, a linked tracking number, history, and what's in the parcel. Look up by order number + phone (as now). Show only what exists; no invented steps. | /track, order pages | S9, playbook goal gradient |
| 13 | **Event enquiry as a short, calm form:** event type, date, guests, area, name, phone (about 6–7 fields); a WhatsApp alternative; one primary "Send catering enquiry"; a confirmation that says what happens next, without promising a response time. Event tiles are service cards with one action each, not product cards. | /events, /book | S2 (fewer fields), Hick, Tesler (the site carries the complexity), DESIGN.md (no invented guarantees) |
| 14 | **Sign-in on one screen:** email first, then a one-time code (as now), with big buttons low on the screen, 16px fields, `autocomplete="one-time-code"` and `inputmode="numeric"` on the code, a real resend countdown, a "Last used" hint, and policy links at the bottom. No tabs. | /account/login | Playbook ch. 01, 16px rule, A2 |
| 15 | **A floor for accessibility and feedback on every screen:** no tap target under 44px (the 28 × 11 "Remove" is the counter-example), text at least 4.5:1, a visible focus ring, sticky bars that never hide focus, any action over 400 ms shows progress, and image sizes reserved so nothing jumps. | All | A1–A7, S11 (63% abandoned over mobile issues), playbook laws 1, 4, 6 |

Worth doing later (needs new features, out of scope now): gift options and a
gift note in the bag (S3: 78% don't, S4: 68% can't mark gifts), a "Buy now"
next to Add to bag (Taneira/Okhai pattern; adds a choice, so test it first),
and buying out-of-stock handloom pieces as made-to-order with a longer
delivery date (S10 article).

---

## 6. Token summary for Agent 3

```css
/* New or confirmed values. Everything else already exists in globals.css */
--radius-button: 4px;            /* unchanged, all buttons, chips, steppers */
--btn-h-lg: 52px;                /* main commerce action */
--btn-h-md: 48px;                /* forms, sheets, secondary beside a large */
--btn-h-sm: 44px;                /* cards, chips, steppers, quiet, icon hit area */
--btn-font-size: 16px;
--btn-font-weight: 600;
--accent-pressed: #5e1f19;       /* new: pressed primary, 12.46:1 with white */
--whatsapp: #1e7a4a;             /* new alias: solid WhatsApp only, 5.33:1 */
--focus-ring: var(--ink);        /* 2px solid, 2px offset */

html[data-site-theme="brown"] {
  --accent: #a65a4c;             /* 3.59:1 vs page, 5.01:1 with white text */
  --accent-hover: #b0604f;       /* 4.53:1 with white text */
  --focus-ring: #f6eade;
}
```

Contrast checks used in this file (WCAG formula): `#8B3026`/white 8.24 ·
`#74271F`/white 10.23 · `#5E1F19`/white 12.46 · ink `#25211E`/white 15.97 ·
`#6E5B4D` on `#F4F4F4` 5.84 · `#B42318`/white 6.57 · `#1E7A4A`/white 5.33 ·
`#25D366`/white 1.98 (fails) · `#954D41` vs `#1F1411` 2.93 · `#A65A4C` vs
`#1F1411` 3.59.
