---
version: alpha
name: Telanganam
description: Premium Telangana heritage and lifestyle commerce; warm off-white surfaces, terracotta actions, editorial serif headings and bilingual typography.
---

# Telanganam Design System

## Overview

Telanganam is a premium Telangana heritage and lifestyle storefront spanning Events (catering, pandugas, folk artists), Telanganam Kitchen (masalas and pindi vantalu), Handlooms (Pochampally and Gadwal) and Gifts. Brand promise: "The Original Taste & Weave of Telangana." Proposed design, not measured from the existing implementation. Reference: Two Brothers Organic Farms storefront and supplied extracted DESIGN.md (30 November 2026). Borrow commercial patterns, not proprietary imagery, copy, logo or fonts.

## Mandatory section hierarchy

Wherever the four business categories appear together (desktop menu, mobile drawer, dropdowns, category discovery, homepage sections, footer category links) they follow one order, without exception:

1. **Events**: catering, pandugas, book an artist, event enquiries
2. **Telanganam Kitchen**: masalas, pindi vantalu, other food
3. **Handlooms**: sarees, dupattas, fabric
4. **Gifts**: gift boxes and festive hampers

The order lives in one place, `CATEGORY_GROUPS` in `src/data/sections.ts`; menus, footer and homepage read it. Secondary links (Our Story, Search, Bag) sit after or beside the four. This hierarchy overrides any earlier ordering in this file.

## Colour and typography

Approved palette: Terracotta #8B3026, Turmeric #E4B65C, Warm Off-White #FAF7F1, Forest Green #354B35, Earth Brown #38251C, White #FFFFFF card surfaces. Tokens live in `src/app/globals.css`.


Warm off-white (#FAF7F1) is the dominant canvas; white (#FFFFFF) lifts cards and form surfaces. The original cream (#F5EDD9) is optional for small editorial accents only, never the default page background. Earth brown is the default text. Terracotta is reserved for commerce actions and selected states. Forest green anchors secondary actions and the footer. Turmeric is a restrained highlight with brown text, never white small text. Keep semantic errors distinct from success; use text/icons as well as colour. Ensure WCAG AA contrast, including hover, disabled and focus states. DM Sans for all headings and functional UI (owner decision). Do not transliterate or invent translations. Self-host licensed font subsets where feasible, use swap and sensible fallbacks.

## Layout

Use a centered 1440px maximum content container, 24–48px desktop gutters and 16px mobile gutters. Breakpoints: 480, 768, 1024, 1280px (adapt existing framework conventions where practical). Four product columns desktop, three tablet where space permits, two mobile; use one column if content cannot fit at 320px. Section spacing 80px desktop, 40px mobile. Product grid gap 20–24px desktop and 12px mobile. No page-level horizontal overflow. Corners: 12px cards, 8px buttons and fields, 16px larger editorial surfaces; the header and the hero banners keep their own 4/8/14px. Elevation means "you can press this": product cards and linked tiles rest flat with a hairline and lift 3px or so with `--shadow-raise` under the pointer; nothing that can't be pressed has a shadow. Overlays may use a restrained scrim. Keep every control at least 44px high (buttons: see Buttons below); text fields and selects are 48px with 16px text (`.ui-field`), so phones don't zoom in. A grid item that holds a field or select gets `min-w-0`, so a long option can never push the page sideways.

## Homepage composition

1. Slim announcement bar (verified promotions only).
2. Main header: brand, Events, Telanganam Kitchen, Handlooms, Gifts, Our Story, search and bag; account only if supported. Mobile drawer in the same order.
3. Full-width banner slider (2:1 pictures, the whole picture and its border visible). Each picture carries its own terracotta button on the image, placed in a clear spot under its words (`cta` in `src/data/banners.ts`, with a separate phone position); no buttons under the banner.
4. Category discovery in the mandatory order: Events, Telanganam Kitchen, Handlooms, Gifts.
5. Section 01, Events & Celebrations: deep earth band, immersive event photography, service cards (not product cards), prominent enquiry CTA.
6. Section 02, Telanganam Kitchen: cream band, category tabs (Masalas, Pindi Vantalu) with product cards, prices, variants and add to bag.
7. Section 03, Handlooms & Traditional Textiles: white editorial band, large textile photograph, craft note, collection links, product cards.
8. Section 04, Gifts & Festive Hampers: turmeric-tint band, curated gift boxes with purchase actions.
9. Brand story and Telangana heritage with family brand links.
10. Trust and quality indicators: verified facts only.
11. Testimonials only when genuine data exists; newsletter only with a real integration (neither exists yet).
12. Footer.

## Components and states

- **Header:** categories in the mandatory order; accessible dropdowns, keyboard navigation, sticky behavior only if useful; compact mobile header. Search must use existing catalog and actual routes; no dead controls. The top strip shows all four sections as tabs ("Kitchen" on phones). The desktop category row is the one place labels stay in capitals. Bag and wishlist badges appear only when the count is above zero. The account icon shows only while customer accounts are switched on. A search with no match offers featured products and the four sections instead of a dead end.
- **Product card:** consistent 1:1 food images, 4:5 handloom images within separate grids; image link, English name, Telugu name if available, actual variant, actual price in INR, genuine rating only if backed by data, add-to-bag button. Keep price and CTA aligned. Render out-of-stock, pending and error states from real data. Use existing inventory and variant logic. Never create fake reviews, crossed-out prices, discounts or badges.
- **Page header:** collection, event and story pages open with `CollectionHeader` (bag, checkout, tracking and product pages keep a plain heading): a cream band with breadcrumbs, the title, one short paragraph and, from 1024px, an optional photo.
- **Missing business facts:** never show a placeholder to customers. Leave the line out and list it in `src/data/missing-details.ts`, which Admin shows to staff.
- **Collection page:** breadcrumbs, title, product count, data-backed sorting and filters, responsive filter drawer, empty states. Food filters and textile filters differ according to real catalog fields.
- **Product detail:** responsive media gallery, accessible variant selection, price, stock, quantity, add to bag, product details, ingredients/allergens/storage or fabric/weave/care only when verified. Existing shipping and return policy, relevant products. Mobile purchase bar must not cover content.
- **Cart:** existing bag state and persistence, selected variants, quantity changes, remove, totals, supported checkout action. No invented shipping thresholds or payment integrations. Keep service enquiry separate from physical product checkout. One subtotal, the largest number in the summary. Remove acts at once and offers Undo for 5 seconds (no "Are you sure?"); only Clear bag asks first. On phones a checkout bar pins to the bottom once the summary's own button scrolls away. Bag and checkout show a step line (Bag → Delivery → Pay → Done; Pay only when online payment is on).
- **Forms and errors:** an error is red text plus an alert icon under its field (`FieldError`), never colour alone, and the field gets `aria-invalid` (red border). Checkbox rows are the whole 44px row, not the 16px box.
- **Event cards:** meaningful photographs, service summary, enquiry CTA. Preserve current form fields, validation, consent, submission and privacy links; do not invent response guarantees.
- **Footer:** dark brown (#241008) with warm off-white text, existing contact and policy links, navigation and family brands. Newsletter only if backed by real integration.

## Buttons

One component, `src/components/ui/Button.tsx`: `Button` for actions, `ButtonLink` (next/link) for navigation that looks like a button, and `buttonClasses()` for the rare span inside a larger link (category tiles). No page builds its own button classes; the old `.btn*` and `.choice` classes are gone. Styles live in `globals.css` under `.ui-btn`.

**Variants, and when to use each**

| Variant | Looks | Use for |
| --- | --- | --- |
| `primary` | terracotta fill, white text | The one action that moves an order or enquiry forward: Add to bag on a product page, Go to checkout, Place order / Pay, Send enquiry, Plan an event. **At most one per view.** |
| `secondary` | ink outline on white | Every other real choice: Buy now, View full bag, Add to bag on product cards (a grid of cards stays calm), Book catering on the three event cards, Apply, Copy, Keep my order. |
| `quiet` | underlined text, 44px hit area | Small or repeated moves: View all, Edit bag, Undo, Print summary, Keep shopping, Use a different email. |
| `danger` | red underlined text; outlined at md/lg | Remove, Clear bag; outlined md for Cancel order and Yes, cancel order. |
| `chip` | white with hairline; ink outline on beige when on | Choices among options: pack sizes, filters, areas, dishes, packages. Needs `aria-pressed` (or `aria-checked`). |
| `icon` | 44×44, transparent | Close, steppers, search, header icons, rail arrows. Always an `aria-label`; glyphs 20–24px. |
| `whatsapp` | ink outline, green chat glyph | A secondary route to WhatsApp (Order on WhatsApp, Ask price, Also send it on WhatsApp). |
| `whatsappSolid` | WhatsApp green fill | Only where WhatsApp is the page's main action (Contact page). |
| `inverse` | light outline on the dark footer | Actions on forest/brown surfaces (newsletter Sign up). |

**Sizes:** `lg` 52px (the main commerce action, sticky bars), `md` 48px (forms, sheets, a second button beside a large one), `sm` 44px (cards, chips, quiet, danger), `icon` 44×44. Nothing smaller. Label 16px/600 (chips 15px/500, 600 when on); `full` makes it full width.

**States**
- Hover: colour, plus a soft `--shadow-action` under the filled button, 150ms, and only on devices that hover (`@media (hover: hover)`).
- Pressed: darker fill (`--accent-pressed`) and 1px down, at once; no scaling or bounce.
- Focus: a 2px `--focus-ring` outline, 2px offset; each dark surface sets its own ring colour.
- Disabled: grey and readable, never terracotta; uses `aria-disabled` so it stays focusable and can explain itself; clicks are ignored.
- Loading: spinner plus `loadingLabel` ("Placing order…"), `aria-busy`; the click is ignored while busy.
- Success: check plus `successLabel` ("Copied", "Link copied") for a moment.
- Loading and success labels share a grid cell with the normal label, so the button never changes width.

**Wording**
- Sentence case, a verb first, saying what happens: "Add to bag", "Go to checkout · ₹1,240", "Place order · ₹489", "Pay ₹489", "Send enquiry", "Track order".
- Put the amount in the label when money moves.
- Name the thing in repeated buttons: "Book catering", "Review Sakinalu"; give a repeated short label a full `aria-label`, such as "Add to bag: Sakinalu, 250 g box" or "Remove filter: Cotton".
- No "Submit", "Click here", "Shop now" or "Proceed". No capitals except the desktop category row.
- A confirmation names both outcomes ("Yes, cancel order" / "Keep my order").

## Photography and art direction

Original Telangana imagery: spice textures, brass vessels, pindi vantalu, ikat textiles, kitchens, weaving and celebrations. Warm natural light, neutral linen, subdued earth tones. Use subtle original ikat-inspired motifs as dividers or editorial accents, never behind dense text. No generic stock clutter, excessive ornaments, gradients or glassmorphism. Existing illustrative imagery must not be represented as actual product photography; retain appropriate disclosure until replaced. Optimize responsive images and reserve dimensions to avoid layout shift.

## Motion and accessibility

Transitions 150–200ms, ease-out; respect prefers-reduced-motion. Two small details, both under 1s and both off under reduced motion: adding to the bag (or wishlist) flies a small copy of the photo to the header icon, whose badge then pops (`src/lib/fly-to-bag.ts`); bag, checkout and free-delivery amounts roll their digits to the new value (`RollingNumber`), and the real number is in the page text once. Sections fade up once as they scroll in (`Reveal`), grid items a beat apart; text arrows slide a few pixels on hover; accordions, tab panels and sheets ease open. All of it stops under reduced motion and content is never hidden without JavaScript. No auto-playing carousel by default. Visible keyboard focus, meaningful alt text, accessible dialogs with focus restoration, labeled forms, proper heading order, lang attributes, status announcements for bag changes. Never hide essential controls on mobile.

## Do and don't

- Do preserve actual products, variants, prices, routes, APIs, bag, checkout, event flows and bilingual content.
- Do centralize tokens and reuse existing components.
- Do use original assets and verified claims.
- Don't copy reference branding or source code.
- Don't copy the reference extraction's same-colour text/background buttons, 16px mobile H1, or 26px interactive controls.
- Don't introduce dependencies, migrate frameworks or rewrite backend just for styling.
- Don't use invented ratings, stock, offers or certifications.
- Don't claim production readiness without testing.
