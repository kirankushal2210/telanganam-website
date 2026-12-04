# UI/UX report

**Tests:**
- `qa/tests/uiux.spec.ts`: 16 key pages on Edge desktop (1366×768) and a Pixel 7 phone profile.
- `qa/tests/responsive.spec.ts`: 12 pages × 7 widths.
- `qa/tests/crossbrowser.spec.ts`: Firefox, Safari desktop, iPhone 13, iPad, Android Chrome.

**Target:** live site, read-only.
**Screenshots:** `qa/evidence/uiux-desktop-edge/`, `qa/evidence/uiux-mobile-edge/`, `qa/evidence/responsive/`, `qa/evidence/crossbrowser/`.

## What the automated checks found

| Check (per page) | Desktop | Phone | Notes |
|---|---|---|---|
| Broken images (failed or 0-width after load) | 16/16 pass | 16/16 pass | |
| Images without alt text | 16/16 pass | 16/16 pass | |
| Heading font is DM Sans | pass | pass | |
| Telugu text uses a Telugu font (Noto Sans Telugu) | pass | pass | |
| Cut-off text (content wider than its box) | pass | pass | |
| Tap targets at least 24×24 px | n/a | **8 pages fail** | Breadcrumb links, BUG-009 |
| "To be confirmed" placeholders | **5 pages** | **5 pages** | BUG-004 |
| No sideways scrolling, 320–1920 px | 12/12 pages pass | | All 7 widths |
| Logo, h1 and the right menu at each width | pass | | Desktop menu from 1024 px, menu button below |
| Home, phone menu, product to bag, checkout, booking in 5 other browsers | 20/20 pass | | |

## Findings

1. **BUG-004, Medium: placeholder business details.**
   - Pages: `/contact` 8, `/privacy` 6, `/terms` 4, `/refund-policy` 3, `/shipping-policy` 2.
   - Shoppers see "to be confirmed" where an address, phone or policy detail should be. This is the biggest trust issue in the UI.
2. **BUG-003, Medium: banner carousel markup.**
   - Looks fine, but screen readers announce the banner list wrongly (see the accessibility details in `qa/BUG_REPORT.md`).
3. **BUG-009, Low: small breadcrumb links on phones.**
   - "Home ›" is about 18–20 px tall. That is easy to miss with a thumb, though it is spaced well enough that WCAG's spacing exception may apply.
4. **BUG-010, Low: heading order on /food.**
   - The page goes from an h1 straight to h3. There is no visual effect, but screen-reader navigation by heading skips a level.

## Visual review notes (by eye, from the screenshots)

- The layout, colours and type are consistent across Kitchen, Handlooms, Gifts and Events. Cards, buttons and price pills line up on both desktop and phone.
- On phones the hero buttons ("Plan an Event", "Shop Telanganam Kitchen") sit side by side and fit at 360 px.
- **Screenshot limitation, not a site bug:**
  - In the full-page phone captures (for example `qa/evidence/uiux-mobile-edge/home.png`), a few lazy-loaded images (Book an artist, gift hampers) appear blank.
  - The home capture also repeats its upper half, because the page grows while the image is being stitched.
  - The broken-image check, which scrolls and waits for images, passed on the same pages. Check by eye on a real phone before treating this as an issue.

## Not covered

- Real-device rendering. Phones were emulated with Playwright device profiles; native app testing is excluded.
- Colour contrast is covered by axe in the accessibility suite, which found no contrast violations.
