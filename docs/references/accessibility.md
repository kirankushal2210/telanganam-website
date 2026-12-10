# Accessibility checklist (WCAG 2.2 AA)

Every stage is designed and reviewed against this list. The qa-accessibility
tester automates part of it (`npm run qa:a11y`, axe-core).

## Seeing
- [ ] Text contrast 4.5:1; large text (24px, or 19px bold) 3:1; icons, field
      borders and focus rings 3:1. Check hover, pressed, disabled and focus
      states too, and text on photos.
- [ ] Colour is never the only signal (errors, selected chips, stock).
- [ ] Works at 320px wide and 200% zoom with no sideways scrolling and
      nothing cut off.
- [ ] Meaningful images have alt text that says what matters (the hero
      banners repeat their printed words); decorative images have alt="".

## Using
- [ ] Every control at least 44×44px; fields 48px with 16px text.
- [ ] Everything works by keyboard in a logical order; focus is always
      visible (2px `--focus-ring`, 2px offset) and never hidden behind the
      pinned header or bottom bars.
- [ ] Drawers and dialogs: focus in, trapped, Escape closes, focus returns.
- [ ] Anything that moves on its own for more than 5 seconds can be paused,
      and stops on hover and focus (2.2.2).
- [ ] No action needs a drag or a precise gesture only (2.5.7); swipe always
      has a button alternative.
- [ ] Hover-only content doesn't exist; content shown on hover or focus can be
      dismissed and stays while pointed at (1.4.13).
- [ ] `prefers-reduced-motion` respected (motion.md).

## Understanding
- [ ] One h1 per page, headings in order, landmarks (header, nav, main,
      footer).
- [ ] Every field has a visible label; errors in text, tied to the field
      (`aria-describedby`), with how to fix it; input kept on error.
- [ ] Link and button text makes sense on its own, or has a full aria-label
      ("Add to bag: Sakinalu, 250 g").
- [ ] Bag changes and form results announced in a polite live region.
- [ ] Telugu text carries lang="te".
- [ ] Nothing asks people to re-enter what they already gave (3.3.7).
