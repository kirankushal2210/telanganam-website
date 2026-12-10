# Review: checkpoint A (UX and design-system spec)

qa-reviewer · 10 December 2026 · branch `qa-receipt-key`

## Verdicts

| Deliverable | Verdict |
|---|---|
| **A. UX** (`docs/ux/`) | **Pass with fixes:** 2 must fix, 6 should fix, 2 optional |
| **B. Design system** (`docs/design-system/`) | **Pass with fixes:** 4 must fix, 4 should fix, 1 optional |
| **Overall** | **Pass with fixes.** Nothing blocks the work, and the direction is right. Close the 6 must-fix items before UI design (step 4) starts. A short re-check of only those items is enough. |

No blockers. No invented prices, thresholds or policies. Nothing in `src/` or
`tests/` was touched (`git diff -- src tests` is empty).

Here is why B is not a Fail. Two must-fix items (B-3 and B-4) are proposal
details that go against owner decisions 4 and 3. Both proposals set out to
follow those decisions, and each fix is a placement or token mapping that
doesn't change the direction.

## What was reviewed, against what

- **Reviewed:** `docs/ux/users.md`, `journeys.md`, `states.md`, `copy.md`,
  `open-questions.md`; `docs/design-system/inventory.md`, `spec-redesign.md`,
  `proposals.md`, `drift.md`.
- **Against:** the checkpoint A acceptance criteria (the Chief of Staff's brief);
  `docs/briefs/2026-12-tjori-redesign.md`; `docs/references/README.md`
  (rules and owner decisions 1–5), `brand.md`, `tjori-direction.md`,
  `interaction-patterns.md`, `motion.md`, `accessibility.md`,
  `team-workflow.md`; `DESIGN.md`; the code and data (`src/data/*.ts`,
  `src/app/**`, `src/components/**`, `src/lib/**`, `globals.css`).
- **How:**
  - I checked over 60 design-system citations against the actual line text,
    and 75 copy.md "current" strings against their cited lines.
  - All 197 copy rows were machine-checked for a file:line or "new".
  - I checked the facts against config.ts, catalog.ts, services.ts,
    sections.ts, banners.ts, lib/store/orders.ts and the policy pages.
  - I recomputed 33 contrast ratios with the WCAG formula.
  - I cropped the hero banner artwork to check where the pause button would sit.
- **Evidence:** `qa/evidence/review-A-2026-12-10/`
  - `contrast.py` and `contrast-recompute.txt`
  - `hero-corner-1774px-crop.png`

## Criteria checklist

### A. UX

| # | Criterion | Result |
|---|---|---|
| A1 | Every in-scope screen appears in states.md with its applicable states | ✓ with a gap. Every in-scope screen and shared piece is there: home, /events plus its 3 subpages, the 4 catalogue pages, product page, drawer, /cart, /checkout, /order, /track, /wishlist, /review, /book, /about, /faq, /contact, 4 policy pages, footer, the WhatsApp dialog, and 404/error. The banner counts per page match `banners.ts:58-63`. The gap: saving and removing wishlist items has no states (A-8). |
| A2 | Every journey step names its route; nothing on the Preserve list is dropped or changed | ✗ About 12 steps have no route (A-1). Preserve ✓: the check in journeys.md:192-215 is complete. The behaviour changes are flagged for the owner (Q12, Q13, Q16), and Telugu is raised as Q10. |
| A3 | Every copy row has file:line or "new" and follows DESIGN.md → Buttons → Wording | ✓ All 197 rows have one. 75 "current" strings match their cited line exactly (e.g. CO-10 `checkout/page.tsx:278`, TR-4 `TrackOrderClient.tsx:83`, WA-3 `WhatsAppPreviewModal.tsx:119`). Every proposed label starts with a verb, is in sentence case, and none uses "Submit", "Click here", "Shop now" or "Proceed". Confirmations name both outcomes (CT-4/5). |
| A4 | No invented facts; assumptions marked | ✗ (minor). These match the data: delivery ₹79/₹999 and ₹149/₹1,999, the PIN range 500001–500100, the coupon rule, shelf lives, guest ranges, 44-inch fabric, kuttu, GI-tagged, the 16 countries and the TLG- format. Assumptions are marked (A1–A10, ⚑). The exceptions are HM-27 (A-2), OC-3's fixed "24 hours" (A-6) and the offline claim (A-7). |
| A5 | Header copy not changed | ✓ No header strings appear. The changed craft lines (HM-2 to HM-5) are `CATEGORY_GROUPS[].line`, and `SiteHeader.tsx` doesn't read them (grep). |
| A6 | Files only under docs/ux/ | ✓ The UX files are under docs/ux/. No change in `src/` or `tests/`. |
| + | Hero pause/play states and labels (owner decision 4) | ✓ HB-1 to HB-4, plus states for playing, paused by the person, paused by hover or focus, reduced motion and 1 picture. |

### B. Design system

| # | Criterion | Result |
|---|---|---|
| B1 | Components and tokens exist at the cited path (25+ spot-checks, with line contents) | ✓ I checked over 60, e.g. `Button.tsx:12/23/37/57`, `ProductRail.tsx:28/30/241/252/266/310`, `CartDrawer.tsx:228/243/270`, `ShopCatalogView.tsx:293/430/466`, `HeroBanners.tsx:11-14/30/74/155`, `EventTiles.tsx:27/38/48`, `theme.ts:4`, `motion.ts:1-11`, `layout.tsx:2/16-49`, `globals.css:12-18/39/52-60/64/151-155/267/299/349-351/705/712/788/834`, `checkout/page.tsx:85/409/714/795-805/935`, `cart/page.tsx:88/103/205`, `package.json:38`. There are two small slips (B-9). |
| B2 | Every proposal shows what was checked first and is marked PROPOSED | ✓ P1–P15 each have a "Checked" line and "PROPOSED" in the heading. |
| B3 | Spec covers home sections, collection page, product card, category card, story block, product page, bag drawer, cart, checkout, forms, order/track, states, footer | ✓ §1–§14. |
| B4 | Drifts list both sides with file:line, pick no side, and show owner decisions as decided | ✓ Section A shows decisions 1–5 as decided, and recommendations are labelled. But spec §0 already applies one open drift (C9, B-5). |
| B5 | Files only under docs/design-system/ | ✓ |
| + | Spec can carry every UX state and copy string | ✗ The spec was written before states.md and copy.md (`spec-redesign.md:12-13`). Some screens and labels are missing (B-1, B-2, B-8). |
| + | Proposals follow the owner decisions and accessibility.md | ✗ (partly) B-3 (hero border and focus ring), B-4 (white form surfaces), B-7 (looping skeleton). P1, P2, P4, P9, P12 and P13 are good. |
| + | Contrast values (recompute at least 3) | ✓ I recomputed 33. All match to ±0.02, e.g. muted on #FCFAF8 6.17, border 0.55 on white 3.50 (doc says 3.49), #f0a38f on #241008 8.97, FieldError on #241008 2.77, footer muted #dccfc8 11.97, focus ring on white 15.97. |

## Issues

| # | Severity | What's wrong | Where | Rule / criterion | What fixed looks like | Owner |
|---|---|---|---|---|---|---|
| A-1 | must fix | Some journey steps don't name a route. | journeys.md J1-3a, J1-7a, J2-1, J2-3, J3-1 ("Home handloom band"), J4-1, J5-1 (home band without `/`), J5-4, J6-1, J7-1, J7-4, J8-1 | Criterion A2 | Every step's Screen cell gives the route it happens on, e.g. "`/shop/[slug]` (Add to bag)", "Home `/` Gifts band", "`/order` (Razorpay window)". Off-site steps say "off-site (WhatsApp)". | ux-designer |
| A-2 | must fix | HM-27 adds facts the data doesn't hold: "folk" artists and "its **first** three months". | copy.md:83 vs `services.ts:56-57` ("~300 artists", "on the Telangana Dhaba stage in 3 months") | brand.md truth rules; criterion A4 | Keep to the data: "About 300 artists performed on the Telangana Dhaba stage in 3 months." Keep the ⚑ / Q20 flag. | ux-designer |
| A-3 | should fix | The FAQ groups run Food · Handlooms · Delivery and payment · Events, and the order is left as "designer's call". | copy.md:298 (FQ-2), journeys.md:167 | DESIGN.md:15-22 (one order wherever the categories appear together); README "Fixed" | Events · Food · Handlooms · Delivery and payment, decided in copy. | ux-designer |
| A-4 | should fix | states.md quotes wording that differs from the copy.md row it points to, so designers get two versions. | states.md:177 vs CO-10; :180 vs CO-15; :203 vs OC-5; :220 vs TR-10 ("on WhatsApp"); :85 vs EV-2 | states.md:17-18 ("exact words are in copy.md") | states.md gives only the row ID, or quotes copy.md word for word. | ux-designer |
| A-5 | should fix | WA-2 sends people to the Contact page, which has no number or email while Q1 is open. It also promises the number "will be here soon". | copy.md:338; `contact/page.tsx:39,47,51`; `config.ts:7-13` | journeys problem 1 ("name another real route"); truth rules | Name a route that works today (e.g. "Track your order" for orders, "Send an enquiry" for events) and drop "soon". | ux-designer |
| A-6 | should fix | OC-3 writes "24 hours" as fixed text. The value is the config default `paymentWindowHours`. | copy.md:198 vs `config.ts:34`; FQ-11 already says "Hours from config" | brand.md truth rules (values from src/data) | Use `{paymentWindowHours}` hours in OC-3 and HM-22/FQ-11. | ux-designer |
| A-7 | should fix | "The shop pages are built in advance and work from the cache" (offline). There is no service worker in the repo. GL-3 is new behaviour, and nobody has checked whether it can be built. | states.md:32-44, copy.md:349 | Truth rules; brief "Not in scope: business logic" | Say what is true: pages already open or prefetched may work, and others show the browser error. Mark GL-3 as "builder to confirm it's feasible without a service worker". | ux-designer |
| A-8 | should fix | There are no states for saving or removing a wishlist item: the heart toggled on a card or product page, the announcement, and removing on `/wishlist`. Only the label (PD-6) exists. | states.md:225-233; journeys J6-1 | Criterion A1; accessibility.md (results announced) | Add rows for saved and removed: what changes, the status message (e.g. "Saved {name} to your wishlist"), and the `aria-pressed` state. | ux-designer |
| A-9 | optional | The summary says 34 Keep rows, but 41 rows begin with "Keep" ("Keep, then add", "Keep ⚑"…). | copy.md:33-36, 359 | Accuracy | Recount, or define "Keep". | ux-designer |
| A-10 | optional | TR-10 "We'll reply to arrange pickup" assumes the return is approved. Staff approve first. | copy.md:227 vs `refund-policy/page.tsx:44`, `orders.ts:469-472` | Truth rules | "Return requested for order {no}. We'll reply on WhatsApp about pickup." | ux-designer |
| B-1 | must fix | The spec has no component for states that UX requires. (1) The Clear bag in-page confirmation (CT-3 to CT-5): spec §8 says only "asks first", and no dialog or inline confirm is named. (2) The WhatsApp message dialog and its states (WA-1 to WA-4, including "Couldn't copy") don't appear in the spec. | spec-redesign.md §8, §10, §12; states.md:165, 298-304 | Checkpoint A: a state with no component in the spec is an issue | Name the pattern for each. E.g. Clear bag reuses the existing inline two-button confirm (`TrackOrderClient.tsx:155-167`: danger "Yes, clear bag" and secondary "Keep my bag"). Add a §WhatsApp dialog section (`WhatsAppPreviewModal`, scrim P11, focus trap, Copy `Button success`, error line). | design-systems |
| B-2 | must fix | The pause/play labels differ. The spec and P10 say "Pause slideshow" / "Play slideshow"; copy.md says "Pause the banner slideshow" / "Play the banner slideshow". | spec-redesign.md:54; proposals.md:281-282 vs copy.md:48-49 (HB-1, HB-2) | UX owns copy (team-workflow.md); owner decision 4 | Spec and P10 use HB-1 and HB-2 word for word, or cite the IDs. | design-systems |
| B-3 | must fix | P10 places the pause button "bottom right, 12px inset". Every banner has a printed ikat border about 35px wide at 1774px (about 27px at 1366, 7px at 375), so the button would cover the border. The 2px `--focus-ring` #25211e would also sit on the red border at about 2.68:1, below 3:1. | proposals.md:278-292; spec §1.1; evidence `hero-corner-1774px-crop.png` | Owner decision 4 (hero stays exactly as is); DESIGN.md:39 (whole picture and border visible); accessibility.md:7-8 (focus 3:1) | Inset the button clear of the printed border (border width as a % of banner width, plus 8px), so the button and ring sit on the cream ground (ring 12.96:1). Or give a ring that passes on both. Show positions at 375, 768 and 1366. | design-systems |
| B-4 | must fix | P3 keeps `.surface-card` as a tone step, which turns sand (#f3eee7), and spec §9 says "Panel tone becomes sand". The checkout, booking, track, review and order panels would then not be white. | proposals.md:121, 129; spec-redesign.md:246; `globals.css:266-269` | Owner decision 3 (white #FFFFFF cards); DESIGN.md:29 ("white lifts cards and form surfaces") | Form and summary panels are `--surface` white with a `--border` hairline on the #FCFAF8 canvas. Sand stays for placeholders and bands. Or put it to the owner as an explicit option. | design-systems |
| B-5 | should fix | Spec §0 sets 48px section spacing on phones. DESIGN.md:33 says 40px, and tjori-direction allows 40–48. The drift (C9) is still open, so the spec has picked a side. | spec-redesign.md:33; proposals.md P7; drift.md C9 | README: the higher source wins and clashes go to the owner; criterion B4 | Use 40px, which satisfies both sources, until the owner decides. | design-systems |
| B-6 | should fix | Selects: the spec allows "≥44px" for the card size select and the sort select. DESIGN.md:33 says text fields and selects are 48px. The code uses 44px (`ProductRail.tsx:156` `min-h-11`, `ShopCatalogView.tsx:318` `h-11`), and drift.md doesn't list it. | spec-redesign.md:115, 142; drift.md B10 | DESIGN.md:33; criterion B4 | Add a drift row with both sides. The spec follows 48px, or marks it open for the owner. | design-systems |
| B-7 | should fix | P8 Option B (a 1.4s looping opacity pulse) goes against motion.md: no looping decoration, and nothing over 700ms except the hero. | proposals.md:257 | Owner decision 5 (motion.md approved) | Drop Option B, or mark it "conflicts with motion.md". | design-systems |
| B-8 | should fix | The spec gives other labels that differ from copy.md: category card cue ("Shop kitchen" kept vs HM-7 "Shop the kitchen" vs P5 "Explore {name}"); newsletter `loadingLabel` "Adding…" vs FT-5 "Signing up…"; no-results button "Clear filters" only, vs SC-12 "Clear search". Also missing from the spec: an error summary that links to fields (CO-15, RV-4), a neutral notice for partial states (WL-2, PD-1, OC-5), and the FAQ disclosure if grouped. | spec-redesign.md:63, 119, 266, 292; proposals.md:192 | Checkpoint A fit; team-workflow.md (UX owns copy) | The spec cites copy IDs instead of restating strings. Name the patterns: error summary (extend the `role="alert"` box with links and focus), an info notice (`--surface-subtle` box with text), and a disclosure (`Button quiet` with `aria-expanded`). | design-systems |
| B-9 | optional | Small inventory slips: `font-display` is in 62 class uses across 32 files (the doc says 60 in 30), and the chip border is at `globals.css:599`, not 598. | inventory.md:78; proposals.md:68; drift.md C10 | Criterion B1 | Correct the numbers. | design-systems |
| O-1 | should fix | Telugu on screens. The brief's Preserve list says "Bilingual content (Telugu with lang="te")", but Telugu was removed from the screens on 7 Dec (commit `df0b559`). Product card and page designs depend on the answer. | UX Q10; drift B1; proposals P14 | Brief Preserve; DESIGN.md:29, 53 | The owner answers before UI design starts (step 4). | owner |
| O-2 | should fix (before launch) | The WhatsApp number, phone and email are blank, so every WhatsApp exit is a dead end. | `config.ts:7-13`; UX Q1 | Preserve: WhatsApp routes | The owner supplies the numbers (also Q3 dispatch time and Q4 business details). | owner |

**Counts:**
- **By severity:** blocker 0, must fix 6, should fix 12, optional 3.
- **By owner:**
  - ux-designer 10 (2 must fix, 6 should fix, 2 optional)
  - design-systems 9 (4 must fix, 4 should fix, 1 optional)
  - owner 2 (both should fix)

## Not checked, and why

- **No Playwright, axe, or checks at 375 / 768 / 1366.** This stage produced
  documents, not designs or code. The rendered site is covered by the separate
  site audit (`docs/reviews/2026-12-10-site-audit.md`).
- **`tsc`, `lint` and `test:unit` were not run.** No code changed (the diff on
  `src/` and `tests/` is empty).
- **Copy rows were spot-checked, not all checked.** 75 of 197 "current"
  strings were checked against code; all 197 were checked for a file:line.
- **Outside sources were not checked.** That covers the research figures in
  users.md (R1–R5, the Baymard numbers) and tjori.com itself.
- **Unknown authors.** Other untracked files outside docs/ux and
  docs/design-system (`.claude/`, `qa/GROUND_RULES.md`) can't be tied to
  either deliverable. I didn't count them against either.

## What was done well

- **Citations are very accurate.** Every one of the 60+ design-system line
  citations I opened held the content claimed. The copy.md "current" strings
  match their lines exactly.
- **Truth checking that finds real problems:**
  - The FAQ contradicts the data on guest counts, shelf lives and Gadwal.
  - The About page implies sakinalu and chekkalu contain jaggery and ghee.
  - The track page shows a 7-day window that isn't confirmed.
  - The checkout promises an emailed receipt that is never sent.
  - The "organic" jaggery claim is raised, not changed.
- **Test-backed strings are marked 🧪.** Every change keeps the strings the
  tests look for.
- **Behaviour changes are kept apart from copy and sent to the owner.**
  These are Q12, Q13 and Q16.
- **The design system catches what other docs missed:**
  - Cinzel is "kept where used" but is used nowhere (A2a).
  - Field and chip borders are 1.69:1, which fails 3:1; P12 is the fix.
  - Red error text on the dark footer is 2.77:1; P13 is the fix.
  - Leaving `--font-display` alone, plus a 28px floor for the serif, keeps
    prices and checkout in DM Sans.
- **The proposals are buildable.** They are CSS-first, follow the motion
  tokens, cover reduced motion and add no new dependency.

---

## Re-review (10 December 2026, after fixes)

### Verdicts

| Deliverable | Verdict |
|---|---|
| **A. UX** | **Pass with fixes.** All 10 original issues are fixed. New: 1 must fix (HM-25 adds a fact), 2 should fix, 1 optional. |
| **B. Design system** | **Pass with fixes.** 7 of the 9 original issues are fixed and 2 are partly fixed. New: 2 must fix (the pause button's bottom inset still lands on the printed border; the saree button scope is wider than decision 9), 4 should fix, 1 optional. |
| **Overall** | **Pass with fixes.** No blockers. The 3 must-fix items are small, single-point corrections. Fix them before the ui-designer draws the hero pause button, the product page's "Ask" button and the Gadwal craft-story card. Every other screen can go to UI design now. |

### Checked against

- My original issue list (above).
- The checkpoint A criteria again.
- Owner decisions 6–10 (`docs/references/README.md`).
- Site audit issues routed to these two agents: UX #3, #13, #24, #25; design-systems #5, #7, #8, #17 and the header strip (#11, #23, spec §0.1).

All files were re-read in full. `git diff -- src tests` is still empty.

### Evidence

All in `qa/evidence/review-A-2026-12-10/rereview/`:

- `border_profile.py` and `.txt`: the printed border width on all five banners.
- `pause_placement.py` and `.txt`: P10 inset maths and ring contrast on every banner at 375, 768 and 1366.
- `contrast2.py` and `.txt`: new contrast claims.
- `strip-fix-sim.mjs` and `.json`, `strip-sim-768.png`, `strip-sim-900.png`: spec §0.1 simulated on the live site (GET only), with axe.
- `axe-before-768.json`: the live site without the fix.

### Claims checked by computation

| Claim | Result |
|---|---|
| P12 field border rgba(56,37,28,.55): 3.49:1 on white, 3.45:1 on #FCFAF8 | ✓ I get **3.50:1** and **3.45:1** (3.34:1 on sand vs "3.36"; a rounding difference, all ≥3:1). |
| Printed border is 38–40px of 1774 | ✓ Measured 38–39px on the right and bottom of Original taste, Masalas and Folk heritage, and 35px on the bottom of Sweets. On Sweets (right) and Handlooms the printed artwork runs into the edge, so the ink test couldn't isolate the border; their p50 is 79px. The value is right as a design figure. |
| Pause button and focus ring ≥3:1 on every banner | ✓ **Ring passes.** Under the button and ring area, at the intended inset on all five banners at 375, 768 and 1366, every picture pixel gets ≥3.87:1 from one of the two ring colours. The two rings are 14.95:1 apart (WCAG technique C40). Glyph on fill 14.95:1 ✓. ✗ **Placement fails at the bottom edge** (new issue NB-1). `calc(2.25% + 8px)` used as `bottom` resolves against the banner's *height*, not its width. On a 2:1 banner that is half the intended inset. The bottom gap to the border would be +4.0px at 375, −0.2px at 768 and −6.7px at 1366, so the button sits on the printed border, and the 6px ring overlaps it at every width. |
| P16 `.band-deep` values | ✓ Text 13.80:1, muted 8.50:1, white on accent 5.01:1, accent shape vs band 3.26:1, hover 4.53:1, pressed 6.15:1, focus ring 13.80:1. |
| Header strip fix touches nothing else | ✓ I simulated it on the live home page at 375–1366: the row wraps, the note gets `min-w-0`, and the outer `div` becomes `<section aria-label>`. **Gifts overlap:** it overlapped at 640/700/768/820/900 before and at none after. **axe:** `region` on `.section-switch-note` before (768), and 0 violations after at every width. **Pinned header:** height unchanged (65px phone, 134px desktop). No sideways scroll and no clipped note. Side effect: the strip grows 60→82px from about 999px to below 1366px, where the note used to fit beside the tabs (optional NB-7). |

### Original issues: status

| # | Was | Status | Evidence |
|---|---|---|---|
| A-1 | Journey steps without routes | **Fixed** | Every step in J1–J9 names a route. `/order?…&pay=1` is real (`OrderConfirmedClient.tsx:23`); off-site steps are labelled. |
| A-2 | HM-27 adds facts | **Fixed** | Now word for word from `services.ts:56-57`. Correction to my original note: "folk" *is* in the data (`services.ts:375-377`); "first" was the only addition. |
| A-3 | FAQ group order | **Fixed** | FQ-2 and J8-2: Events · Food · Handlooms · Delivery and payment. |
| A-4 | states.md and copy.md wording differ | **Fixed** | states.md now cites IDs. The quoted strings match copy.md (spot-checked HB-1, HM-14, EV-3, TR-5, CD-2, BD-8, CT-6, FT-4, WA-4). |
| A-5 | WA-2 dead end and "soon" | **Fixed** | WA-2 no longer says "soon". WA-6 lists `/track`, `/book` (using the existing "Other enquiry" service, `services.ts:351`) and `/checkout`. |
| A-6 | 24 hours typed in | **Fixed** | `{paymentWindowHours}` in OC-3, FQ-11 and J9-2. |
| A-7 | Offline claim | **Fixed** | states.md:32-48: "no service worker"; GL-3 waits on builder feasibility. |
| A-8 | Wishlist save/remove states | **Fixed** | New states table "Shared: wishlist heart", plus WL-4, WL-5 and WL-6. |
| A-9 | Keep count | **Fixed** | Recounted: 206 rows, 36 exactly "Keep" / "Keep ⚑". Matches. |
| A-10 | TR-10 assumed approval | **Fixed** | "Our team will review it and reply on WhatsApp." |
| B-1 | No Clear bag confirm or WhatsApp dialog | **Fixed** | §8 inline confirm (reuses `TrackOrderClient.tsx:155-167`, focus and Escape specified); §10.1 dialog with a Tab trap. WA-6 is missing from §10.1 (NB-3). |
| B-2 | Pause labels | **Fixed** | Spec §1.1 and P10 use HB-1 and HB-2. |
| B-3 | Pause button on the border; ring 2.68:1 | **Partly fixed** | Right inset ✓ and two-tone ring ✓ (see above). Bottom inset ✗ (NB-1). |
| B-4 | Sand form panels | **Fixed** | P3: `.surface-card` is white with a `--border` hairline; sand only for placeholders, skeletons, notices and disabled fills. |
| B-5 | 48px phone spacing | **Fixed** | 40px (P7, drift C9); 48px stays an owner option. |
| B-6 | Selects 44px | **Fixed** | Drift B14 (both sides); spec §0, §2, §3 and §6: 48px. |
| B-7 | Looping skeleton | **Fixed** | P8: no pulse or shimmer. |
| B-8 | Copy restated; missing patterns | **Partly fixed** | Spec cites IDs; P17 adds the error summary, info notice and disclosure; the §16 state map is complete for the old states. Gaps remain against the updated UX: NB-3, NB-4, NB-5, NB-6. |
| B-9 | Inventory slips | **Fixed** | Chip border `:599` ✓. Count "60 uses in 30 files outside admin": I count 59 lines in 29 files, so ±1 (immaterial). |
| O-1 | Telugu | **Answered** | Decision 6. Applied in both deliverables (UX rules and Q10; drift A6; P14 "not needed"). |
| O-2 | WhatsApp number, phone, email | **Open (owner)** | Q1 unchanged; designs show `Fill` gaps (decision note). |

### Owner decisions 6–10

| Decision | UX | Design system |
|---|---|---|
| 6 Telugu off | ✓ | ✓ |
| 7 Craft stories, four facts only | ✗ HM-25 adds "cotton body" (NA-1). The other three cards keep to the data. | ✓ (spec §1.7 defers to copy) |
| 8 No shop by price | ✓ (Q24) | ✓ (drift A8) |
| 9 Four behaviour fixes | ✓. Q12c (dishes once, serving style) is correctly left open. WL-5 adds an unapproved Undo (NA-3). | ✗ §6 puts the saree button on all handlooms (NB-2) |
| 10 Header strip only #11/#23 | ✓ (no header copy) | ✓ verified by simulation |

### Site-audit issues routed to these agents

| Audit # | Owner | Status |
|---|---|---|
| #3 checkout failed submit | UX | **Addressed:** states.md:187 (summary above the button, focus, links, scroll margin) plus CO-15 and CO-22. The spec's P17 conflicts on `role="alert"` (NB-5). |
| #13 search with no match | UX | **Addressed** (SC-10 to SC-12). The spec doesn't carry the featured products yet (NB-6). |
| #24 section banners | UX | **Turned into owner question Q25.** The framing overstates decision 4 (NA-2). |
| #25 footer privacy twice, Telangana Dhaba | UX | **Addressed:** FT-8; FT-9 waits on owner Q26. |
| #5 field border | DS | **Addressed:** P12 (verified) + B14. |
| #7 canvas and bands | DS | **Addressed:** P3 + P16 (verified). |
| #8 Cormorant | DS | **Addressed:** P2 (unchanged since the first review, still sound). |
| #17 card details | DS | **Addressed:** spec §3 fixes 1–3 (one link, 2-line clamp, chips ≥44px or one-up below 360px) and 44px breadcrumbs. |
| #11 / #23 header strip | DS | **Addressed:** spec §0.1, verified (see above). |

### New issues

| # | Severity | What's wrong | Where | Rule / criterion | What fixed looks like | Owner |
|---|---|---|---|---|---|---|
| NA-1 | must fix | HM-25 says "The **cotton** body and silk border…". The data says "Cotton or silk-cotton body", and the two variants sold are silk-cotton (sico) and pure silk. "Cotton body" is untrue for both, and it is more than decision 7's fact ("Gadwal's GI-tagged interlocked border"). | copy.md:83 vs `catalog.ts:764, 773, 780, 787` | Owner decision 7; truth rules | "The body and the silk border are interlocked on the loom by the kuttu technique." (`catalog.ts:764`) | ux-designer |
| NA-2 | should fix | states.md:125, SC-14/SC-15 and Q25 say section banners stay "as the owner set it (decision 4)". Decision 4 and the brief cover the **home** hero only. Site audit #6 (ui-designer, must fix) asks for section pages to lead with their own title and a short or lower banner. As written, the UX files block that fix. | states.md:125; copy.md:104-105; open-questions.md Q25 | README decision 4; brief "Not in scope" (home hero) | Drop the decision 4 attribution for section banners. Q25 asks the owner about content (a /gifts picture, /food order); layout is left to the ui-designer under audit #6. | ux-designer |
| NA-3 | should fix | WL-5 adds an Undo (5 s) and focus moves when removing on `/wishlist`. That is a new control in a Preserve flow, not among the four fixes in decision 9. The Preserve table still says the wishlist is unchanged except a partial-state message. | copy.md:243; states.md:255; journeys.md:203 | Brief Preserve; decision 9 scope; README "don't guess business facts" | Mark the Undo as proposed with an owner question (as with Q13 earlier), or drop it (keep the status message and focus move). Update the Preserve table. | ux-designer |
| NA-4 | optional | J3-3 still calls the saree button "(proposed…)". SC-11 says "reuse `SiteHeader.tsx:105-135`", but that block lives in the frozen header file. | journeys.md:92; copy.md:101 | Consistency; decision 10 | "Approved (decision 9)". "Same content as the header panel", not "reuse that block". | ux-designer |
| NB-1 | must fix | P10's bottom inset `calc(2.25% + 8px)` resolves against the banner height (CSS `bottom` %), so on the 2:1 banner the button overlaps the printed bottom border at 768 and 1366, and the ring overlaps it at every width. P10's table assumes the bottom equals the right. | proposals.md:341-351; spec-redesign.md:69; `rereview/pause_placement.txt` | Owner decision 4 (border stays visible); DESIGN.md:39 | Bottom inset `calc(4.5% + 8px)` (height-relative: same distance as 2.25% of width), or a width-based unit (`2.25cqw` with `container-type` on the banner). Table rows corrected. | design-systems |
| NB-2 | must fix | Spec §6 puts "Ask about this saree" on **handlooms only** with "saree / piece wording". Decision 9 approved saree pages only, and PD-9 limits it to sarees (no dupattas or fabric). | spec-redesign.md:202 | Owner decision 9; copy.md PD-9 | "Saree pages only (subType saree); label PD-9." Remove "piece". | design-systems |
| NB-3 | should fix | §10.1 (WhatsApp dialog) has no part for WA-6, the three links to working routes that UX added while the number is blank, and §16 omits it. | spec-redesign.md:276-288, 427 | Checkpoint A fit (state with no component) | A row: WA-6 as `ButtonLink quiet` links under WA-2, checkout link only when the bag has items, hidden once the number is set. | design-systems |
| NB-4 | should fix | §16 Wishlist still says "UX to add words". UX added WL-4, WL-5 and WL-6: one name plus `aria-pressed` on cards, no `aria-pressed` on the product-page text button, and an Undo and focus move on `/wishlist`. None are in the spec (§3, §6, §14). | spec-redesign.md:417; §6 "Save" | Checkpoint A fit | Map WL-4 and WL-5 to the polite status region; the WL-6 naming rule in §3 and §6; `/wishlist` remove → `useUndoableRemove` + focus rule (only if NA-3 is approved). | design-systems |
| NB-5 | should fix | P17's error summary is "the existing alert box" (`role="alert"`) and focus goes to the box. CO-15 and states.md:187 say focus moves to the summary *heading* and there should be **no** `role="alert"` (it would be read twice). The link text also differs: CO-22 is "{field label}: {error}", P17 is "the field's error". | proposals.md:488-492; spec §9 :255 | Checkpoint A fit; accessibility.md (announced once) | P17: no `role="alert"` on the summary; focus to the heading (`tabIndex={-1}`); link text per CO-22. | design-systems |
| NB-6 | should fix | The no-results spec (§2 Empty, §12, §16) has section links and Clear search, but not SC-11's three featured products ("Try: …"). It also doesn't say where the shared block lives: the source is inside `SiteHeader.tsx` (`:103-135`), which is frozen apart from §0.1. | spec-redesign.md:133, 312, 386 | Audit #13; decision 10 | Add "Try: 3 featured products (quiet links)" before the section links. Name a component outside the header (e.g. a new `NoMatchSuggestions` PROPOSED, or the same data rendered in `ShopCatalogView`), with SiteHeader.tsx left untouched. | design-systems |
| NB-7 | optional | With the §0.1 wrap, the strip grows 60→82px from about 999px up to below 1366px, where the note fitted beside the tabs before (no overlap at 999/1024 today). | `rereview/strip-fix-sim.json` | Decision 10 (minimal change) | Accept, or apply the wrap only below `lg` (`sm:max-lg:flex-wrap`). | design-systems |

**Counts (new issues):**
- **By severity:** must fix 3, should fix 6, optional 2.
- **By owner:** ux-designer 4 (1 must fix, 2 should fix, 1 optional); design-systems 7 (2 must fix, 4 should fix, 1 optional).
- **Carried for the owner:** O-2 (Q1), plus the new owner questions Q12c, Q25 and Q26, which are correctly parked.

### Not checked

- **Strip fix in the real code.** I simulated it with inline styles on the live site, not built. Tailwind must generate `sm:flex-wrap`, `gap-x-6` and `gap-y-1`; they aren't in the code today.
- **Pause button on rendered pages.** Placement was checked by computation on the source images, not on rendered pages.
- **Contrast with real fonts.** No designs exist yet.
- **`tsc`, `lint` and `test:unit`.** Not run; no code changed.

### Done well in this round

- **Both agents fixed their issues and cited them back** (A-1 to A-10, B-1 to B-9).
- **UX handled the owner decisions precisely.** It kept the unapproved part of Q12 open instead of assuming it.
- **Design-systems measured before proposing.** It took the border width from the source images, used a two-tone ring that passes on every banner, and gave a header strip fix that verifiably clears axe `region` and the Gifts overlap without touching the pinned header.

---

## Final check (10 December 2026)

### Verdicts

| Deliverable | Verdict |
|---|---|
| **A. UX** | **Pass.** All 4 re-review items are fixed, and owner decisions 6–14 are applied. |
| **B. Design system** | **Pass.** All 7 re-review items are fixed, and the pause-button numbers check out. One should-fix and one optional item remain. Both are doc tidying and don't block design. |
| **Overall** | **Pass. The ui-designer can start (step 4).** |

### Checked against

- The re-review issue list (NA-1 to NA-4, NB-1 to NB-7).
- Owner decisions 11–14 (`docs/references/README.md`) and the Chief of Staff's ruling on WL-5.
- All files were re-read. `git diff -- src tests` is still empty.

**Evidence** is in `qa/evidence/review-A-2026-12-10/final/`: `pause_final.py` and `pause_final.txt`.

### Re-review items

| # | Status | Evidence |
|---|---|---|
| NA-1 HM-25 "cotton body" | **Fixed** | copy.md:83 now quotes `catalog.ts:764` ("the body and the contrast silk border are interlocked on the loom by the kuttu technique") and names no body fabric. |
| NA-2 Section banners | **Fixed** | states.md:54-58 and :129, SC-14, SC-15, Q25 → decision 11: only the home banner is frozen. /food, /handlooms and /shop are in scope (audit #6), and /gifts has no banner. |
| NA-3 WL-5 Undo | **Fixed (ruled)** | WL-5, states.md:255 and the Preserve table cite `interaction-patterns.md:39` ("Remove acts at once with Undo for 5 seconds", under Bag feedback, which also covers the wishlist) and DESIGN.md:56. I accept the Chief of Staff's ruling. |
| NA-4 Stale "proposed"; header reuse | **Fixed** | J3-3 says "approved, owner decision 9". SC-11 says "build it in the shop view; the header file stays frozen". |
| NB-1 Pause bottom inset | **Fixed, verified** | `right = bottom = calc(2.25cqw + 12px)` with `container-type: inline-size` on the banner box. The fallback is `right 2.25%`, `bottom 4.5%`, each `+ 12px`. Full numbers are in the table below. |
| NB-2 Saree scope | **Fixed** | Spec §6: saree pages only, `catalog.ts:678, 717, 756` (`ikat-silk-saree`, `ikat-cotton-saree`, `gadwal-saree`, confirmed). Dupattas (`:798`) and fabric (`:837`) are excluded. PD-9 wording only. |
| NB-3 WA-6 in dialog | **Fixed** | Spec §10.1:288, quiet links: checkout only when the bag has items, hidden once the number is set. Also mapped in §16:438. |
| NB-4 Wishlist rows | **Fixed** | Spec §3:152 (WL-6 name with `aria-pressed`; WL-4 and WL-5 in the shared region), §6:206 (no `aria-pressed` on the text button), §12:332, §14:362, §16:427-428, and P19 (`useUndoableUnsave`, needed because `useUndoableRemove` is bag-only: a correct catch). |
| NB-5 Error summary | **Fixed** | P17 and spec §9:260: **no `role="alert"`**; focus moves to the summary's heading (`tabIndex={-1}`); links per CO-22; `scroll-margin-top: var(--header-h)`. Server errors keep the existing alert. |
| NB-6 No-results suggestions | **Fixed** | P18 `NoMatchSuggestions` (new file in `components/shop/`, same data as the header's `NoMatch`). `SiteHeader.tsx` is untouched. Spec §2:138, §16:396. |
| NB-7 Strip grows on wide screens | **Fixed** | Spec §0.1: `sm:max-lg:flex-wrap`, so from 1024px the row is as today. My re-review simulation showed no overlap at 1024 or 1366 without the wrap, so nothing is lost. |

**Pause button check** (button 44px; two-tone ring 6px; border 39/1774 of the width; all five banners sampled):

| Width | Border | Inset | Button gap to border | Ring gap to border | Fallback bottom (4.5% of height + 12) | Worst pixel, better ring colour |
|---|---|---|---|---|---|---|
| 320 | 7.0 | 19.2 | 12.2 | 6.2 | 19.2 | 3.87:1 |
| 375 | 8.2 | 20.4 | 12.2 | 6.2 | 20.4 | 3.87:1 |
| 768 | 16.9 | 29.3 | 12.4 | 6.4 | 29.3 | 3.87:1 |
| 1366 | 30.0 | 42.7 | 12.7 | 6.7 | 42.7 | 3.87:1 |
| 1920 | 42.2 | 55.2 | 13.0 | 7.0 | 55.2 | 3.89:1 |

These match P10's table to 0.1px; 1920 is 3.89:1 against P10's 3.87:1. The bottom gap equals the right gap at every width.

### Owner decisions 11–14: consistent across both folders

| Decision | docs/ux | docs/design-system |
|---|---|---|
| 11 /gifts no banner; only the home banner frozen | ✓ states.md:54-58, :67, :129; SC-14, SC-15; Q25 answered; Q11 reworded | ✓ drift A11; spec §2:117-124; P10 "Scope" |
| 12 Telangana Dhaba → /events/artists | ✓ FT-9, states.md:326, Q26 answered | ✓ drift A12; spec §13:347 |
| 13 Dishes once; serving style kept | ✓ EV-2, states.md:93 and :97, journeys problem 6 and Preserve table | ✓ drift A13; spec §10:273 |
| 14 One float shadow, controls on photos only | n/a | ✓ P15 approved (heart and rail arrows; not the hero button; cards flat); spec §0:38, §3:152. ✗ Two stale lines (F-1). |

### Remaining items

| # | Severity | What's wrong | Where | Rule | What fixed looks like | Owner |
|---|---|---|---|---|---|---|
| F-1 | should fix | The dialog shadow is still open in two places. §10.1 says "Shadow `--shadow-sheet` pending B5" (B5 has moved to A14), and §15 and drift A14 keep "overlay shadows" as an owner question. DESIGN.md:33 already settles it: no decorative drop shadows, and overlays use a scrim. Spec §0:38 and P15 already say so. | spec-redesign.md:285, :373; drift.md A14 | DESIGN.md:33; owner decision 14 | §10.1: "No shadow; separated by `--scrim`". Drop the open item from §15 and from drift A14 (consent card: hairline only). | design-systems |
| F-2 | optional | The catering dish list differs slightly between the two folders. UX: the panel stays, and the form shows a summary. Spec: one chip set, "panel or form, designer's call". Both satisfy decision 13. | states.md:97; spec-redesign.md:273 | Consistency | Pick one wording. | design-systems |

- **Counts:** blocker 0, must fix 0, should fix 1, optional 1. Both are for design-systems.
- **Still with the owner:** Q1 (WhatsApp number, phone and email) and the other business-detail gaps. Designs show these as `Fill` gaps.

### Not checked

- **Pause button and strip fix on rendered pages.** They were checked by computation and simulation only; the ui-designer re-checks them at 375, 768 and 1366.
- **Code checks.** No code changed, so `tsc`, `lint` and `test:unit` were not run.
