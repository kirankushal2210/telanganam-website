# Telanganam website: test plan

**Target:** https://telanganam-website.vercel.app (live, read-only) and a local production build (`next start`, port 3199) for anything that writes.
**Stack under test:** Next.js 16.4 App Router, React 19, Tailwind 4. The shop and staff data live in the browser (localStorage). Supabase is used for sign-in only. Razorpay keys, a shared database and analytics are not set up yet.
**Machine:** Windows 11 laptop with 8 GB RAM. One browser worker, headless, one suite at a time.

## 1. Rules for testing

| Rule | How it is enforced |
|---|---|
| Live site is read-only | `guardProduction()` in `qa/tests/helpers.ts` blocks POSTs to enquiry, newsletter, review and Razorpay routes during live runs. Write tests call `localOnly()` and skip on live. |
| Load testing and intrusive scans only on a local copy | `qa/load/k6-smoke.js` refuses `vercel.app` addresses. The ZAP script targets the local copy. |
| Synthetic data only | Test names, emails (`qa+…@example.com`) and phone numbers are made up. The local server uses an in-memory review store and a throwaway staff key. |
| No MCP servers | Only Playwright, axe-core, Lighthouse, k6, curl and Node scripts are used. |
| Missing credentials | The test is marked **BLOCKED** with the reason and the run carries on. |
| No fabricated results | Counts come from Playwright JSON files; `npm run qa:report` builds the summary from them. |
| No app changes during testing | Only `qa/`, `.claude/agents/`, `.github/workflows/qa.yml`, `package.json` scripts and dev dependencies were added. |

## 2. Tools

| Tool | Version | Why this one | Status |
|---|---|---|---|
| Playwright Test | 1.65.2 | Browser tests across Edge (Chromium), Firefox and WebKit (Safari engine). Free and actively maintained. | Installed (dev dependency) |
| @axe-core/playwright | 4.14.1 | WCAG 2.2 AA rules inside the same browser run | Installed (dev dependency) |
| Lighthouse | 12 (via npx) | Core Web Vitals and category scores | Runs on demand, no install |
| k6 | 2.4.0 | Load smoke test, local copy only | Portable binary in `qa/.tools/` (SHA-256 checked against Grafana's release checksums) |
| OWASP ZAP baseline | Docker image | Passive security scan | Script ready; **BLOCKED** on this laptop (needs about 2 GB free RAM, about 0.7 GB was free) |
| Existing node:test suite and `tests/e2e.mjs` | n/a | Reused as the regression layer | Present |

Tools considered and not used: Puppeteer (repeats Playwright), Playwright Test Agents (they rely on an MCP server), Cypress (no WebKit, heavier), Vitest (the node:test unit suite already covers the same ground), mobile-agent-testers (built for native mobile apps).

## 3. Agents

Twelve agent definitions are in `.claude/agents/`. Each one states its scope, method, commands and report format.

| Agent | Suite | Command |
|---|---|---|
| qa-lead | coordination, summary, verdict | `npm run qa` / `npm run qa:report` |
| qa-functional | `qa/tests/functional.spec.ts` | `npm run qa:functional` |
| qa-ecommerce | `qa/tests/ecommerce.spec.ts` | `npm run qa:ecommerce` |
| qa-backend | `qa/tests/backend.spec.ts` | `npm run qa:backend` |
| qa-payment | `qa/tests/payment.spec.ts` | `npm run qa:payment` |
| qa-security | `qa/tests/security.spec.ts`, npm audit, ZAP | `npm run qa:security`, `npm run qa:zap` |
| qa-reliability | `qa/tests/reliability.spec.ts` | `npm run qa:reliability` |
| qa-seo | `qa/tests/seo.spec.ts`, link crawler | `npm run qa:seo`, `npm run qa:links` |
| qa-accessibility | `qa/tests/a11y.spec.ts` | `npm run qa:a11y` |
| qa-uiux | `qa/tests/uiux.spec.ts` | `npm run qa:uiux` |
| qa-responsive | `qa/tests/responsive.spec.ts` | `npm run qa:responsive` |
| qa-performance | Lighthouse and k6 | `npm run qa:perf`, `npm run qa:load` |

## 4. Scope by area

| Area | What is checked | Where |
|---|---|---|
| Functional | Every route in `src/app` opens without errors; all 22 product pages; header menus, footer, phone menu, logo; search (English and Telugu); booking links and form; order tracking; account sign-in redirect | live + local |
| E-commerce | Catalogue, filters, sort, pack sizes and prices, bag (add, change, remove, keep after reload), wishlist, Buy now, coupons (WELCOME10, minimum spend, unknown code), delivery charge by PIN, AED for the UAE, checkout validation, order placement | live (no orders) + local (orders) |
| Backend | `/api/quote` re-pricing and validation (bad JSON, oversize, odd quantities, unknown items), pincode lookup, `/api/me`, reviews, receipts, enquiries, newsletter, honeypot, rate limit | live (read-only) + local |
| Payment | Razorpay state, "payments off" response, forged signature refused. Full payment, webhooks, refunds: BLOCKED | live + local |
| Security | Headers, CSP, exposed files, source maps, admin access, staff API keys, XSS, open redirects, CORS, HTTPS redirect, npm audit | live |
| Accessibility | axe WCAG 2.0/2.1/2.2 A and AA on 16 pages (desktop and phone), skip link, focus ring, language tags, keyboard-only form | live |
| SEO | Sitemap, robots, titles, descriptions, canonicals, one h1, Open Graph, structured data, noindex pages, 404s, broken links | live |
| UI/UX | Screenshots, broken images, alt text, fonts, cut-off text, tap targets, Telugu font, placeholder text | live |
| Responsive | 12 pages at 320, 375, 414, 768, 1024, 1366 and 1920 px | live |
| Cross-browser | Firefox, Safari desktop, iPhone 13, iPad, Android Chrome: home, menu, product to bag, checkout, booking | live |
| Reliability | 404s, empty states, broken saved data, India Post down, price service down, offline, slow 3G, JavaScript off, long input, Back button | live + local |
| Performance | Lighthouse mobile and desktop on 8 pages; k6 10 users for 1 minute | live (Lighthouse), local (k6) |

## 5. Out of scope or blocked

- Supabase database and row-level security: no staging project or service key. **BLOCKED.**
- Full Razorpay test payment: no test keys. **BLOCKED.**
- Payment webhooks and refunds: not built. **BLOCKED.**
- OWASP ZAP: not enough free memory on this laptop. **BLOCKED**; the script is ready (`npm run qa:zap`).
- Real phones: emulated with Playwright device profiles (iPhone 13, iPad, Pixel 7). Native app testing is excluded by the brief.

## 6. Pass rules

- A page passes when it returns 200, shows one h1 and has no console errors, page errors or failed requests (Google Analytics excluded).
- Accessibility fails on any axe violation rated serious or critical.
- SEO: title 10–70 characters, description 50–170.
- Load: under 1% failed requests and 95th-percentile response under 1.5 s.

## 7. How to run

```bash
npm run qa:prod           # all live read-only suites (Edge desktop)
npm run qa:local          # all suites incl. writes, on a local build (run `npm run build` first)
npm run qa:a11y           # or any single area: qa:functional, qa:ecommerce, qa:seo …
npm run qa:responsive
npm run qa:crossbrowser
npm run qa:perf           # Lighthouse
npm run qa:links          # broken links
npm run qa:load           # k6, local only
npm run qa:regression     # existing unit + e2e suites
npm run qa:report         # rebuild qa/reports/summary.md
```

Set `QA_WORKERS=2` for two browsers at once; 1 is the default for this laptop.
