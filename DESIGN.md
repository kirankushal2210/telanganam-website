---
version: alpha
name: Telangaanam
description: Telangana food, handlooms, gifts and events; cream pages, one deep maroon for words, buttons and footer, a light serif for headings, rounded photographs, tonal product photos.
---

# Telanganam Design System

## Overview

Telanganam is a premium Telangana heritage and lifestyle storefront spanning Events (catering, pandugas, folk artists), Telanganam Kitchen (masalas and pindi vantalu), Handlooms (Pochampally and Gadwal) and Gifts. Brand promise: "The Original Taste & Weave of Telangana." Direction set by the owner on 23 December 2026: flamingoestate.com leads for everything below the header and home banner, and for the product page; corpusnaturals.com, saltandstone.com, necessaire.com, dedcool.com, fume-studio.com and dsanddurga.com are secondary. Borrow their restraint, not their imagery, copy, logo or fonts. The header, its search and menu panels, and the desktop home banner keep their own look: a "Locked" rule in `globals.css` holds their colours and button shape.

## Mandatory section hierarchy

Wherever the four business categories appear together (desktop menu, mobile drawer, dropdowns, category discovery, homepage sections, footer category links) they follow one order, without exception:

1. **Events**: catering, pandugas, book an artist, event enquiries
2. **Telanganam Kitchen**: masalas, pindi vantalu, other food
3. **Handlooms**: sarees, dupattas, fabric
4. **Gifts**: gift boxes and festive hampers

The order lives in one place, `CATEGORY_GROUPS` in `src/data/sections.ts`; menus, footer and homepage read it. Secondary links (Our Story, Search, Bag) sit after or beside the four. This hierarchy overrides any earlier ordering in this file.

## Colour and typography

Cream #FDFBF6 pages; one deep maroon #4A1712 for words, lines, primary buttons and selected states; #7A4F49 for secondary words; a pale tint #F6EEE8 for the few bands and boxes; a deep maroon footer with cream words. The locked header stays white with the black strip and brick red #8B3026. Tokens live in `src/app/globals.css` (some old names, such as `--surface-cream`, are kept as aliases). Keep semantic errors distinct from success; use text and icons as well as colour. WCAG AA contrast everywhere, including hover, disabled and focus.

Two typefaces. **Newsreader** (free, the closest match to flamingoestate.com's Exposure; owner, 23 December 2026) for headings, product and tile names, FAQ questions and footer column titles: weight 400, normal sentence case, slightly tight (page title up to 52px, section title up to 40px, panel title 23px, names under photos 18-20px, `.type-name`). **Hanken Grotesk** for everything else: body, prices, sizes, forms, and buttons in small capitals. Header, banner and Admin keep their own fonts. Body text is 15px. Nothing on the storefront is heavier than 500. Do not transliterate or invent translations.

## Layout

Edge to edge up to 1840px, gutters 40px desktop and 16px mobile. Breakpoints: 640, 768, 1024, 1280px. Four product columns desktop, three tablet, two mobile; one column below 360px. Section spacing 80px desktop, 48px mobile. Product grid gap 20px across and 56px down on desktop, 12px and 40px on mobile. No page-level horizontal overflow. Corners: product photos and boxes 8px (`--radius-card`), large feature photos and the product page's photo stage 20px (`--radius-editorial`), buttons and size pickers full pills (`--btn-radius`). No shadows on the page: under the pointer a photo zooms 3% and words underline. Overlays may use a restrained scrim. Keep every control at least 44px high (buttons: see Buttons below); text fields and selects are 48px with 16px text (`.ui-field`), so phones don't zoom in. A grid item that holds a field or select gets `min-w-0`, so a long option can never push the page sideways.

## Homepage composition

1. Black strip: the delivery rule, and Track order from 1024px.
2. Header (below).
3. Banner slider: 2:1 pictures, and separate 9:16 pictures on a phone held upright (`tall` in `src/data/banners.ts`). Each carries one small, slim outlined pill in the maroon of the printed words, smaller and lighter than the headline; it never fills with colour, not even under the mouse (owner, 24 December 2026). No buttons under it.
4. Category tiles in the mandatory order: rounded photos with the serif name and a short cue below.
5. Events & celebrations: three large rounded photos (catering, festivals, artists), each with a centred serif name and a filled pill button below; swiped on a phone. "Send an enquiry" is a word link under them.
6. Telangaanam Kitchen: centred heading, tabs, a product row with a thin progress line, then two feature photos (masalas, pindi vantalu).
7. Handlooms: the three collections as word links, then a product row.
8. Gifts: the three gift boxes.
9. One sentence about the family on the tint, then the shop's facts. Verified facts only; no testimonials until there are real ones.
10. Footer.

A section is its heading, then its products. No introductory sentences and no descriptions on photos (owner: "clutter").

## Components and states

- **Header:** one white row, pinned: logo far left, the menu as plain capitals in the centre (Gifts in brick red; no icons or chevrons), then search, wishlist, account and BAG at the far right. Each category opens a full-width panel with large links and one photo. Search opens a panel at every size. On phones: logo left; search, wishlist, bag and menu right; the menu slides in from the right with large links. Badges appear only above zero. The account link shows only while customer accounts are switched on. A search with no match offers featured products and the four sections.
- **Product card:** no box, everything left-aligned. Rounded photo (1:1 food, 4:5 handlooms), name in the serif, sizes as plain words (underlined when chosen; a select when the words are long), then an outlined pill with "Add to bag" on the left and the price on the right; once in the bag the pill holds the stepper. No description. The price-per-100 g line keeps its height when empty, so rows line up. Render out-of-stock, pending and error states from real data. Never create fake reviews, crossed-out prices, discounts or badges.
- **Page header:** collection, event and story pages open with `CollectionHeader` (bag, checkout, tracking and product pages keep a plain heading): a white band with breadcrumbs, the title, one short paragraph and, from 1024px, an optional photo.
- **Missing business facts:** never show a placeholder to customers. Leave the line out and list it in `src/data/missing-details.ts`, which Admin shows to staff.
- **Collection page:** breadcrumbs, title, product count, data-backed sorting and filters, responsive filter drawer, empty states. Food filters and textile filters differ according to real catalog fields.
- **Product detail:** after flamingoestate.com (owner's screen recording, 23 December 2026). From 1024px: small photos in a column, one large rounded photo stage that stays in view with previous and next buttons, and the buying panel on the right: breadcrumb, serif name, sizes as one segmented pill, a bordered box with size, price and true facts (stock, MRP, delivery rule; no batch or best-before dates until real ones exist), stepper and "Add to bag" pill, Buy now, wishlist, story, then hairline rows (`ProductFold`; Ingredients or Weave starts open). A square studio photo is shown whole and its own backdrop is carried on to the stage's edges. Below: the one-line description on a tint band, "You may also like" (same shelf first), reviews on a tint band, and three category pills. On phones: photos to swipe with a line per photo, then the panel, with the purchase bar pinned once Add to bag has scrolled away. Ingredients, allergens, weave and care only when verified. Nothing Flamingo has that we don't: no subscriptions, badges or review scores.
- **Cart:** existing bag state and persistence, selected variants, quantity changes, remove, totals, supported checkout action. No invented shipping thresholds or payment integrations. Keep service enquiry separate from physical product checkout. One subtotal, the largest number in the summary. Remove acts at once and offers Undo for 5 seconds (no "Are you sure?"); only Clear bag asks first. On phones a checkout bar pins to the bottom once the summary's own button scrolls away. Bag and checkout show a step line (Bag → Delivery → Pay → Done; Pay only when online payment is on).
- **Forms and errors:** an error is red text plus an alert icon under its field (`FieldError`), never colour alone, and the field gets `aria-invalid` (red border). Checkbox rows are the whole 44px row, not the 16px box.
- **Event cards:** meaningful photographs, service summary, enquiry CTA. Preserve current form fields, validation, consent, submission and privacy links; do not invent response guarantees.
- **Footer:** the same on every page, matched to flamingoestate.com's by measurement in our maroon (owner, 24 December 2026): four 206px link columns (Events, Shop, Our Family, Help; 24px serif titles, 15px links on a 27px pitch, capitalised), the one-line email sign-up with SUBSCRIBE at its end, the Instagram, Facebook, Pinterest and Spotify marks (links only once their address is in `config.ts`), our wordmark alone centred below (without the "By TD" line, by CSS mask), one centred legal line, and a round WhatsApp chat button at the right. On phones it leaves room for the pinned buy bar, and Back to top hides while it is on screen. No sentences, no currency choice (it is at checkout). Newsletter only if backed by real integration.

## Buttons

One component, `src/components/ui/Button.tsx`: `Button` for actions, `ButtonLink` (next/link) for navigation that looks like a button, and `buttonClasses()` for the rare span inside a larger link (category tiles). No page builds its own button classes; the old `.btn*` and `.choice` classes are gone. Styles live in `globals.css` under `.ui-btn`.

**Variants, and when to use each**

| Variant | Looks | Use for |
| --- | --- | --- |
| `primary` | maroon fill, white capitals | The one action that moves an order or enquiry forward: Add to bag on a product page, Go to checkout, Place order / Pay, Send enquiry, Plan an event. **At most one per view.** |
| `secondary` | ink outline on white | Every other real choice: Buy now, View full bag, Add to bag on product cards (a grid of cards stays calm), Book catering on the three event cards, Apply, Copy, Keep my order. |
| `quiet` | underlined text, 44px hit area | Small or repeated moves: View all, Edit bag, Undo, Print summary, Keep shopping, Use a different email. |
| `danger` | red underlined text; outlined at md/lg | Remove, Clear bag; outlined md for Cancel order and Yes, cancel order. |
| `chip` | white with hairline; ink outline on grey when on | Choices among options: pack sizes, filters, areas, dishes, packages. Needs `aria-pressed` (or `aria-checked`). |
| `icon` | 44×44, transparent | Close, steppers, search, header icons, rail arrows. Always an `aria-label`; glyphs 20–24px. |
| `whatsapp` | ink outline, green chat glyph | A secondary route to WhatsApp (Order on WhatsApp, Ask price, Also send it on WhatsApp). |
| `whatsappSolid` | WhatsApp green fill | Only where WhatsApp is the page's main action (Contact page). |
| `inverse` | light outline | Actions on dark surfaces. |

**Sizes:** `lg` 52px (the main commerce action, sticky bars), `md` 48px (forms, sheets, a second button beside a large one), `sm` 44px (cards, chips, quiet, danger), `icon` 44×44. Nothing smaller. Label 13px/500 in capitals (chips 14px, as written, so units stay "250 g"); `full` makes it full width.

**States**
- Hover: colour, 150ms, and only on devices that hover (`@media (hover: hover)`).
- Pressed: darker fill (`--accent-pressed`) and 1px down, at once; no scaling or bounce.
- Focus: a 2px `--focus-ring` outline, 2px offset; each dark surface sets its own ring colour.
- Disabled: grey and readable, never ink; uses `aria-disabled` so it stays focusable and can explain itself; clicks are ignored.
- Loading: spinner plus `loadingLabel` ("Placing order…"), `aria-busy`; the click is ignored while busy.
- Success: check plus `successLabel` ("Copied", "Link copied") for a moment.
- Loading and success labels share a grid cell with the normal label, so the button never changes width.

**Wording**
- Write labels in sentence case, a verb first, saying what happens (CSS shows them in capitals): "Add to bag", "Go to checkout · ₹1,240", "Place order · ₹489", "Pay ₹489", "Send enquiry", "Track order".
- Put the amount in the label when money moves.
- Name the thing in repeated buttons: "Book catering", "Review Sakinalu"; give a repeated short label a full `aria-label`, such as "Add to bag: Sakinalu, 250 g box" or "Remove filter: Cotton".
- No "Submit", "Click here", "Shop now" or "Proceed".
- A confirmation names both outcomes ("Yes, cancel order" / "Keep my order").

## Photography and art direction

**Product photos:** one colour per picture. The product stands on a plain matte surface before a seamless wall in its own colour family, lit softly from the upper left, with a real shadow; no props. Only the masalas are shown in packs (each on its pack colour, always with the original logo file); snacks are shown as they are. **Handlooms:** folded cloth on a block, with block and wall in one colour taken from the cloth; the weave is always the real one (`*-studio.jpg`); the Gadwal is plain turmeric yellow with an interlocked magenta silk border and gold zari. **Close-ups:** every product has a second photo taken near, on the same colour (`*-close.jpg`), showing only what is in the recipe or the weave. **Gift boxes:** one open maroon box or trunk on its own colour, holding exactly what is listed; masala packs in it carry the original logo file. The home and menu Festivals photo always shows Bathukamma, Bonalu and the Sammakka Saralamma Jathara together. **Events, festivals and artists:** never in the product style (owner). Natural photographs of people in the moment, warm daylight, one clear subject. The listings on Book an artist (owner, 24 December 2026: no plain background, people and Telangana culture behind them) are 4:5: one artist or pair sharp in front with the right instrument, and a real scene softly behind: a Bonalu procession (dappu), a village temple with the troupe and audience (Oggu katha), Bathukamma by a lake (folk singers), a gathering under a banyan tree (Burra katha) (`artist-*-live.jpg`). Each keeps its Sample tag until the real artist and photo replace it. **Category tiles:** the first is named Festivals and opens `/events/festivals` (owner, 24 December 2026): one woman with a Bathukamma against a plain antique-gold wall, soft window light, gold and maroon only; Kitchen, Handlooms and Gifts are one object on its own colour (`public/images/section-*.jpg`). **Other photos:** warm natural light, kitchens and weaving. No generic stock clutter, excessive ornaments, gradients or glassmorphism. Existing illustrative imagery must not be represented as actual product photography; retain the disclosure until it is replaced. Optimize responsive images and reserve dimensions to avoid layout shift.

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
