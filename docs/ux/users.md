# Who uses Telanganam

UX designer · 10 December 2026 · for the Tjori-inspired redesign
(`docs/briefs/2026-12-tjori-redesign.md`)

## How to read this page

- **Fact (site):** taken from the catalogue, config or the site's own copy.
  The file is named.
- **Fact (research):** published research. The source is linked at the
  bottom of the page.
- **Assumption (A-n):** my best guess. The owner should check it. All of
  them are listed at the end and in `open-questions.md`.

We have **no analytics, customer notes or interviews** yet. The consent
banner only loads Google Analytics after someone accepts
(`ConsentBanner.tsx:8-10`). So nothing here comes from real visitor data.
Once a few weeks of analytics exist, the owner should send them, and we
should revisit this page.

## Facts that shape every group

| Fact | Source |
|---|---|
| The shop has four sections, always in this order: Events, Telanganam Kitchen, Handlooms, Gifts. | `src/data/sections.ts:177-201` |
| Prices: masalas ₹125–₹680, pindi vantalu ₹175–₹970, handlooms ₹540–₹17,500, gift boxes ₹520–₹2,950. | `src/data/catalog.ts` |
| Delivery in Hyderabad city (PIN 500001–500100) costs ₹79, and is free from ₹999. Delivery to the rest of India costs ₹149, and is free from ₹1,999. The free threshold is counted after any coupon. | `config.ts:22-25`, `shipping-policy/page.tsx:43-57` |
| There is no online payment until Razorpay keys are set. Instead, the team confirms each order and sends a UPI payment link. Unpaid orders are cancelled after `paymentWindowHours` hours (24 today). Config calls this a "suggested default", so copy reads the value from config and never types it in. | `config.ts:30-34`, `OrderConfirmedClient.tsx:184-190` |
| No account is needed. The bag and wishlist are saved in the browser on that device. Accounts only show when they are switched on. | `wishlist/page.tsx:48`, `layout.tsx` (account flag) |
| Orders can be sent to 16 countries outside India. Prices are charged in rupees. The delivery charge abroad is confirmed on WhatsApp. Fresh sweets stay in India. | `config.ts:51-99`, `catalog.ts:1000-1009` |
| The WhatsApp number, phone, email, support hours, dispatch time and refund time are **all blank** today. | `config.ts:7-13`, `config.ts:120-134` |
| Product photos are marked as illustrative. Artist listings are marked as samples. | `config.ts:18`, `services.ts:296-298` |
| Telugu names exist in the data, but Telugu text was taken off the screens on 7 December 2026 (commit `df0b559`). Telugu search still works. | git log, `catalog.ts` `te` fields |

### Research that applies to all groups

- **Phones come first.** In a 2023 YouGov survey of 2,008 Indian online
  shoppers, 81% said they buy on a smartphone or mobile device [R1]. Design
  every screen for 375px first.
- **UPI is how India pays.** UPI made up 85.5% of all payment transactions
  by volume in the second half of 2025 (RBI) [R2]. A UPI link is a familiar
  way to pay, as long as the site says clearly when it will arrive and how.
- **Extra costs and trust are the main reasons people leave.** Baymard's
  documented reasons for leaving a checkout: extra costs too high (40%),
  delivery too slow (20%), not trusting the site with card details (19%),
  being forced to create an account (18%), not seeing the total up front
  (12%) [R3]. Our site already avoids the forced account. It must show
  delivery cost and timing early.
- **Gift options are found too late.** 80% of sites don't show gifting
  options on the product page, so shoppers can't tell whether a gift is
  possible [R4].

---

## Group 1: Home cooks buying masalas

**Who:** Families who cook Telangana non-veg dishes at home: mutton curry,
boti, talakaya kura, natukodi pulusu. *Assumption A1:* most live in
Hyderabad and the rest of Telangana, and some are Telangana families living
in Bengaluru, Pune and other cities.

**What they want to do:** Find the masala for a specific dish, choose a
pack size (100 g, 250 g or 500 g), and reorder when it runs out.

**What worries them**
- **Authenticity and freshness:** is it really stone-ground, and how old is
  the batch? The site already shows batch, made-on and best-before dates
  when stock data exists (`ProductDetailClient.tsx:179-184`).
- **Veg or non-veg:** "Mutton Masala" sounds like it contains meat. It
  doesn't, and the site explains this (`ShopCatalogView.tsx:366-368`).
- **Value:** the price per 100 g, and whether a bigger pack is worth it. The
  site already shows this (`ProductRail.tsx:123`).
- **Delivery cost on a small order:** a ₹145 pack plus ₹79 delivery. The
  free-delivery meter helps.

**Device and language:** phone, English, with Telugu dish names in Roman
script (natukodi, boti). Telugu search works.

**What builds trust:** the Pakka Telangana restaurants (SR Nagar and
Kompally, open since 31 October 2025, `services.ts:46-53`), the ingredient
lists, the batch dates, the FSSAI number (blank today, `config.ts:45`), and
real reviews once they exist.

## Group 2: Festival sweets and snacks buyers (pindi vantalu)

**Who:** People buying sakinalu, ariselu, sunnundalu and similar for
Sankranti, Bathukamma, weddings and family visits. The catalogue's own
pairing tags name these occasions (`catalog.ts:345, 488, 674`).
*Assumption A2:* many are buying for a date, such as a festival or a
wedding return gift, so delivery timing matters more than for masalas.

**What they want to do:** Choose sweet or savoury, choose a size (250 g,
500 g or 1 kg), and get it fresh before the festival. Wedding buyers order
in bulk.

**What worries them**
- **Freshness and shelf life:** this ranges from 18 days (ariselu) to 45
  days (nuvvula undalu) (`catalog.ts`).
- **Allergens:** sesame, groundnut, milk and wheat are listed per product.
- **Arriving in time:** the dispatch time is blank (`config.ts:123`), and
  the site says "we don't promise a delivery date"
  (`shipping-policy/page.tsx:98-99`). **This is the biggest gap for this
  group.**
- **Breakage in transit.**

**Device and language:** phone. They often arrive from a WhatsApp share
(assumption A3).

**What builds trust:** the "made to order" and "hand-piped in small
batches" lines (`catalog.ts:344, 487`), honest best-before dates, and a
clear damaged-parcel route.

## Group 3: Saree and handloom buyers

**Who:** Women buying Pochampally ikat silk (₹12,500–₹12,950), Gadwal
(₹7,900–₹17,500), cotton ikat (₹3,200–₹3,550), dupattas (₹1,350–₹1,750) or
fabric by the metre (₹540–₹2,500). They buy for weddings, festivals,
everyday office wear, or as gifts (`catalog.ts` pairing tags).
*Assumption A4:* they compare with Taneira, Fabindia and weaver-direct
Instagram sellers.

**What they want to do:** See the real colour and weave up close, choose a
length (with or without blouse piece) or fabric (sico or silk), check the
returns policy, then buy or save for later.

**What worries them**
- **Colour and weave accuracy:** the photos are illustrative
  (`config.ts:18`), and the Gadwal photo is a Wikimedia image. This is the
  largest trust risk at ₹7,900 and above.
- **Authenticity:** is it real handloom, and real Pochampally or Gadwal?
  Gadwal is described as GI-tagged (`catalog.ts:764, 793`). Pochampally
  village was named a UNWTO Best Tourism Village in 2021
  (`about/page.tsx:123`).
- **Returns:** "unused, with tags". The 7-day window is **not confirmed**
  (`config.ts:26-28, 133`).
- **Paying ₹12,500 to a new site:** there is no card payment yet, and the
  payment is a UPI link sent after the order.

**Device and language:** phone to browse. *Assumption A5:* many switch to a
laptop, or ask on WhatsApp, before paying for a silk saree.

**What builds trust:** the weaver's village and technique (already true in
the data), care instructions, a clear returns path, and real photos.
Assumption A6: a "talk to us on WhatsApp before you buy" route matters
more here than for food.

## Group 4: People sending gifts

**Who:** People buying the three gift boxes: the masala box (₹520 or
₹1,180), the pindi box (₹990 or ₹1,890) and the Utsav Trunk (₹2,950). They
also buy dupattas and sarees as gifts. Companies and wedding families buy
in bulk ("Wedding favours & bulk hampers", `ShopCatalogView.tsx:408-415`).

**What they want to do:** Choose a box, send it to **someone else's
address**, add a message, and make sure it arrives before the occasion.

**What worries them**
- **Sending to another address:** checkout has one name, phone and address,
  plus a "Gift or packing note" (`checkout/page.tsx:735-742`). It is not
  clear whether the receiver's name goes in "Full name", or whether the
  price is printed inside the parcel. **This is unresolved.**
- **A message card:** only the Utsav Trunk mentions "an optional message
  card" (`catalog.ts:988`).
- **Timing:** as for Group 2.
- **Gifts abroad:** fresh sweets, and boxes that hold them, can't go abroad
  (`catalog.ts:1003-1009`).

**What builds trust:** gift details shown on the product page (research
R4), a preview of the note, and a confirmation that names the receiver.

## Group 5: Families, communities and companies booking events

**Who:**
- Families booking a home dawath (25–80 guests), a wedding or function
  (100–1,500+), or a Maisamma or Yellamma festival.
- Apartment and community committees booking Bathukamma, Bonalu or
  Sankranti events.
- Companies booking corporate thalis (30–500+) and campus events.

Guest ranges are from `services.ts:149-195`.

**What they want to do:** Tell the team the date, guest count, area and
dishes, get a quote, and book. They do not pay online. "No advance payment
is needed to enquire" (`book/page.tsx:43-45`).

**What worries them**
- **Price:** no event prices are published. Assumption A7: people want at
  least a "from ₹…" per plate or a typical range.
- **Response time:** no reply time is promised, and rightly so until the
  owner gives one.
- **Availability on their date.** The FAQ says to book 10–21 days ahead
  (`faq/page.tsx:36`), which is not in config. See the open questions.
- **Cancellation terms:** blank (`config.ts:129`).
- **Artists:** the listings are samples (`artists/page.tsx:33-37`).

**Device and language:** phone. Companies use a laptop (assumption A8).
Telugu terms like dawath, pangati and istharaku are part of how they
speak.

**What builds trust:** the restaurant and Telangana Dhaba track record
(about 300 artists in 3 months, `services.ts:55-58`), the enquiry reference
number they get straight away (`BookingForm.tsx:416`), and a human
follow-up.

## Group 6: Telugu customers abroad

**Who:** Telangana families in the Gulf, US, UK, Australia, Singapore and
other countries. Config lists 16 countries (`config.ts:60-77`). Telugu
speakers in the US grew 86% between 2010 and 2017, to about 400,000 [R5].
*Assumption A9:* they buy masalas, savoury snacks and sarees for
themselves, and gifts to send to family in India.

**What they want to do:** Order masalas, savoury snacks or handlooms
abroad, or send a gift to an address in India and pay from abroad.

**What worries them**
- **The delivery charge isn't known at checkout:** it is confirmed on
  WhatsApp (`config.ts:57`).
- **Customs.**
- **Currency:** prices are in ₹, with "≈" amounts as a guide. The rates are
  "not checked yet" (`config.ts:98`).
- **Sweets can't be sent abroad.**
- **Paying:** UPI links don't work for most people abroad. When online
  payment is on, the checkout mentions "international card"
  (`checkout/page.tsx:776`). **With it off, how do they pay?** See the open
  questions.

**Device and language:** phone, often across time zones, so WhatsApp
replies may be slow (assumption A10).

**What builds trust:** a clear note on what can and can't travel (this
exists), an honest note that the delivery charge comes later (this
exists), and a confirmed way to pay.

## Cross-cutting: returning customers

Anyone who has ordered comes back to **track an order**, **pay the UPI
link**, **cancel**, **return a handloom** or **leave a review**. Two facts
matter:

- Tracking by order number and mobile number only works on the device the
  order was placed from (`TrackOrderClient.tsx:83`). On any other device,
  people need the sealed tracking link.
- Reviews can only be written from that tracking link
  (`ReviewForm.tsx:32`).

So the tracking link is the customer's key to everything after the order.
The design must make it easy to keep: show it, copy it, send it on
WhatsApp, and print it.

---

## Assumptions to check with the owner

| # | Assumption | How to check |
|---|---|---|
| A1 | Most masala buyers are in Hyderabad and Telangana; some are in other Indian cities. | Order PIN codes once orders exist |
| A2 | Pindi vantalu buyers often order for a date (a festival or wedding). | Ask the restaurant team; gift-note text |
| A3 | Many visitors arrive from WhatsApp shares. | Analytics referrers |
| A4 | Saree buyers compare with Taneira, Fabindia and Instagram weavers. | Owner's knowledge |
| A5 | Silk saree buyers move to a laptop or WhatsApp before paying. | Analytics device split by product |
| A6 | A "talk to us first" route matters more for sarees than for food. | WhatsApp question log |
| A7 | Event customers want a starting price. | Owner's enquiry history |
| A8 | Corporate bookers use laptops. | Analytics |
| A9 | Overseas customers buy for themselves and send gifts to India. | Owner's knowledge |
| A10 | Overseas customers need replies across time zones. | Owner's knowledge |

## Sources

- [R1] New Relic, *State of Ecommerce: India* (YouGov survey of 2,008
  shoppers, June 2023):
  [newrelic.com/resources/report/state-of-ecommerce-india](https://newrelic.com/resources/report/state-of-ecommerce-india)
- [R2] RBI Payment Systems Report, H2 2025, as reported by IBEF:
  [ibef.org: UPI accounted for 85.5% of digital transaction volume](https://www.ibef.org/news/upi-accounted-for-85-5-of-digital-transaction-volume-in-h2-2025-rbi-report)
- [R3] Baymard Institute, *Cart Abandonment Rate*:
  [baymard.com/blog/cart-abandonment-rate](https://baymard.com/blog/cart-abandonment-rate)
  (also in `docs/redesign/01-research.md` S1)
- [R4] Baymard Institute, *Gifting flow*:
  [baymard.com/blog/gifting-flow](https://baymard.com/blog/gifting-flow)
- [R5] World Economic Forum, *America's fastest growing foreign language is
  from south India* (2018):
  [weforum.org](https://www.weforum.org/stories/2018/10/america-s-fastest-growing-foreign-language-is-from-south-india/)
- Product-page and checkout figures from Baymard, as summarised in
  `docs/redesign/01-research.md` §1.3 (S3, S4, S8, S9).
