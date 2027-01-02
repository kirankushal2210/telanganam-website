// When the "Get 10% off" pop-up shows (src/lib/newsletter.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { offerDue, offerShownOn } from "@/lib/newsletter";
import { SITE_CONFIG } from "@/data/config";
import { isServerCoupon } from "@/lib/pricing";

test("it shows once, again after 30 days, and never after joining", () => {
  const now = Date.now();
  const day = 24 * 3_600_000;
  assert.deepEqual([null, String(now - day), String(now - 31 * day), "joined"].map((s) => offerDue(s, now)), [true, false, true, false]);
});

test("it stays off checkout, orders, accounts and Admin", () => {
  assert.ok(["/", "/shop", "/shop/mutton-masala", "/food", "/about"].every(offerShownOn));
  assert.ok(!["/checkout", "/cart", "/order", "/track", "/account/login", "/admin", "/invoice", "/privacy", "/shopping"].some(offerShownOn));
});

test("the code it gives works at checkout", () => assert.ok(isServerCoupon(SITE_CONFIG.welcomeOffer.code)));
