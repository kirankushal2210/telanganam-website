# Brief: Tjori-inspired redesign (December 2026)

**Status:** checkpoint 0 passed 10 December 2026. Owner decisions are in
../references/README.md → Owner decisions.

## Goal
Redesign Telanganam, a premium Telangana heritage D2C website for Events,
Food (Telanganam Kitchen), Handloom Sarees and Gifts, with Tjori as the main
design reference. Keep the existing header and redesign everything else.

## Emphasis
- Interactive buttons (within DESIGN.md's button system)
- Premium product cards and category cards
- Editorial layouts with generous whitespace
- Smooth animations and micro-interactions on desktop and phone
Direction: ../references/tjori-direction.md. Motion: ../references/motion.md.

## In scope
Home page below the header, the four section pages (/events and its
subpages, /food, /handlooms, /gifts), /shop and product pages, bag drawer,
/cart, /checkout, /order, /track, /wishlist, /review, /book, /about, /faq,
/contact, policy pages, footer, empty / loading / error / success states.

## Also in scope (owner decision 9)
The four small behaviour fixes: Start a new enquiry; catering package keeps a
typed guest count; Ask about this saree on WhatsApp; return reason required.

## Not in scope
- The header: `src/components/layout/SiteHeader.tsx` as a whole (sections
  strip, free-delivery band, logo / search / icons row, category row, menus
  and phone drawer). Unchanged, except the two top-strip fixes in owner
  decision 10 (no overlap with "Gifts"; strip inside a landmark).
- Admin (`/admin/*`), APIs, data and business logic.
- The home hero banner (pictures, frame and buttons) stays as it is; the only
  change is a discreet pause / play button (owner decision 4).

## Preserve (must work exactly as before)
- Every route listed above, with the same URLs.
- Catalogue, pack sizes and variants, prices, delivery thresholds
  (`src/data/`).
- Bag (persisted), wishlist, coupons, checkout, order placement and the
  sealed tracking link, invoice, UPI-link payment and Razorpay when keys
  exist, PIN code lookup, reviews, booking and enquiry forms, WhatsApp
  routes, newsletter, accounts when switched on.
- Telugu search (Telugu text stays off screen: owner decision 6).
- The tests: `npm run test:unit`, `npm run test:e2e` and the qa:* suites must
  pass after building, apart from failures that existed before.

## Deliverables this round
1. UX: users, journeys, states and copy for the in-scope screens (docs/ux/)
2. Design system: component spec, inventory, proposals (docs/design-system/)
3. UI: HTML designs for each screen at 375 / 768 / 1366 (docs/designs/)
4. QA reviews for each stage (docs/reviews/)
5. Owner sign-off before any building; building is a separate step.
