# Production readiness

**Verdict (2026-12-04): ready as a catalogue and enquiry site. Not ready to take paid orders.**

| Area | Status | Why |
|---|---|---|
| Browsing, search, product pages | Ready | All functional tests pass in 6 browsers and at every width |
| Bag and checkout pricing | Ready | Coupons, delivery, currency and server re-pricing all correct |
| Booking and enquiry forms | Ready | Validation, honeypot and rate limit work (tested locally) |
| Performance | Ready | Desktop 93–100; phone LCP fix deployed (live real-throttled 2.3–2.7 s) |
| Security | **Not ready** | BUG-001 public admin screens (harmless today, not once the database is live); BUG-002 open redirect |
| Accessibility | Nearly | One serious axe rule on 5 pages (BUG-003, 15-minute fix) |
| SEO | Nearly | Lengths and structured-data availability (BUG-005, BUG-006) |
| Legal and contact content | **Not ready** | 23 "to be confirmed" placeholders (BUG-004) |
| Payments | **Blocked** | No Razorpay keys; no webhooks or refunds yet |
| Orders and accounts database | **Blocked** | Orders live in the shopper's browser; Supabase holds sign-in only |
| Analytics | Not set up | No GA ID |
| Monitoring | Partly | Vercel logs only; no error tracking (for example Sentry) or uptime check |

## Must be done before taking paid orders
1. Fix BUG-001 and BUG-002.
2. Fill in the business details (BUG-004).
3. Move orders, stock and enquiries to Supabase, with row-level security tested.
4. Razorpay live keys and a webhook that confirms payment on the server, tested end to end in test mode first.
5. Refund handling and order-status emails.
6. Error tracking and an uptime check.
