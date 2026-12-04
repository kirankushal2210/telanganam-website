# Prioritised fixes

Ordered by risk and then by effort. Bug details are in `qa/BUG_REPORT.md`.

| # | Bug | Severity | Effort | Who | When |
|---|---|---|---|---|---|
| 1 | BUG-001: guard `/admin/*` behind staff sign-in | High | Half a day (proxy matcher + Supabase role check) | Developer | Before the database goes live; ideally now |
| 2 | BUG-002: one shared `safeNext()` for both sign-in redirects | Medium | 30 min | Developer | Now |
| 3 | BUG-004: real business details on contact and policy pages | Medium | Owner supplies the facts; 1 hour to fill in | Owner, then developer | Before public launch |
| 4 | ~~BUG-008: phone LCP fix~~ | Medium | **Done**, deployed in e70c3bd | n/a | Done |
| 5 | BUG-003: banner carousel list markup | Medium | 15 min (drop `role="group"` on `<li>`, or switch to `<div>`s) | Developer | Now |
| 6 | BUG-006: `availability` in product structured data | Low | 10 min | Developer | Now |
| 7 | BUG-005: shorten or lengthen 8 titles and descriptions | Low | 30 min of wording | Owner or developer | Now |
| 8 | BUG-009: bigger tap area on breadcrumb links | Low | 10 min (`py-1.5 inline-block`) | Developer | Now |
| 9 | BUG-010: heading order on /food | Low | 10 min | Developer | Now |
| 10 | BUG-011: update the pakkatelangana.in link | Low | 2 min | Developer | Now |
| 11 | BUG-012: `npm audit fix` (dev-only) | Low | 5 min + `npm run check` | Developer | Now |
| 12 | BUG-007: nonce-based CSP, drop `'unsafe-inline'` | Low | Half a day (touches every page's scripts) | Developer | After launch |

**Quick wins:** items 2, 5, 6, 8, 9, 10 and 11 together take about 1.5 hours and clear 40 of the 62 failed checks (BUG-002 ×2, BUG-003 ×20, BUG-006 ×2, BUG-009 ×16).
**Unblock testing next:**
- Razorpay **test** keys in `.env.local`, for a full payment run.
- A Supabase staging project, for database and row-level security tests.
- A machine with about 2 GB of free memory, for `npm run qa:zap`.
