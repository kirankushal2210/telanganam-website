// Emails to the shop (src/lib/alerts.ts). Resend is always faked here.
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { enquiryAlert, orderAlert, requestAlert, sendAlert } from "@/lib/alerts";
import type { ReceiptPayload } from "@/lib/receipt";

const realFetch = globalThis.fetch;
const realError = console.error;
let calls: { url: string; init: RequestInit }[] = [];
let logged = "";
const answer = (...statuses: number[]) => {
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url: String(url), init });
    return new Response("{}", { status: statuses[Math.min(calls.length, statuses.length) - 1] });
  }) as typeof fetch;
};

beforeEach(() => {
  calls = [];
  logged = "";
  console.error = (...a: unknown[]) => { logged += a.join(" "); };
  process.env.RESEND_API_KEY = "re_test";
  process.env.SHOP_ALERT_EMAIL = "shop@example.com, second@example.com";
  delete process.env.SHOP_ALERT_FROM;
  answer(200);
});
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
  delete process.env.RESEND_API_KEY;
  delete process.env.SHOP_ALERT_EMAIL;
});

const ORDER: ReceiptPayload = {
  v: 1, number: "TLG-261228-001ABC", createdAt: "2026-12-28T06:00:00.000Z", issuedAt: "2026-12-28T06:00:00.000Z",
  customer: { name: "Asha", phone: "9876543210", email: "asha@example.com", address: "House 1, Road 2", city: "Hyderabad", state: "Telangana", pincode: "500038", zone: "hyderabad" },
  giftNote: "Private note", items: [{ variantId: "mutton-masala-100g", qty: 2, unitPrice: 145 }],
  couponCode: null, discount: 0, shipping: 79, total: 369, check: "verified", serverTotal: 369,
};

test("an order email has what staff need, and leaves out the address, email and gift note", () => {
  const a = orderAlert(ORDER, true);
  for (const s of ["TLG-261228-001ABC", "₹369", "Mutton Masala", "× 2", "Asha", "9876543210", "500038"]) assert.ok(a.text.includes(s), s);
  for (const s of ["House 1", "asha@example.com", "Private note", "could not save"]) assert.ok(!a.text.includes(s), s);
});

test("an order the inbox did not keep, or with other prices, says so", () => {
  assert.match(orderAlert(ORDER, false).text, /could not save/);
  assert.match(orderAlert({ ...ORDER, check: "not-checked" }, true).text, /Check the prices/);
});

test("a request that is not verified is marked, and its key hides the mobile", () => {
  const r = { type: "cancel" as const, number: ORDER.number, receivedAt: "", reason: "", customer: { name: "", phone: "9876543210" }, total: null, items: [] };
  const a = requestAlert({ ...r, verified: false }, "TLG-261228-001ABC:cancel:unverified:9876543210");
  assert.match(a.subject, /not verified/);
  assert.match(a.text, /NOT VERIFIED/);
  assert.ok(!a.key.includes("9876543210"));
  assert.doesNotMatch(requestAlert({ ...r, verified: true }, "x").text, /NOT VERIFIED/);
});

test("an enquiry email lists only what was filled in", () => {
  const a = enquiryAlert("ENQ-261228-K7Q2", { service: "Catering", date: "2027-01-10", time: "19:30", guests: "50", vegGuests: "20", nonVegGuests: "", foodService: "", area: "", servingStyle: "", dishes: [], name: "Ravi", phone: "9876543210", notes: "", marketingOptIn: false }, true);
  assert.match(a.text, /Guests: 50/);
  assert.match(a.text, /Time: 7:30 pm/);
  assert.match(a.text, /Veg: 20/);
  assert.doesNotMatch(a.text, /Area:|Dishes:|Notes:|Non-veg:|Food:/);
});

test("it goes to every shop address with a key that stops repeats", async () => {
  assert.equal(await sendAlert(orderAlert(ORDER, true)), true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.resend.com/emails");
  const headers = calls[0].init.headers as Record<string, string>;
  assert.equal(headers["Idempotency-Key"], "order/TLG-261228-001ABC");
  assert.deepEqual(JSON.parse(String(calls[0].init.body)).to, ["shop@example.com", "second@example.com"]);
});

test("nothing is sent until the key and an address are set", async () => {
  delete process.env.SHOP_ALERT_EMAIL;
  assert.equal(await sendAlert(orderAlert(ORDER, true)), false);
  process.env.SHOP_ALERT_EMAIL = "shop@example.com";
  delete process.env.RESEND_API_KEY;
  assert.equal(await sendAlert(orderAlert(ORDER, true)), false);
  assert.equal(calls.length, 0);
});

test("a busy service is tried again; a refused key is not, and no customer details are logged", async () => {
  answer(500, 200);
  assert.equal(await sendAlert(orderAlert(ORDER, true), 1), true);
  assert.equal(calls.length, 2);
  calls = [];
  answer(403);
  assert.equal(await sendAlert(orderAlert(ORDER, true), 1), false);
  assert.equal(calls.length, 1);
  assert.match(logged, /403/);
  assert.doesNotMatch(logged, /9876543210|Asha|re_test/);
});
