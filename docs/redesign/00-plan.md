# Telanganam redesign plan (from "The Claude Code Design Playbook")

Date: 10 December 2026. Scope: every customer-facing screen except the hero
banner. Buttons come first.

## 1. What the playbook says, chapter by chapter, and what it means here

| # | Chapter | Core idea | How it applies to Telanganam |
|---|---------|-----------|------------------------------|
| 01 | Sign-in | One screen, no tabs, main options as big buttons, email as one quieter button, artwork up top, buttons at thumb height, terms at the bottom, "Last used" badge | `/account/login` (LoginClient): one screen for sign in and sign up, main way in first, the email form behind one "Continue with email" button, policy links at the bottom, remember the last method |
| 02 | Dashboard | No gradients, one icon set, no meaningless badges, no cards in cards, group related things, inner radius = outer radius minus padding, no looping animations | Account / My orders and order tracking: flatten nested boxes, match corners, one icon set (the brand icons in `src/components/brand`), stop any looping motion |
| 03 | Pricing | Show only what differs, price is biggest, one obvious pick, clear switch, buttons that say what happens, reassurance | Product cards and product page: price is the biggest thing; pack sizes (100 g / 250 g / 500 g) are the "plans"; button text says the result ("Add 250 g to bag"); reassurance (free delivery threshold, returns) under the buy button, only if true |
| 04 | Paywall | No fake timers or crowns, few options, one badge, billed price big, show what happens next, an X you can find | Checkout and bag: no fake urgency, total is the biggest number, show the steps (bag → details → pay → confirmation), clear close on the bag drawer, policy links at the bottom |
| 05 | Landing page | Show the real product, no purple glow, say what it does, no sparkle pills, one main button and a quiet link, real social proof, calmer type, product is the focus | Home below the banner: one main action and one quiet link under the banner, category tiles that show real products, no invented proof |
| 06 | App Store slides | Brand colour, few words, best first, real ratings only | Section headers and category tiles: few words, best sellers first, ratings only from real reviews |
| 07 | Small details | Pick two: numbers that roll, icons that react, show where it went, hold to peek, cards that open, haptics, celebrate rare moments | Pick two for a shop: (1) "show where it went" when adding to bag, with the bag icon bumping (the bag badge pop already exists, extend it), (2) icons that react on the wishlist heart. Optional: bag total rolls. No motion elsewhere |
| 08 | UX laws | Jakob, Hick, 60-30-10, Von Restorff, aesthetic-usability, peak-end, Zeigarnik + ten more (44px targets, 16px text and fields, proximity, 400ms feedback, Miller, 4.5:1 contrast, common region, serial position, Tesler, goal gradient) | Becomes the checklist every screen is tested against (section 4) |
| 09 | Three tests | Squint, 5-second, delete | Run on home, collection, product, bag and checkout, before and after |
| 10 | Design tools | shadcn/ui, 21st.dev, React Bits, Impeccable, Pinterest, Fontshare, Refero | Use the 21st.dev skill already installed for reference sections; shadcn is set up (`components.json`) but DESIGN.md forbids new dependencies just for styling, so build our own small button set instead |
| 11 | References first | Collect, label, design system first, then build | Agent 1 collects and labels e-commerce references; the system is updated before screens change |
| 12 | Design extraction | Measure real sites, don't guess | Agent 1 measures reference stores (colours, button sizes, radii) from their pages, never copies logos, photos or words |
| 13 | Design memory | DESIGN.md + tokens read before UI work | Update `DESIGN.md` and the tokens in `globals.css`; nothing ships with values that aren't tokens |
| 14 | Graphics in code | Icons drawn from one grid and stroke | Any new icon matches the existing brand icon stroke and grid |

Not used: the playbook's suggestion to download skill zips from a third-party
site with curl. Those would need your approval first, and the work below does
not depend on them.

## 2. Where the site stands today (measured in the code)

- No shared button component. 125 `<button>`s and 127 `<Link>`s are styled by
  hand in more than 12 files, with mixed heights (h-10, h-11, h-[52px]),
  colours (terracotta, ink, forest, outline) and radii.
- Tokens exist in `src/app/globals.css` (accent, ink, forest, radius-button
  4px, radius-card 8px) and rules exist in `DESIGN.md`, but components don't
  all use them.
- The hero banner was just replaced and resized; it stays as it is.

## 3. The three agents

Run one after the other: each reads the one before.

### Agent 1: E-commerce UI/UX researcher
- Goal: what makes buttons and shop screens convert and feel trustworthy,
  especially for food and textile stores in India.
- Sources: Baymard Institute (product page, cart, checkout, mobile),
  Nielsen Norman Group (buttons, CTAs), WCAG 2.2 (target size, contrast,
  focus), Apple HIG and Material 3 (button types and sizes), Shopify and
  Shopify Dawn theme patterns, plus 4–6 real Indian heritage, food and
  handloom stores to measure (button height, radius, colour, wording).
- Output: `docs/redesign/01-research.md`: findings with sources, a labelled
  reference list (what to borrow, what to avoid), and a proposed button system.

### Agent 2: UX reviewer
- Goal: apply the research and the playbook's laws and tests to every
  customer screen on the running site (localhost:3000), at phone and desktop.
- Screens: home (below the banner), header and menus, bag drawer, /food,
  /handlooms, /gifts, /shop, product page, /cart, /checkout, /wishlist,
  /account/login, /track, /events and /book, footer.
- Output: `docs/redesign/02-ux-audit.md`: an inventory of every button type
  in use, each screen scored against the 17 laws and the three tests, and a
  ranked change list with exact files.

### Agent 3: Senior UI/UX designer (builds it)
- Goal: build the button system and apply the ranked changes everywhere
  except the hero banner.
- Output: code changes, an updated `DESIGN.md`, and
  `docs/redesign/03-changes.md` listing what changed and why.

## 4. The button system (the main focus)

To be confirmed by the research, starting from the playbook:

1. One `Button` component (and a matching link style) in
   `src/components/ui/Button.tsx`; every button on the site uses it.
2. Variants, each with one job:
   - Primary: terracotta fill, white text. The one main action per screen or
     card (Von Restorff: the only thing in the accent colour).
   - Secondary: outline in ink, for the second choice next to a primary.
   - Quiet: text link style, for "View details", "Clear filters".
   - Icon: 44 × 44 tap area, with an accessible name.
   - WhatsApp: brand green, only for WhatsApp actions.
   - Danger: for remove and delete, text plus icon.
3. Sizes: 44px minimum everywhere (Fitts); 48–52px for the main action on
   product, bag and checkout; 16px label text.
4. States: hover, pressed, focus ring, disabled (still 4.5:1 for text),
   loading (spinner within 400ms, Doherty), success (brief check, then back).
5. Words say what happens: "Add to bag", "Go to checkout", "Pay ₹1,240",
   "Book catering". Never the same vague word on every button.
6. One radius for all buttons (a token), inner corners follow outer ones.

## 5. Checklist every screen must pass

Jakob · Hick · 60-30-10 · Von Restorff · aesthetic-usability · peak-end ·
Zeigarnik · 44px targets · 16px text and fields · proximity · 400ms feedback ·
Miller (7 items) · 4.5:1 contrast · common region · serial position · Tesler ·
goal gradient · squint test · 5-second test · delete test.

## 6. Rules that don't move

- The hero banner (images, size, behaviour) stays as it is.
- Section order: Events, Telanganam Kitchen, Handlooms, Gifts (DESIGN.md).
- Real products, prices, variants, routes, bag, checkout and booking logic
  stay; this is a visual and wording redesign.
- No invented ratings, reviews, offers, timers or badges.
- No new npm dependencies for styling.
- Admin screens are out of scope.

## 7. Checking the result

- Browser preview at 375, 768, 1366 and 1860 wide; squint test screenshots
  before and after.
- `npx tsc --noEmit`, `npm run lint`, and the e2e tests updated for changed
  wording.
- Nothing is committed until you have looked at it.
