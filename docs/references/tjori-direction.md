# Visual direction: Tjori-inspired

Tjori (tjori.com) is our main reference for how a premium Indian heritage
D2C store feels. We borrow **patterns**, never its images, copy, logo, fonts,
colours or code. Telanganam keeps its own palette and type (DESIGN.md).

## What we know (sources)
- Owner's screenshot (December 2026): full-width hero artwork, edge to edge,
  with the button inside the picture. Already done on our home page.
- tjori.com home page, read 10 December 2026 (text only; category and
  product pages were rate-limited): a short promo strip; full-width image
  links; "shop by price" tiles; named collection cards with a one-line craft
  descriptor and an "Explore collection" link; "Just in" image tiles; a best
  buys product rail; "Craft stories" as a top-level collection; editorial
  blog cards; FAQ and brand story above the footer; cart, search and size
  guide open as side drawers.
- Not yet verified: card ratios, hover behaviour, grid columns, fonts and
  colours. The ui-designer checks these by screenshotting tjori.com at 375
  and 1366 before designing, and adds what it finds here with the date.
- **ui-designer, 10 December 2026** (Playwright, headless Chromium, read-only,
  home, /collections/sarees and one product page at 375 and 1366; patterns
  only, nothing copied):
  - **Collection page is title-first:** no banner; a large centred serif
    title, then the breadcrumb, then a sort select on the right. At 1366 a
    left filter column (~210px, collapsed accordions) beside a 3-column grid;
    at 375 a 2-column grid under a slim filter / sort icon row.
  - **Product cards:** tall portrait photos, about 2:3 (335×495 at 1366,
    168×280 at 375), edge to edge with no box or shadow; gaps about 30px
    desktop, 10px phone. Under the photo: one-line name (truncated), price
    row with a small bag icon. Hover on desktop showed no zoom or photo
    swap in our check; a small quick-view icon appears on the photo.
  - **Home:** centred serif section headings with lots of air above and
    below (~60–90px); collection cards 3-up at 1366 (408×437) with the name,
    a one-line descriptor and an "Explore collection" button over the
    photo; a 2-up row of large image links.
  - **Type and colour:** a light serif for headings and a plain sans for
    everything else; white canvas; dark charcoal header; beige top strip.
  - **Product page:** thumbnails in a column left of a large photo at 1366;
    full-width swipe gallery with dots at 375, where name and price fall
    below the first phone screen.
  - **Where we deliberately differ:** Tjori leads with sale badges, struck
    prices and ratings (our truth rules forbid them); its card text sits on
    photos (we keep text below, audit #18); its phone product page pushes
    the buy box below the first screen (we fix that, audit #14). Food stays
    1:1 and handlooms 4:5 (DESIGN.md), not 2:3.

## Principles to apply
1. **Image-led, edge to edge.** Large photography carries the page; text sits
   on calm space beside or below it, not crammed over it.
2. **Editorial rhythm.** Alternate full-width image bands, two-up story
   blocks and product rails, so the page reads like a magazine, not a grid
   dump. One idea per band.
3. **Generous whitespace.** Section spacing at the top of DESIGN.md's range
   (72px desktop, 40–48px phone); fewer things per row rather than smaller
   things.
4. **Collections with a craft line.** Category and collection cards carry a
   name plus one true line about the craft ("Pochampally ikat, handwoven"),
   and a quiet "Explore" link.
5. **Craft stories.** Short story blocks about weavers, kitchens and
   festivals linking into products, using only true, owner-confirmed facts.
6. **Calm product cards.** Picture first, name, size, price, one action.
   Wishlist heart on the image. Second-image reveal on hover where a second
   photo exists.
7. **Drawers, not page jumps,** for bag, filters and quick views on phones.

## Where we differ from Tjori
- No sale-led layout, struck-through prices or discount tiles (brand.md truth
  rules). "Shop by price" only with real price bands from the catalogue.
- Four fixed sections in our order, not a fashion category tree.
- Our header stays as it is.
- Accessibility (accessibility.md) wins over any visual pattern.
