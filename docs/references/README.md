# Telanganam shared references

Every agent reads this page first. It says where each rule lives, so agent
instructions stay short and nothing is written twice. When two sources
disagree, the one higher in the table wins, and the clash goes to the owner
(see "Open decisions").

| Topic | Source of truth | Notes |
|---|---|---|
| Current brief | [docs/briefs/](../briefs/) (latest file) | Scope, what to keep, what "done" means for this round |
| Team, dependencies, checkpoints | [team-workflow.md](team-workflow.md) | Who does what, in what order, and when work is reviewed |
| Brand guidelines | [brand.md](brand.md) | Who we are, voice, imagery, truth rules |
| Design system | [DESIGN.md](../../DESIGN.md) + [docs/design-system/inventory.md](../design-system/) | Tokens in `src/app/globals.css`; components in `src/components/ui/`. The design-systems agent keeps the inventory current |
| Visual direction | [tjori-direction.md](tjori-direction.md) | Tjori as inspiration: what to borrow, what not to |
| Interaction patterns | [interaction-patterns.md](interaction-patterns.md) | Cards, carousels, drawers, forms, bag feedback, states |
| Animation | [motion.md](motion.md) | Durations, easing, what may move, reduced motion |
| Accessibility | [accessibility.md](accessibility.md) | The WCAG 2.2 AA checklist every stage is reviewed against |
| Next.js rules | [AGENTS.md](../../AGENTS.md) | Read `node_modules/next/dist/docs/` before using unfamiliar APIs |
| Past research and decisions | [docs/redesign/](../redesign/) | Button research (01), UX audit (02), what changed (03). Background, not rules |
| Site QA | [qa/TEST_PLAN.md](../../qa/TEST_PLAN.md), [qa/GROUND_RULES.md](../../qa/GROUND_RULES.md) | For qa-lead and the qa-* testers |

## Rules for every agent
- **Real facts only:** products, prices, sizes, delivery thresholds and
  policies come from `src/data/` (catalog, sections, config). No invented
  reviews, ratings, discounts, stock counts, offers or certifications.
- **Fixed:** the section order Events → Telanganam Kitchen → Handlooms →
  Gifts (`CATEGORY_GROUPS` in `src/data/sections.ts`); the header
  (`src/components/layout/SiteHeader.tsx`) unless a brief says otherwise;
  every existing route, API and flow (see the brief's "Preserve" list);
  `src/components/admin` is out of scope.
- **No new dependencies**, no external CDNs, no copying other brands' images,
  copy, logos or code.
- **Stay in your folder:** each agent writes only to its own output folder
  (see team-workflow.md). Never commit, push, merge or delete.
- **Questions** go in your report; the Chief of Staff answers or asks the
  owner. Don't guess business facts.
- **Plain English** for anything the owner reads.

## Owner decisions (10 December 2026, checkpoint 0)
These override DESIGN.md and the current code for the redesign:
1. **Reference:** Tjori for visual direction; DESIGN.md's commerce rules stay.
2. **Headings:** DM Sans everywhere, headings included (changed by the
   owner on 11 December 2026; Cormorant is no longer loaded). The only serif
   left is the lettering printed in the home banner pictures.
3. **Background:** warm off-white #FCFAF8 page, white #FFFFFF cards.
4. **Hero:** stays exactly as it is (full width, button on each picture),
   except: add a small, discreet pause / play button, and pause while
   hovered or focused.
5. **Motion:** as proposed in motion.md: richer motion on images, cards and
   reveals; buttons stay calm (colour-only hover, 1px press).

6. **Telugu:** stays off the screens, as set on 7 December 2026 (commit
   df0b559). Telugu search keeps working. (UX Q10)
7. **Craft stories:** yes, using only these facts from the site's data:
   Pochampally double ikat, Gadwal's GI-tagged interlocked border,
   stone-ground masalas, about 300 artists through Telangana Dhaba. (Q20)
8. **Shop by price:** not this round. (Q24)
9. **Small behaviour fixes approved (all four):** "Start a new enquiry" after
   sending instead of resending; a catering package no longer overwrites a
   typed guest count; an "Ask about this saree on WhatsApp" button on saree
   pages; a return request needs a reason. (Q12, Q13, Q16)
10. **Header strip exception:** the header stays frozen except two fixes in
   its top strip (site audit #11 and #23): the free-delivery note must not
   overlap the "Gifts" tab at any width (640–999px today), and the strip
   must sit inside a landmark. No other header change.
11. **/gifts has no banner:** it opens straight on its heading and gift
   boxes (UX Q25). Decision 4 freezes the HOME banner only; the banners on
   /food, /handlooms and /shop are in scope for the redesign (site audit #6).
12. **Footer family brands:** add "Telangana Dhaba", linking to
   /events/artists (Q26).
13. **Catering page:** the dish list shows once, and a chosen serving style
   stays when a package is picked (Q12c).
14. **Float shadow:** one small shadow token, only for controls sitting on
   photos (wishlist heart, rail arrows); cards stay flat (proposal P15).
Other UX open questions (contact details, dispatch time, business details,
etc.) stay open: designs show them as marked "to be confirmed" gaps.

## Audit findings (history)
Found in the audit of 10 December 2026, now settled by the decisions above.
1. **Reference brand:** DESIGN.md names Two Brothers Organic Farms as its
   reference; the new brief names Tjori. Proposed: Tjori for visual
   direction, keep the commerce rules DESIGN.md already has.
2. **Heading font:** DESIGN.md says Cormorant Garamond for editorial
   headings; the site doesn't load it. All headings are DM Sans, and Cinzel
   is loaded for an inscription style (`layout.tsx`, `globals.css:155`).
3. **Page background:** DESIGN.md says warm off-white #FCFAF8; the code uses
   white #FFFFFF (`--bg`) and grey #F4F4F4 (`--surface-subtle`).
4. **Hero autoplay:** DESIGN.md says no auto-playing carousel; the home
   banner cross-fades every 5 s with no pause control
   (`HeroBanners.tsx`). WCAG 2.2.2 needs a way to pause it.
5. **Motion:** DESIGN.md keeps buttons to colour-only hover with no scaling;
   the brief asks for smooth animations and micro-interactions. Proposed in
   motion.md: richer motion on images, cards and reveals; buttons stay calm.
