// Order tracking links (src/lib/receipt-server.ts) and the bag clean-up
// (src/lib/cart-clean.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkReceiptRequest, seal, unseal } from "@/lib/receipt-server";
import { cleanBag, orderableQty } from "@/lib/cart-clean";

const SECRET = "test-secret-0123456789-abcdefghijklmnop";
const NOW = new Date("2026-12-01T10:00:00Z");

// 4 × Mutton Masala 100 g at ₹145, WELCOME10, Hyderabad PIN: 580 − 58 + 79
const order = {
  number: "TLG-261201-001ABC",
  createdAt: "2026-12-01T09:59:00Z",
  customer: { name: "Asha", phone: "9876543210", email: "", address: "House 1, Road 2", city: "Hyderabad", state: "Telangana", pincode: "500038", zone: "hyderabad" },
  giftNote: "",
  items: [{ variantId: "mutton-masala-100g", qty: 4, unitPrice: 145 }],
  couponCode: "WELCOME10",
  discount: 58,
  shipping: 79,
  total: 601,
};

test("an order priced from the catalogue is marked verified", () => {
  const r = checkReceiptRequest(order, NOW);
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.payload.check, "verified");
  assert.equal(r.payload.serverTotal, 601);
});

test("a changed price is sealed but not marked verified", () => {
  const r = checkReceiptRequest({ ...order, items: [{ variantId: "mutton-masala-100g", qty: 4, unitPrice: 1 }], total: 100 }, NOW);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.payload.check, "not-checked");
});

test("bad orders are refused", () => {
  assert.equal(checkReceiptRequest({ ...order, number: "HACK-1" }, NOW).ok, false);
  assert.equal(checkReceiptRequest({ ...order, items: [{ variantId: "nope", qty: 1, unitPrice: 1 }] }, NOW).ok, false);
  assert.equal(checkReceiptRequest({ ...order, items: [{ variantId: "mutton-masala-100g", qty: 999, unitPrice: 145 }] }, NOW).ok, false);
  assert.equal(checkReceiptRequest({ ...order, customer: { ...order.customer, phone: "123" } }, NOW).ok, false);
  assert.equal(checkReceiptRequest({ ...order, createdAt: "2026-01-01T00:00:00Z" }, NOW).ok, false);
  assert.equal(checkReceiptRequest(null, NOW).ok, false);
});

test("an order from outside India is checked with its postcode and country-code phone", () => {
  const abroad = {
    ...order,
    customer: { name: "Fatima", phone: "+971 50 123 4567", email: "", address: "Villa 12, Al Barsha", city: "Dubai", state: "", pincode: "00000", zone: "international", country: "AE" },
    items: [{ variantId: "mutton-masala-100g", qty: 4, unitPrice: 145 }],
    couponCode: "WELCOME10",
    discount: 58,
    shipping: 0,
    total: 522,
  };
  const r = checkReceiptRequest(abroad, NOW);
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.payload.check, "verified");
  assert.equal(r.payload.customer.zone, "international");
  assert.equal(r.payload.customer.country, "AE");
  assert.equal(r.payload.customer.phone, "+971501234567");
  // An Indian 10-digit number is not enough abroad, and an unserved country is refused
  assert.equal(checkReceiptRequest({ ...abroad, customer: { ...abroad.customer, phone: "9876543210" } }, NOW).ok, false);
  assert.equal(checkReceiptRequest({ ...abroad, customer: { ...abroad.customer, country: "ZZ" } }, NOW).ok, false);
});

test("a sealed link opens with the same key and nothing else", () => {
  const r = checkReceiptRequest(order, NOW);
  assert.ok(r.ok);
  if (!r.ok) return;
  const token = seal(r.payload, SECRET);
  assert.match(token, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(unseal(token, SECRET), r.payload);
  assert.equal(unseal(token, SECRET + "x"), null);
  // Change one character in the middle: it no longer opens
  const i = Math.floor(token.length / 2);
  const changed = token.slice(0, i) + (token[i] === "A" ? "B" : "A") + token.slice(i + 1);
  assert.equal(unseal(changed, SECRET), null);
  assert.equal(unseal("not-a-token", SECRET), null);
});

test("the sealed link does not show the customer's details in plain text", () => {
  const r = checkReceiptRequest(order, NOW);
  assert.ok(r.ok);
  if (!r.ok) return;
  const decoded = Buffer.from(seal(r.payload, SECRET), "base64url").toString("latin1");
  assert.ok(!decoded.includes("9876543210"));
  assert.ok(!decoded.includes("Asha"));
});

test("bag clean-up drops broken lines, merges repeats and caps quantities", () => {
  const bag = cleanBag(
    [
      { variantId: "a", qty: 2, price: 10, name: "A" },
      { variantId: "a", qty: 3 },
      { variantId: "b", qty: "4.7" },
      { variantId: "c", qty: -1 },
      { variantId: "", qty: 1 },
      { qty: 1 },
      null,
      "junk",
      { variantId: "d", qty: 500, price: "free" },
    ],
    25,
  );
  assert.deepEqual(
    bag.map((l) => [l.variantId, l.qty, l.price]),
    [["a", 5, 10], ["b", 4, null], ["d", 25, null]],
  );
  assert.deepEqual(cleanBag({ not: "a list" }, 25), []);
});

test("only what can be ordered counts towards the bag total", () => {
  assert.equal(orderableQty({ qty: 3, maxQty: 10, problem: null }), 3);
  assert.equal(orderableQty({ qty: 3, maxQty: 0, problem: "sold-out" }), 0);
  assert.equal(orderableQty({ qty: 3, maxQty: null, problem: "unavailable" }), 0);
  assert.equal(orderableQty({ qty: 5, maxQty: 2, problem: "too-many" }), 2);
});
