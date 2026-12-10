# Status: Tjori-inspired redesign (paused 10 December 2026)

Paused by the owner (usage limit). Nothing is committed; all work is in the
working folder on branch `qa-receipt-key`. Resume with `/chief-of-staff
resume the Tjori redesign from docs/briefs/2026-12-tjori-redesign-status.md`.

## Done
- Checkpoint 0: owner decisions 1–14 in docs/references/README.md.
- UX (docs/ux/) and design system (docs/design-system/): passed checkpoint A
  (docs/reviews/2026-12-10-checkpoint-A.md).
- Site audit of the live site: Fail, 26 issues, each with an owner agent
  (docs/reviews/2026-12-10-site-audit.md).
- UI designs, both batches, in docs/designs/ (preview: start "redesign-designs"
  in .claude/launch.json, open http://localhost:4173/docs/designs/index.html).
- Batch 1: design-systems review done
  (docs/design-system/review-designs-batch1-2026-12-10.md) and all its fixes
  applied by the ui-designer.
- Latest UX copy fixes for batch 2 done: EV-1, BK-14/BK-18–20, OC-10–13,
  TR-12, WL-8, CN-4, RV-7.

## Next steps, in order
1. **Design-systems review of batch 2** (events, book, order, wishlist,
   content + section 16 of assets/telanganam.css/js). It was stopped part way
   on 10 December; it had started small corrections in docs/design-system/,
   so re-run it from the start and have it check its own files first. Its
   brief also asks it to rule on: `--measure` 65ch vs `--measure-prose` 48ch
   (UI-B2-4), the deep band on /events/festivals, UI-B2-2 choice card and
   UI-B2-3 dish summary. Already decided: the confirmation burst must be
   ≤700ms (motion.md).
2. **ui-designer fixes batch 2:** that review's findings; the new copy rows
   above; radio buttons terracotta when selected (DESIGN.md: selected states,
   same as checkboxes, drift B15).
3. **qa-reviewer, checkpoint B:** all 10 design pages against the briefs,
   references, owner decisions and accessibility.md.
4. **Owner sign-off** (show docs/designs/index.html), asking together:
   - Events band on home: deep (shown) or light.
   - UI-1 phone buy bar from the first screen, or after scrolling (today).
   - P21 section banners on /food, /handlooms, /shop: none, one still
     picture below the products (default shown), or the moving banner.
   - Serif product names (P2); home banner starts paused under reduced
     motion (Q11); UI-B2-1 catering form starts empty.
   - Proposals P1–P21 as a set.
   - Launch facts: Q1 WhatsApp/phone/email, Q4 business details, Q15 7-day
     handloom returns, Q17 "direct from weavers", Q27 "Nothing was charged"
     on failed online payment, plus the rest of docs/ux/open-questions.md.
5. Build only if the owner asks (then design-systems + qa-reviewer + qa-lead
   review the build; builder issues from the site audit #1, #2, #4, #22, #26
   go into that brief).
