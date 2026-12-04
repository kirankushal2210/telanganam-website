# Security report

**Target:** https://telanganam-website.vercel.app (passive, read-only checks) plus a local production build for staff-key checks.
**Tests:** `qa/tests/security.spec.ts`, `npm audit`, curl header checks. **Date:** 2026-12-04.
**Not run:** OWASP ZAP baseline. It is BLOCKED because it needs about 2 GB of free memory and about 0.7 GB was free. Run `npm run qa:zap` against the local copy on a machine with more memory.

## Findings

| ID | Severity | Finding | Evidence |
|---|---|---|---|
| BUG-001 | High | Staff admin pages (`/admin` and the 7 pages under it) open for anyone, with no sign-in | `qa/evidence/security/admin--*.png` |
| BUG-002 | Medium | Open redirect after sign-in: the `next` address can send the visitor to another website | `qa/evidence/security/open-redirect-proof.txt` |
| BUG-007 | Low | Content-Security-Policy allows `'unsafe-inline'` scripts | live response header |
| BUG-012 | Low (dev only) | `npm audit`: cross-spawn 7.0.6, rated critical, reached through eslint | `npm audit` output |

### BUG-001: admin pages are public (High)
- **What happens:** a visitor opens `/admin`, `/admin/orders`, `/admin/products`, `/admin/stock`, `/admin/enquiries`, `/admin/reviews`, `/admin/coupons` or `/admin/reports` and sees the full staff screens. There is no sign-in step.
- **Why it is High, not Critical, today:** the screens are marked "demo mode". They read only the data saved in the visitor's own browser, so no other customer's orders are shown. Review moderation calls `/api/reviews/admin`, which still refuses requests without the staff key (tested on live and local). The pages are also `noindex`.
- **Why it must be fixed before the shared database goes live:** once orders come from Supabase, these same pages would show every customer's name, phone and address to anyone who visits the address.
- **Files:** `src/app/admin/layout.tsx` and `src/proxy.ts` (has no `/admin` matcher).
- **Fix:** in `src/proxy.ts`, send `/admin/*` to a staff sign-in unless the Supabase session belongs to a staff role. Also check the role inside each admin data API, not only in the page.

### BUG-002: open redirect after sign-in (Medium)
- **Test:** `security.spec.ts` › "the 'next' address after sign-in can only be a page on this site" replays the code's own checks against crafted values.

| `next` value | `/auth/confirm` route sends to | Sign-in page sends to |
|---|---|---|
| `/\evil.example` | https://evil.example/ | https://evil.example/ |
| `//evil.example` | blocked | https://evil.example/ |

- **Root cause:**
  - `src/app/auth/confirm/route.ts:16` checks `startsWith("/") && !startsWith("//")`, but browsers treat `\` as `/`, so `/\host` becomes `//host`.
  - `src/components/account/LoginClient.tsx:88` only checks `startsWith("/")`.
- **Impact:** a phishing email could use a real Telanganam sign-in link that ends on a fake site after the code is entered.
- **Fix:** add one shared helper, `safeNext(next)`. It returns `"/account"` unless `new URL(next, origin).origin === origin`. Use it in both places.

### BUG-007: CSP allows inline scripts (Low)
- **Where:** `next.config.ts:13`, which sets `script-src 'self' 'unsafe-inline' …`. This weakens the policy's protection against cross-site scripting.
- **Fix:** move to the nonce-based CSP that Next.js documents (set in `src/proxy.ts`), then remove `'unsafe-inline'`.

### BUG-012: dev-dependency advisory (Low)
- **What:** `npm audit` reports cross-spawn 7.0.0–7.0.6 (GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh). `npm audit --omit=dev` reports **0 vulnerabilities**, so nothing shipped to visitors is affected.
- **Fix:** `npm audit fix`, then rerun `npm run check`.

## Checks that passed

| Check | Result |
|---|---|
| HSTS (2 years, `includeSubDomains`, `preload`), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` | Present on home, a product page and checkout |
| `.env`, `.git/config`, `package.json`, `next.config.ts`, `.next` build files, source maps | Not served (404) |
| XSS through search (`/shop?q=<script>…`) and the booking `service` parameter | Escaped; no script ran |
| Staff APIs without a key, or with a wrong key | Refused (401/403); the correct key works on the local copy |
| A failed sign-in link | Stays on this site |
| CORS on the APIs | No `Access-Control-Allow-Origin: *` |
| http:// requests | Redirect to https:// |
| Admin pages | Marked `noindex` |
| Server pricing | `/api/quote` ignores prices sent by the browser and re-prices from the catalogue |
| Enquiry form (local) | Honeypot drops bots; the 9th request in 10 minutes gets 429 |

## Blocked

| Check | Reason |
|---|---|
| Supabase row-level security | No staging project or service key |
| OWASP ZAP baseline | Not enough free memory on this laptop; script is ready in `qa/security/zap-baseline.sh` |
| Payment webhook signature | Webhooks are not built |
