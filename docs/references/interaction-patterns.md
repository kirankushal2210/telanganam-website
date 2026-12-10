# Interaction patterns

How things behave. Buttons are fully specified in DESIGN.md → Buttons;
component states in DESIGN.md → Components and states. This page covers the
patterns that span screens. Timings are in motion.md.

## Pointer, touch and keyboard
- Hover effects only under `@media (hover: hover)`; every hover effect has a
  focus equivalent and nothing is reachable only by hover.
- Pressed feedback is immediate (DESIGN.md: darker fill, 1px down).
- Whole cards are one link; buttons inside a card (add to bag, wishlist) are
  separate targets of at least 44px and don't trigger the card link.

## Cards
- **Product card:** image (food 1:1, handloom 4:5), wishlist heart on the
  image, name, Telugu name if present, size choice (chips up to 3 sizes,
  else a select), price, one add-to-bag button that becomes a quantity
  stepper once added. Hover: second image fades in if one exists, else a
  slow image zoom (motion.md).
- **Category / collection card:** large image, section name, one true craft
  line, "Explore" quiet link; the whole card is the link.
- **Story card:** image, short title, one-line summary, "Read" link.

## Rails and carousels
- Product rails scroll sideways with native scroll and snap; arrow buttons
  on desktop; the next card peeks to show there is more.
- Any carousel that moves on its own has a visible pause control and stops
  on hover and focus (accessibility.md). Swipe and arrow keys work.

## Overlays
- Bag, filters and phone menus open as drawers; dialogs for confirmations.
- Focus moves in, is trapped, Escape closes, focus returns to the opener.
  The page behind doesn't scroll.

## Bag feedback
Adding to bag or wishlist: the button confirms in place, the photo flies to
the header icon and the badge pops (`src/lib/fly-to-bag.ts`), and a polite
status message announces it. Amounts roll to the new value (`RollingNumber`).
Remove acts at once with Undo for 5 seconds.

## Forms
48px fields with 16px text (`.ui-field`), labels above, hints below, errors
as text + icon under the field with `aria-invalid` (`FieldError`). What the
person typed is never lost on an error. Submit buttons show loading then
success (DESIGN.md → Buttons → States).

## Page states
Every screen defines empty, loading, error and success (and partial where
it applies). Loading reserves the final space (skeletons the shape of the
content); anything slower than 400 ms shows progress. Empty states say what
happened and offer one next step.
