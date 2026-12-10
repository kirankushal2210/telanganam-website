# 03 · What changed, and why

This is the build that follows the research (`01-research.md`) and the audit (`02-ux-audit.md`). It changes visuals, layout and wording only. Products, prices, variants, routes, the bag, checkout, payment, booking and the APIs work as before. The hero banner, the section order and the masala "no veg mark" rule are untouched. No dependencies were added, and admin was not touched.

References: audit item IDs (P1-x, P2-x, P3-x), research sections (§x), and the laws named in the audit (Fitts, Hick, Jakob, Von Restorff, goal gradient, Miller, Tesler, Doherty).

## The button system (P1-1, P1-3, P1-4, P1-5, P2-11)

- **New:** `src/components/ui/Button.tsx` provides `Button`, `ButtonLink` and `buttonClasses()`. It has nine variants and four sizes (52/48/44px, plus 44×44 icon). Styles are `.ui-btn*` in `globals.css`. The full rules are in DESIGN.md › Buttons.
- **Tokens:** these were added to `:root`:
  - `--btn-h-lg/md/sm`, `--btn-font-size`, `--btn-font-weight`
  - `--on-accent`, `--accent-pressed`
  - `--whatsapp`, `--whatsapp-hover`
  - `--focus-ring`
  
  The brown theme got its own accent, pressed and focus values (P3-9). Dark surfaces (footer, top strip) set their own focus-ring colour.
- **States:**
  - Hover only on hover devices, 150ms (research §4.5).
  - Pressed is darker plus 1px down. The two global press-scales are gone (P2-11, Doherty).
  - Focus is a 2px ring.
  - Disabled uses `aria-disabled` and stays readable.
  - Loading and success swap the label in place, so the width never changes (research §4.4).
- **Old classes removed:** `.btn`, `.btn-primary`, `.btn-ink`, `.btn-outline`, `.btn-quiet`, `.btn-lg` and `.choice` are deleted. Nothing customer-facing uses them now, and no hand-made button class strings remain outside admin. Admin still uses `control-transition`, so that class stays.
- **One terracotta per view (P1-3, Von Restorff):**
  - Product-card Add to bag stays **secondary**, as the audit chose over the research.
  - The three event cards are secondary.
  - Section "see all" links are quiet.
  - Buy now is secondary.
- **Fields (P1-8, P2-10):** a new `.ui-field` class is 48px, with 16px text and an ink border plus the focus ring. It turns red when `aria-invalid`. A new `FieldError` component (`src/components/ui/FieldError.tsx`) adds an alert icon so an error never relies on colour alone. It is used in:
  - checkout
  - tracking
  - sign-in
  - review form
  - booking form
  - catalogue search and sort

## Per screen

**Header and phone menu** (`SiteHeader.tsx`, `layout.tsx`)
- The top strip shows all four sections as tabs: "Kitchen" on phones, "Telanganam Kitchen" from sm. Labels are no longer in capitals (P2-7, Jakob).
- The bag and wishlist badges show only above 0 (P2-4).
- The account icon and the drawer's "Your account" show only while accounts are on. `layout.tsx` passes `supabasePublicConfig() !== null` (P2-9).
- Header icons and the close and search controls are 44px icon buttons.
- The phone drawer's four outlined buttons became quiet rows with icons (P2-16).
- The nav icon wiggles are removed (P2-11).
- A search with no match now offers three featured products and the four sections (P3-2, Tesler).
- The header publishes its height as `--header-h`, so the phone Filter row can pin under it.
- The desktop category row stays in capitals as a deliberate exception (documented).

**Home** (`app/page.tsx`, `HomeShopShowcase.tsx`, `EventTiles.tsx`)
- "Plan an event" is primary and "Shop Telanganam Kitchen" is secondary. Both are 52px at every width and stack below 480px.
- The category tile labels are now "Plan an event / Shop kitchen / Shop handlooms / Shop gifts", in sentence case.
- The event cards use a secondary "Book …" button plus specific quiet links: "What's in catering", "What's in a festival" and "About the artists".
- The duplicate outlined Kitchen link is gone (P2-5).
- Handloom collection links are chips. "View all handlooms" and "View all gift boxes" are quiet.
- Tabs are 48px at 16px.
- The banner and the section order are untouched.

**Product cards** (`ProductRail.tsx`, `WishlistButton.tsx`)
- Sizes are chips showing the short `weightOrMeasure` (P2-14). There is a select only above three sizes.
- Add to bag is secondary sm, and its aria-label is kept.
- Unpriced items get "Ask price" (WhatsApp).
- The stepper uses icon buttons. The label "✓ Added" shows for 1.5s.
- Adding flies the photo to the bag. Saving to the wishlist flies it to the heart (P2-12).

**Product page** (`ProductDetailClient.tsx`, `shop/[slug]/page.tsx`, `ProductGallery.tsx`)
- Price and Add to bag now sit straight after the name, and the story moved below the buy box. The gallery is 4:3 (food) or 1:1 (textiles) on phones. With these changes the price is on the first phone screen: about 690px for Sakinalu and 790px for the saree, at 812px (P2-1).
- The name is about 36px and the price 36px (P3-6).
- Pack sizes are chips. The stepper is 52px.
- The main button reads "Add to bag · ₹{line total}" and the amount rolls. Buy now is secondary.
- The sticky bar reads "Add {size} · ₹{total}".
- The selected thumbnail has an ink border.

**Collection pages** (`ShopCatalogView.tsx`)
- Filters and the active-filter pills are chips. The pills have an aria-label "Remove filter: …".
- On phones, the count, Filter and sort row pins under the header (P2-6).
- The sheet has a primary "Show N products" button.
- The search and sort controls are 16px fields.

**Bag drawer** (`CartDrawer.tsx`, `BagLineNotice.tsx`)
- The close glyph is 24px and quantities are 16px.
- Remove is a danger button with a 5-second **Undo** (P2-15). The Undo is shared with the bag page through `useUndoableRemove`.
- The subtotal is the biggest number and it rolls.
- The main button reads "Go to checkout · ₹{subtotal}".
- "View full bag" is secondary and "Order on WhatsApp" uses the whatsapp variant.
- The payment note is one line plus a "How delivery works" link (P3-8).
- The empty state offers "Shop Telanganam Kitchen" plus a quiet "Browse handlooms".

**Bag page** (`cart/page.tsx`, new `CheckoutSteps.tsx`)
- The step line reads Bag → Delivery → Pay → Done. Pay appears only when online payment is on (P2-3, goal gradient).
- The summary has one total: "Subtotal (n items)". The run-together "DeliveryShown…" row is fixed (P2-13).
- On phones, a sticky "Go to checkout · ₹…" bar appears once the summary button leaves view (P2-2).
- Clear bag is a danger button and still asks first.

**Checkout** (`checkout/page.tsx`)
- **State drop-down fix (P1-6):** every label is `min-w-0` and fields are `.ui-field` (width 100%, min-width 0). The page is 375px wide at 375px, including with errors shown.
- The step line is shown. On phones, a collapsible "Order summary (n items) · ₹total" appears above the form (P2-3).
- Area chips are now chips.
- Checkbox rows are 44px.
- Errors are red with an icon.
- The submit button reads "Place order · ₹…" when offline or "Pay ₹…" when online, and shows "Placing order…" while working.
- "Edit bag" is quiet and "Apply" is secondary.
- The total rolls instead of popping.

**Order, tracking, invoice, account, reviews**
- **Tracking:**
  - "Track order" is primary.
  - "Cancel order" is a danger button. The confirmation reads "Yes, cancel order" / "Keep my order".
  - "Request a return" is secondary.
  - The review buttons read "Review {name}".
- **Order confirmed:**
  - "Track this order" is primary (secondary while a payment is still due, when "Pay ₹…" is the one primary).
  - "Send order details on WhatsApp", "Copy tracking link" (shows "Link copied"), "Print summary" and "Keep shopping".
- **Invoice:** "Print or save as PDF" (the real action) and a quiet "Back to the order".
- **Sign-in:** primary buttons with loading labels, quiet "Send a new code" and "Use a different email", and `.ui-field` fields.
- **Sign out:** secondary.
- **My orders:** quiet "View order" and "Invoice".
- **Review form:** "Send review" is primary with a loading label. The Yes/No answer looks like a chip.

**Events and booking** (`BookingForm.tsx`, `CateringConfigurator.tsx`, events pages)
- "Send enquiry" is primary terracotta and full width, with no chat glyph (P2-8, Jakob).
- After sending, "Also send it on WhatsApp" uses the whatsapp variant.
- Dish chips, the diet filter chips and the package choice ("Choose this package" / "Chosen") are chips.
- Booking fields use `.ui-field` and `FieldError`.
- Events, festivals and artists pages use primary and secondary ButtonLinks.

**Footer and site-wide**
- **Newsletter fix (P1-7):** the field is `h-12 w-full`, flex-1 only from sm. It is 48px at 375 and 1366. The Sign up button is the inverse variant, with "Adding…" while working.
- Footer links are at least 44px at every width.
- On phones the link groups sit in two columns (P3-1, Miller), instead of collapsing.
- The currency select is 44px at 16px.
- The consent banner has two equal secondary buttons, so neither choice is pushed.
- In the WhatsApp preview, close is 44px and Copy shows "Copied".
- The Contact page uses `whatsappSolid`.
- 404 and error pages use the components ("Browse the shop"). `global-error` uses matching inline styles: 48px, 4px radius, 16px/600.

## Details (P2-12): both under 1s, both off under reduced motion

- **Fly-to-bag:** `src/lib/fly-to-bag.ts` uses the Web Animations API.
  - A 48px copy of the photo arcs to the bag or heart in 560ms.
  - The badge pop is held during the flight, then plays when it lands.
  - It skips itself when the target isn't visible or under reduced motion.
- **Rolling numbers:** `src/components/ui/RollingNumber.tsx` handles the drawer, bag and checkout totals, the product line total and the free-delivery amount.
  - Digits roll in 350ms and never on the first render.
  - The digit columns are drawn with CSS `content`, so the page text contains the real value once (screen readers, copy and the e2e text checks).
  - Digits are proportional, because DM Sans' tabular "1" read as "₹1 95" at 24px.

## Tests

- `tests/e2e.mjs`:
  - The account check now expects the header link to be **hidden** while accounts are off.
  - The bag-page subtotal regex accepts "Subtotal (n items)".
- Kept so the existing tests still match: "Place order", "Track", "Filter", "Add to bag", "Change to N", "Sign up", "Send review", "Copy tracking link", "Shop Telanganam Kitchen", the quantity aria-labels and the Cotton chip.
- **Already failing before this work:** "Category row stays pinned at the top" (navTop===0) is affected by the owner's sticky-header change, not by this work. I left it alone.

## Deliberately not done

- **P2-6, a "Filter and sort" sheet:** sort stays as a select beside the Filter button. Calling the button "Filter and sort" would promise a sort that isn't in the sheet. The row is sticky on phones as asked.
- **P3-3, the /shop banner:** the banner is fixed by the brief.
- **P3-4, Gifts imagery:** needs real photographs.
- **P3-5, "[Company name to be confirmed]" placeholders:** owner content.
- **P3-7, richer tracking details:** OrderView already shows status, dates and items. Reworking it went beyond this pass, so I left it.
- **P3-1, collapsible footer groups:** I chose two columns instead. It is simpler, with no hidden links, and the footer is about one and a half screens.
- **The console error on `/shop/[slug]`:** a dev-only Next.js 16 warning about `params` outside Suspense. It is not from this work, because that file's params code is unchanged.
