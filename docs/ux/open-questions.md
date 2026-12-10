# Questions for the owner

UX designer · 10 December 2026 · for the Tjori-inspired redesign

These are questions only the owner can answer. Each one says:
- why it matters,
- where it shows on the site,
- what the site does until there is an answer.

Nothing has been guessed. Until an answer comes, the site keeps today's
text or shows a "to be confirmed" gap. The first five matter most before
launch.

Updated after checkpoint A (10 December 2026): six questions are answered
by owner decisions 6 to 9 (`docs/references/README.md`, Owner decisions)
and are listed at the end. A second round (decisions 11 to 13) answered
Q12c, Q25 and Q26.

## Must answer before launch

| # | Question | Why it matters | Where | Until answered |
|---|---|---|---|---|
| Q1 | **What are the WhatsApp number, phone number and support email?** | Every "WhatsApp" button on the site opens a "copy this message" box with no number in it. The Contact page shows "[Phone number to be confirmed]". These are the only ways a customer can reach you. | `config.ts:7-13`; `WhatsAppPreviewModal.tsx:100`; `contact/page.tsx:36-49` | The dialog says the number is coming (copy.md WA-2). The Contact intro doesn't point at WhatsApp (CN-1). |
| Q2 | **How soon after an order does the team send the UPI payment link?** And is **24 hours to pay** your real rule? Config calls it a "suggested default". | Customers who have placed an order but not paid want to know when to expect the link. The brief's example ("within an hour") is not in the config, so we don't say it. | `config.ts:30-34`; `/order`, `/track`, FAQ | We say "our team confirms your order… then sends a UPI payment link", with no time, and keep 24 hours as configured. |
| Q3 | **What is the dispatch time?** For example, "within 2 working days of payment". | Delivery timing is the second most common reason people leave a checkout (Baymard: 20%). Festival sweet buyers order for a date. | `config.ts:123`; the shipping policy shows "[Dispatch time to be confirmed]" | No timing anywhere. copy.md PD-7 adds the line once it's set. |
| Q4 | **The business details:** legal name, address, GSTIN, FSSAI number, support hours, grievance officer, refund time, damage-report window, event cancellation terms. | These show as visible "to be confirmed" gaps on the product pages, Contact page and policy pages. They look unfinished, and FSSAI is a legal requirement for food. | `config.ts:45, 105-134` | The gaps stay visible (truth rule). |
| Q5 | **How do customers outside India pay while online payment is off?** A UPI link usually needs an Indian bank account. | 16 countries are listed at checkout. Their customers place an order and then may have no way to pay. | `config.ts:51-77`; `checkout/page.tsx:777` | Today's text: "our team… sends a payment link". Please tell us which kind of link. |

## Gifts

| # | Question | Why it matters | Where | Until answered |
|---|---|---|---|---|
| Q6 | **When someone sends a gift, whose mobile number should they enter?** Checkout has one number. It gets the payment link, and the courier calls it. Is the price left out of a gift parcel? Would you like a separate "your mobile, for payment" field later? (That would be a change to how checkout works, so it is not in this round.) | A gift sender who types the receiver's number won't get the payment link. | `checkout/page.tsx:496-511, 734-743` | copy.md CO-5 explains it honestly and suggests putting a second number in the gift message. |
| Q7 | **Is a message card included?** Only the Utsav Trunk says so ("an optional message card"). Is it included with every gift box, or with any order? | Gift buyers look for this on the product page (Baymard: 80% of sites don't say). | `catalog.ts:988`; copy.md PD-11, CO-14 | We don't promise a card. The gift message is described as a note. |

## Events

| # | Question | Why it matters | Where | Until answered |
|---|---|---|---|---|
| Q8 | **Can we show a starting price for events?** For example, "Home dawaths from ₹… per plate", or a typical range. | Families and companies want a rough cost before they enquire. Today there is none. | `/events/*`, `services.ts` | No prices shown. |
| Q9 | **Are these FAQ statements true?** (a) Masalas have "no artificial colour". (b) Book "10–21 days ahead" for festival dates. (c) "We confirm same-day" for urgent Hyderabad requests. | They are promises that aren't backed by config. | `faq/page.tsx:16, 36` | copy.md FQ-3 and FQ-9 leave them out. They can go back once confirmed. |

## Products and claims

| # | Question | Why it matters | Where | Until answered |
|---|---|---|---|---|
| Q15 | **Is 7 days the return window for handlooms?** | Today the product page hides the number (unconfirmed), but the tracking page shows "within 7 days". The two pages disagree. | `config.ts:26-28, 133`; `TrackOrderClient.tsx:178` | copy.md TR-6 hides the number on tracking too, until `returnWindowConfirmed` is true. |
| Q17 | **Are handlooms bought directly from weaving households, "without middlemen"?** | The About page and FAQ say so. It is a strong claim for a premium brand. | `about/page.tsx:27-29, 123`; `faq/page.tsx:24` | Kept as written, marked ⚑ in copy.md (AB-3, FQ-6). |
| Q18 | **Which shelf-life numbers are right?** The product pages say sakinalu 30 days, nuvvula undalu 45 days, and so on. The stock system uses 45 days for every savoury and 30 days for every sweet. Those set the best-before dates customers see on batches. | A customer could see "30 days shelf life" in the details and a best-before date 45 days out. | `catalog.ts` shelfLifeOrOrigin vs `skus.ts:31-36` | The FAQ (FQ-5) uses the product-page numbers. |
| Q19 | **Newsletter: is "a few emails a year, no more" a promise you will keep?** | It's a commitment in the footer. | `NewsletterForm.tsx:57` | Kept, flagged. |
| Q23 | **Is the jaggery in Nuvvula Undalu certified organic?** The ingredients say "Organic Telangana jaggery". | "Organic" is a certification claim. The brand rules forbid unbacked certifications. | `catalog.ts:621` | Not changed (data is out of scope). Flagged for you. |

## Site behaviour

| # | Question | Why it matters | Where | Until answered |
|---|---|---|---|---|
| Q27 | **When an online payment fails, can we promise "Nothing was charged"?** The site says so today when Razorpay gives no reason. | A failed payment can still show a debit that the bank later reverses. A wrong promise hurts trust most at this moment. | `lib/payments/client.ts:170`; copy.md OC-12 | OC-12 drops the claim; it comes back only if you confirm it. |
| Q11 | **Hero banner details:** (a) If someone pauses the banner, should it stay paused on other pages (`/shop` and `/food`, if their banners stay)? (b) Should it start paused for people who ask their phone for reduced motion? | Small comfort and accessibility choices. Your decision 4 covers the pause button itself. | `HeroBanners.tsx` | Pause applies to the current page only. It plays on load for everyone. |
| Q14 | **Is an order receipt emailed?** The email field says "(optional, for the order receipt)", but the site has no code that sends one. | The label promises something that doesn't happen. | `checkout/page.tsx:534` | copy.md CO-8 changes the label to "Email (optional)". |
| Q21 | **Is the tracking-link key set on the live server?** Without it, links aren't made, and tracking works only on the ordering device. | The home trust line and the confirmation copy depend on it. | `api/receipt/route.ts:16`; copy.md HM-21 | Copy has a variant for both cases. |
| Q22 | **Keep the "Non-veg" filter in the kitchen?** Every kitchen product is vegetarian, so choosing it always shows "Everything in our kitchen is vegetarian". | It explains the masala names well, but it is a filter that never returns products. | `ShopCatalogView.tsx:57-63, 364-369` | Kept as it is (a test checks it). |

## Answered by the owner (10 December 2026)

| # | Question | Answer | What changed in docs/ux |
|---|---|---|---|
| Q10 | Should Telugu come back on screen? | **Decision 6:** "Keep it off (Recommended)". Telugu stays off the screens, as set on 7 December 2026 (commit `df0b559`). Telugu search keeps working. | journeys.md Preserve table; copy.md rules; states.md search row. No Telugu copy added. |
| Q12 | Three small changes to the enquiry forms | **Decision 9:** approved "Start a new enquiry" after sending, and a catering package no longer overwrites a typed guest count. Part (c), the dishes shown once and the serving style, was answered later by decision 13 (Q12c below). | BK-16, EV-2; states.md Book and Catering; journeys problems 5 and 6, J5. |
| Q13 | "Ask about this saree on WhatsApp" button | **Decision 9:** approved, on saree pages. | PD-9 (sarees only), PD-10; states.md product page; J3. |
| Q16 | Should a return request need a reason? | **Decision 9:** approved, a reason is required. | TR-9, TR-10; states.md Track. |
| Q20 | Craft stories band | **Decision 7:** "Yes, use them (Recommended)", only with Pochampally double ikat, Gadwal's GI-tagged interlocked border, stone-ground masalas, and about 300 artists through Telangana Dhaba. | HM-23 to HM-27; HM-27 now keeps to `services.ts:55-58` word for word. |
| Q24 | A "Shop by price" row | **Decision 8:** "Not this round (Recommended)". | Nothing added. |
| Q12c | Catering: dishes once, and keep a chosen serving style? | **Decision 13:** "Yes, both (Recommended)". | EV-2; states.md Catering (Package chosen, Partial); journeys problem 6 and Preserve table. |
| Q25 | Section banners (`/gifts`, `/food`) | **Decision 11:** "No banner on /gifts (Recommended)". Decision 4 freezes the home banner only; the `/food`, `/handlooms` and `/shop` banners are in scope (site audit #6). | SC-14, SC-15; states.md Home intro and Section banner row. |
| Q26 | Where "Telangana Dhaba" links in the footer | **Decision 12:** "To Book an artist page (Recommended)": `/events/artists`. | FT-9; states.md Footer. |
