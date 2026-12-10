# Customer journeys

UX designer · 10 December 2026 · for the Tjori-inspired redesign

Each journey is a table with one row per step:

- the **screen** (its route),
- the **decision** the person makes there,
- **what they need to see** to make it,
- the **exits** (back, give up, WhatsApp, and so on).

The states of each screen are in `states.md` and the words are in
`copy.md`.

**Ground rules kept in every journey**

- Every route keeps its URL.
- The header (`SiteHeader.tsx`) is not changed. Where a journey starts from
  the header, it uses the header exactly as it is today.
- Online payment is **off** until Razorpay keys exist
  (`useOnlinePayment`). Orders then get a UPI link. Where online payment is
  on, the journey says so.
- Accounts are **off** while Supabase isn't configured. The account icon is
  hidden. Guest checkout is the only path.
- WhatsApp, phone and email are **blank** in `config.ts:7-13`. Every
  "WhatsApp" exit therefore opens the "message ready" dialog, which says
  "Copy this message and send it to us on WhatsApp" but gives no number
  (`WhatsAppPreviewModal.tsx:99-101`). **Until the owner fills in the
  number, every WhatsApp exit is a dead end.** See open question Q1.

---

## Biggest journey problems (ranked)

| # | Problem | Where | Fix (UX) |
|---|---|---|---|
| 1 | **The WhatsApp, phone and email exits go nowhere.** The number is blank, so "Order on WhatsApp", "Ask price", "Message us" and "Also send it on WhatsApp" open a copy dialog with no number in it. The Contact page shows "[Phone number to be confirmed]". | `config.ts:7-13`, `WhatsAppPreviewModal.tsx:99-101`, `contact/page.tsx:36-49` | The owner fills in the number (Q1). Until then, the dialog names routes that work today: Track your order, Send an enquiry, and Go to checkout when the bag has items (copy.md WA-2, WA-6). |
| 2 | **A gift can't clearly be sent to someone else.** Checkout has one name, phone and address, plus a "Gift or packing note". Nothing on the product page says gifting is possible. | `checkout/page.tsx:484-743`, product page | Copy only, no new fields: say "Sending a gift? Put the receiver's name, address and mobile above, and your message here". Add a gift line on gift-box product pages. Ask the owner whether prices are left out of gift parcels and whether a message card is included (Q6, Q7). |
| 3 | **Checkout first shows "Nothing to check out yet" even when the bag has items.** The bag is read from the browser after the page loads, so the empty state flashes first. | `checkout/page.tsx:409-423`; `CartContext.tsx:94-96` (server snapshot is empty) | Add a loading state ("Loading your bag…"), as `/cart` already does (`cart/page.tsx:102-105`). |
| 4 | **Tracking by number only works on the ordering device.** On another device, the error is a 50-word paragraph. | `TrackOrderClient.tsx:80-85` | Keep the behaviour. Make the tracking link the hero of the confirmation page. Shorten the error and give one next step. |
| 5 | **After an enquiry is sent, the form keeps every detail and the button becomes "Send another enquiry".** One tap sends a duplicate. | `BookingForm.tsx:413-441` | On success, replace the form with the confirmation, plus a quiet "Start a new enquiry" that clears it. **Approved by the owner (decision 9).** |
| 6 | **Choosing a catering package overwrites the guest count the person typed** (with 40, 250 or 100). On the same page, the dishes appear twice: once in the shortlist panel and again in the form. | `CateringConfigurator.tsx:83-92`, `:178-188` with `showDishPicker` | Only prefill guests when the field is empty: **approved (owner decision 9)**. Showing the dishes once and keeping a chosen serving style: **approved (owner decision 13)**. |
| 7 | **Returns and cancellations end without a clear confirmation.** "Send return request" accepts an empty reason and says nothing afterwards. Cancel shows only "This order was cancelled." The track page states "within 7 days" even though the window isn't confirmed, while the product page hides it. | `TrackOrderClient.tsx:149-193`, `:178`; `ProductDetailClient.tsx:322` | Add success messages. Require a reason (**approved, owner decision 9**). Only show the number of days when `returnWindowConfirmed`. |
| 8 | **The FAQ states things the data doesn't.** Wedding guests "from 50" vs 100 in the tiers. "Dry snacks 25–30 days" vs 35–45 days in the catalogue for some sweets. "Every Pochampally… comes straight from…" ignores Gadwal. "Book 10–21 days ahead" and "confirm same-day" are promises not in config. | `faq/page.tsx:16-37` vs `services.ts`, `catalog.ts` | Rewrite from the data (copy.md, FAQ rows). The owner confirms the promises (Q9). |
| 9 | **Some routes are dead ends.** A review page opened without a link has no button out. "This product could not be found" has no way on. | `ReviewForm.tsx:32, 63, 68-77` | Add one next step to each. |
| 10 | **Delivery timing is unknown everywhere.** The dispatch time is blank, so no screen can say when an order arrives. This is the second-biggest reason people leave (research R3: delivery too slow, 20%). | `config.ts:123` | The owner sets `dispatchTime` (Q3). Copy then shows "Dispatched within …" on product pages and checkout. |

---

## J1. Discover and buy: home → section → product → bag → checkout → order → track

| # | Screen (route) | Decision | Needs to see | Exits |
|---|---|---|---|---|
| 1 | Home `/` (below the header) | "Is this for me? Which part?" | The banner (unchanged, with the new pause button). Four category cards in order, each with a true craft line. Section bands with real products and prices. Trust facts. | Header search; a category card; any product card; the footer |
| 2 | Section page `/food`, `/handlooms` or `/gifts` (also `/shop`) | "Which product?" Narrow by filter or sort. | The title and a true one-line description. Product count. Filter chips that match real fields. Cards with photo, name, short description, price, price per 100 g, sizes and Add to bag. | Breadcrumb Home; the Filter drawer (phone); "Request bulk quote" → `/book`; a product |
| 3 | Product page `/shop/[slug]` | "Is it right? Which size? Add or buy now?" | Gallery (marked illustrative); name; price for the chosen size; size chips with prices; stock and batch; quantity; Add to bag · ₹; Buy now; save; delivery, returns and payment facts; details; pack information; reviews. | Breadcrumb; "Ask for bulk pricing on WhatsApp"; Save to wishlist; related products |
| 3a | `/shop/[slug]` (Add to bag; the bag drawer opens over the page) | Stay or go to the bag? | The bag drawer opens with the item. The badge pops. A status message reads "Added 1 × Sakinalu, 250 g, to your bag." | Close the drawer (keep shopping); Go to checkout; View full bag |
| 4 | Bag drawer, over the current route (e.g. `/shop/[slug]`, `/food`) | "Is this right? Checkout now?" | Lines with sizes and quantities; Remove with Undo; the free-delivery meter; the subtotal; "Delivery added at checkout"; how payment works. | Close; View full bag `/cart`; Order on WhatsApp; Go to checkout |
| 5 | Bag `/cart` (optional) | Change quantities, clear the bag, or check out. | Step line (Bag → Delivery → Done); lines; summary; free-delivery meter; payment note; sticky checkout bar on phones. | Keep shopping (suggestions); WhatsApp instead; Checkout |
| 6 | Checkout `/checkout` | "Where to? What will it cost?" | Step line; order summary (collapsed on phones); fields; delivery charge for the PIN code as soon as it's typed; coupon; the total with GST; a plain note on payment ("Nothing is charged now…"). | Edit bag → `/cart`; Privacy policy; Back |
| 6a | `/checkout` (Place order) | Confirm | The button reads "Place order · ₹1,240" and changes to "Placing order…". | If an error shows: a message above the button. Everything typed is kept. |
| 7 | Confirmation `/order?no=…&new=1` | "Did it work? What happens next?" | The order number (big); what happens next (a UPI link on WhatsApp and the payment deadline); the tracking link to keep; the items; the address. | Track this order; send details on WhatsApp; copy the tracking link; print; keep shopping |
| 7a | `/order?no=…&new=1&pay=1` (online payment on: the Razorpay window opens over the page by itself) | Pay or not | Pay ₹ · in a secure window; on failure, the reason and "Try again · ₹". | Dismiss → "Payment not completed yet" with Pay again |
| 8 | Track `/track?r=…` or `/track` | "Where is it? Can I change it?" | Status steps (Placed → Packed → Shipped → Delivered); payment status and deadline; courier and AWB once shipped; invoice link; cancel (before it ships); return (handlooms, after delivery); review links. | WhatsApp; invoice `/invoice` |

**Steps to cut or merge**
- 4 → 6: the drawer goes straight to checkout, so `/cart` stays an optional
  step. Keep it, but don't push people through it.
- 7: make the tracking link the main thing to keep, because tracking by
  number fails on other devices.
- 3: on phones, keep the sticky bar ("Add 250 g · ₹195") once the main
  button scrolls away. This exists already.

## J2. Choose a pack size

| # | Screen | Decision | Needs to see | Exits |
|---|---|---|---|---|
| 1 | Product card on `/`, `/food`, `/handlooms`, `/gifts`, `/shop`, `/wishlist`, `/cart` (suggestions) or `/shop/[slug]` (related) | The size, from 2–3 chips (short measure: "250 g", "6.2 m") or a select for more than 3 | Each chip shows the measure. The price and price per 100 g update for the chosen size. Sold out or "Only N left" shows on the photo. | Tap the name for full details |
| 2 | Product page `/shop/[slug]` | The size, from chips with the price on each | A legend: "Pack size: 250 g" (or "Size or length", or "Box"). The price on every chip. The stock line for that size. "N already in your bag". | Switch size: quantity resets to 1 (existing) |
| 3 | `/shop/[slug]` (quantity stepper) | How many | A stepper capped by stock and the 25-per-line limit (`config.ts:36`). | At the cap: "All available stock is in your bag". Over 10 packs: bulk pricing link. |

**Issues:** the size chips on cards are good. Handloom sizes mix length and
fabric ("6.2 m sico" vs "6.2 m silk"). The legend "Size or length" doesn't
cover sico vs silk, so for Gadwal use "Choose a fabric" (copy.md PD-2).

## J3. Buy a saree

| # | Screen | Decision | Needs to see | Exits |
|---|---|---|---|---|
| 1 | Home `/` handloom band, or the header "Handlooms" menu (on any route) → `/handlooms?fabric=…` | Silk, cotton or by the metre | Chips "Silk / Cotton / Fabric by the metre" with true craft lines. | `/handlooms?fabric=…` |
| 2 | `/handlooms` | Which saree | 4:5 photos; name; price; length chips; the Fabric filter. | Save (heart); compare by opening several |
| 3 | `/shop/ikat-silk-saree` (example) | Is the weave and colour right? Which option? | Every photo (zoom); "Illustrative photograph" note; weave and material; origin (Bhoodan Pochampally); care; returns (unused, with tags; the window only if confirmed); payment by UPI link. | **Ask about this saree on WhatsApp** (approved, owner decision 9; saree pages only); Save to wishlist |
| 4 | `/shop/ikat-silk-saree` (Add to bag, or Buy now → `/checkout`) | Gift box version (₹12,950 "in cedar box") or the standard one | The difference shown on the chip: "6.2 m + box". | |
| 5–8 | Bag drawer → `/cart` → `/checkout` → `/order` → `/track` (as J1 steps 4–8) | | Returns appear on track once delivered. | Request a return (within the window) |

**Issues:** there is no "ask a question" route on the product page for
high-value items. The only WhatsApp route is bulk pricing, which doesn't
fit a single saree. Add a quiet "Ask about this saree on WhatsApp" button on saree pages,
using the existing `dispatchWhatsApp`. **Approved by the owner (decision
9).** The approval covers saree pages only, not dupattas or fabric.

## J4. Send a gift

| # | Screen | Decision | Needs to see | Exits |
|---|---|---|---|---|
| 1 | Home `/` Gifts band, or `/gifts` | Which box | Three boxes with what's inside and the price. A true line: "Masalas, pindi vantalu and ikat, boxed for gifting". | Bulk quote → `/book?service=Pindi vantalu (festival / bulk order)` |
| 2 | `/shop/telanganam-utsav-hamper` (example) | Is it right for the occasion? Can it go abroad? | "In the box" list; "Delivery outside India: No. Fresh sweets…". **New:** a gift line, only with owner-confirmed facts (Q6, Q7). | |
| 3 | `/checkout` | Whose address? A message? | **Copy change:** a hint above the name fields: "Sending a gift? Enter the receiver's name, mobile and address. We'll add your message below." The "Gift message (optional)" field shows the box's message-card note when confirmed. | Edit bag |
| 4 | `/order` | Did the gift go to the right person? | "Delivering to" with the receiver's name; the gift note. | Copy the tracking link to share with the receiver (optional) |

**Issues:** the person paying and the person receiving share one phone
field. The UPI link goes to that phone, so a gift sender who types the
receiver's number will not get the payment link. **This is a real flaw.**
Without new fields, the only fix is copy that tells them the link goes to
this number. Owner decision needed: add "Your mobile, for payment" when the
order is a gift? See Q6. Building it would be a behaviour change, so it is
not proposed in this round.

## J5. Book an event or artist, or send an enquiry

| # | Screen | Decision | Needs to see | Exits |
|---|---|---|---|---|
| 1 | Home `/` Events band, `/events`, or the header "Events" menu (on any route) | Catering, a festival or an artist | Three cards, one action each ("Book catering", "Book a festival", "Book an artist"), plus "What's in…" links. | Straight to `/book?service=…` |
| 2a | `/events/catering` | Which package? Which dishes? | Three packages with guest ranges and highlights; "Choose {package name}" (EV-1); a dish shortlist with veg/non-veg filter; the enquiry form on the same page. | |
| 2b | `/events/festivals` | Which festival, night or station | Each package's summary, what's included, and one action that names it. | `/events/artists` |
| 2c | `/events/artists` | Which artist | Sample cards (labelled), "Good for…", and "Book {artist}" → `/book` with the artist in the notes. | |
| 3 | `/book` (or the form on catering) | Fill in the details | Service (preselected from the link); date (not in the past); guests; area; serving style; dishes; name; phone; notes; the offers opt-in; a privacy note. "How booking works": 3 steps. | |
| 4 | `/book` or `/events/catering` (Send enquiry) | | "Sending your enquiry…" then a confirmation with the reference (ENQ-YYMMDD-…) and what happens next. | "Also send it on WhatsApp"; "Start a new enquiry" (approved); back to `/events` |

**Issues:** see problems 5 and 6. Event prices are absent. Ask whether a
"from ₹" can be shown (Q8). The Festivals page actions ("Plan
celebration", "Add a Neera station") don't say what happens. "Add" sounds
like adding to the bag (copy.md EV rows).

## J6. Wishlist

| # | Screen | Decision | Needs to see | Exits |
|---|---|---|---|---|
| 1 | Product card (on `/`, `/food`, `/handlooms`, `/gifts`, `/shop`, `/cart`) or `/shop/[slug]` | Save for later | The heart on the photo (cards) or "Save to wishlist" (product page). It fills and flies to the header heart. The badge pops. A status message confirms it (WL-4); tapping again removes it (WL-5). See states.md, wishlist heart. | |
| 2 | `/wishlist` (from the header heart on any route) | Buy now or keep | Saved items grouped by section, with the full card (size, Add to bag). "Kept in this browser on this device." | Add to bag; remove (heart) |
| 3 | `/wishlist` empty | Where to start | "Nothing saved yet", with one primary action and quiet links. | |

**Issues:** a saved item that is later withdrawn disappears silently
(`wishlist/page.tsx:20`). Say "1 saved item is no longer available"
(partial state). The wishlist is device-only. That is fine, but say it
before people rely on it.

## J7. Leave a review

| # | Screen | Decision | Needs to see | Exits |
|---|---|---|---|---|
| 1 | `/shop/[slug]` (reviews section) | "Can I review?" | "Bought it? Open your tracking link and choose Review" (exists). | Track an order |
| 2 | `/track?r=…` (from the confirmation page or WhatsApp) | Which product | "Review what you bought", with one "Review {product}" button each. | |
| 3 | `/review?r=…&p=…` | Write it | "Checking your order…" then the form: overall stars; part stars; title; review (with a count); recommend Yes or No; name and city (prefilled); moderation note. | Back to the product |
| 4 | `/review?r=…&p=…` (Send review) | | "Sending your review…" then "Thank you… It will appear once our team has checked it", plus buttons to review the other items. | Back to {product} |

**Issues:** an error at step 3 (bad link, product not in the order) has no
button out. Add "Track an order" (copy.md RV rows). The "Review the other
items" links don't follow the button system
(`ReviewForm.tsx:140`, hand-made classes). Flag for design-systems.

## J8. Contact and FAQ

| # | Screen | Decision | Needs to see | Exits |
|---|---|---|---|---|
| 1 | Footer on any route: "Contact us" → `/contact`, "Freshness & care FAQ" (renamed "Questions and answers", FT-1) → `/faq` | Which page to open | Links named for what they open | Track your order → `/track` |
| 2 | `/faq` | "Is my question answered?" | Grouped questions, in the fixed order: Events, Food, Handlooms, then Delivery and payment. Answers taken from the data. | Contact; Browse the shop; Plan an event |
| 3 | `/contact` | How to reach them | WhatsApp (main), phone, email, hours, location; order help (track, cancel, returns); business details; grievance officer. | Track; FAQ; Book |

**Issues:** the FAQ has no questions on delivery charges, payment by UPI
link, tracking, returns or ordering from abroad, although all of these are
real policies. I propose five new FAQ entries, written only from config
and policy pages (copy.md FAQ rows). The Contact page today shows four
"[… to be confirmed]" gaps. That is correct, but it looks unfinished to a
customer (Q1, Q4).

## J9. Pay by UPI link (online payment off)

| # | Screen | Decision | Needs to see | Exits |
|---|---|---|---|---|
| 1 | `/checkout` | Place the order without paying | "Nothing is charged now. After you place the order, our team confirms it on WhatsApp or a call and sends a UPI payment link." | |
| 2 | `/order` | | "Our team confirms the order and sends a UPI payment link on WhatsApp. Unpaid orders are cancelled after {paymentWindowHours} hours" (24 today, from `config.ts:34`). Plus the deadline as a date and time (proposed: show it here too, not only in OrderView). | Send order details on WhatsApp ("Please send the UPI payment link") |
| 3 | Off-site (WhatsApp, then the customer's UPI app) | Pay | (The owner's process) | |
| 4 | `/track` | "Did they get my payment?" | Payment: "Awaiting payment" → "Paid". | |

**Issues:** no reply time is promised. The brief's example ("within an
hour") is **not** in config, so I don't use it. Ask the owner for a real
time (Q2). Overseas buyers can't use UPI (Q5).

---

## Preserve list check

Every item on the brief's Preserve list, and where it appears above. No
behaviour is changed by this UX work. The items marked *proposed* need the
owner's OK because they would add a control.

| Preserve item | Journey / step | Behaviour changed? |
|---|---|---|
| All routes and URLs | J1–J9 name every route | No |
| Catalogue, pack sizes, variants, prices, thresholds | J1-3, J2 | No (copy only) |
| Bag (persisted) | J1-4, J1-5 | No |
| Wishlist | J6 | No. Adds a partial-state message, status messages, and the site's existing Undo on remove (interaction-patterns.md:39) |
| Coupons | J1-6 | No |
| Checkout, order placement, sealed tracking link | J1-6 to J1-8 | No (adds a loading state on checkout) |
| Invoice | J1-8 (`/invoice` link) | No |
| UPI-link payment; Razorpay when keys exist | J9, J1-7a | No |
| PIN code lookup | J1-6 | No |
| Reviews | J7 | No (adds error exits) |
| Booking and enquiry forms | J5 | Approved (owner decision 9): success replaces the form with "Start a new enquiry"; guests prefill only when empty. Dishes shown once and the chosen serving style kept: approved (decision 13) |
| WhatsApp routes | All "WhatsApp" exits | No. One approved new route: "Ask about this saree on WhatsApp" on saree pages (owner decision 9). |
| Newsletter | Footer | No |
| Accounts when switched on | Header (unchanged), `/account` | No |
| Bilingual content (Telugu, lang="te") | Telugu search; data | No. Telugu is not on screens today (removed 7 Dec 2026). Owner decision 6: Telugu stays off the screens. |
| Tests | Strings the tests depend on are marked "keep" in copy.md | No |
