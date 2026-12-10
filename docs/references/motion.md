# Animation and micro-interactions

Motion should feel smooth, calm and premium: things settle, they don't bounce.
It explains what happened; it is never decoration that slows a purchase.
Status: approved by the owner on 10 December 2026 (references README,
owner decision 5).

## Tokens (to add to globals.css when building)
| Name | Value | Use |
|---|---|---|
| `--dur-fast` | 150ms | Colour changes, button hover, focus |
| `--dur-base` | 240ms | Drawers' backdrop, image swap on card hover, chip select |
| `--dur-slow` | 400ms | Drawers sliding, section reveals |
| `--dur-image` | 700ms | Slow image zoom on card hover, hero cross-fade (existing: 1s) |
| `--ease-out` | cubic-bezier(0.22, 1, 0.36, 1) | Things arriving |
| `--ease-in-out` | cubic-bezier(0.65, 0, 0.35, 1) | Things moving across |

## What may move
- **Buttons:** colour only on hover, darker and 1px down on press, as
  DESIGN.md says. No scaling, bounce or glow.
- **Product and category cards:** image zooms to 1.04 over `--dur-image`, or
  fades to a second photo; the card lifts with a hairline border change, not
  a shadow. Text never moves.
- **Section reveals:** content fades up 12px once as it scrolls into view
  (`--dur-slow`, `--ease-out`), at most once per section, never on text
  people are reading or on above-the-fold content.
- **Drawers and dialogs:** slide or fade in over `--dur-slow`, out faster.
- **Bag:** existing fly-to-bag, badge pop and rolling numbers (under 1 s).
- **Hero:** existing cross-fade; needs a pause control (accessibility.md).

## Rules
- Animate only `transform` and `opacity`. No layout shift (CLS stays under
  0.1); reserve space for anything that appears.
- Nothing longer than 700ms except the hero cross-fade; no animation blocks
  a click.
- `prefers-reduced-motion: reduce` turns off movement (zoom, slide, fly,
  reveal, roll); keep instant state changes and plain opacity fades of
  150ms or less.
- No parallax, autoplaying video or looping decoration.
- No new animation libraries: CSS transitions, the Web Animations API, or
  the patterns already in `src/lib/fly-to-bag.ts` and `RollingNumber`.
