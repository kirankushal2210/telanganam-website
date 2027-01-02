// Placing, cancelling and expiring orders against the browser store
// (src/lib/store/orders.ts), with an in-memory stand-in for localStorage
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";

const memory = new Map<string, string>();
(globalThis as unknown as { window: unknown }).window = {
  localStorage: {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, String(v)),
    removeItem: (k: string) => void memory.delete(k),
  },
  dispatchEvent: () => true,
  addEventListener: () => {},
  removeEventListener: () => {},
};

const { readStore, resetStore, updateStore } = await import("@/lib/store/store");
const { cancelOrder, checkCoupon, expireUnpaidOrders, keepOrder, prepareOrder, priceBag } = await import("@/lib/store/orders");

// As checkout does it: worked out, then kept once the server has it
const placeOrder = (input: Parameters<typeof prepareOrder>[0]) => {
  const r = prepareOrder(input);
  if (r.ok) keepOrder(r.order);
  return r;
};

const customer = {
  name: "Test Customer",
  phone: "9876543210",
  email: "",
  address: "Flat 4, Road 2",
  city: "Hyderabad",
  state: "Telangana",
  pincode: "500038",
  zone: "hyderabad" as const,
  marketingOptIn: false,
};
let key = 0;
const order = (lines: { variantId: string; qty: number }[], extra: Partial<Parameters<typeof placeOrder>[0]> = {}) =>
  placeOrder({ lines, customer, giftNote: "", couponCode: "", checkoutKey: `k${++key}`, ...extra });

beforeEach(() => {
  memory.clear();
  resetStore();
  updateStore((s) => ({ ...s, stockKnown: true }));
});

test("an order is priced from the catalogue, and names no made-up batch", () => {
  const r = order([{ variantId: "mutton-masala-100g", qty: 3 }]);
  assert.ok(r.ok);
  assert.deepEqual(r.order.items[0].batches, []);
  assert.equal(r.order.total, 145 * 3 + 79);
});

test("the same checkout sent twice makes one order", () => {
  const a = placeOrder({ lines: [{ variantId: "sakinalu-250g", qty: 1 }], customer, giftNote: "", couponCode: "", checkoutKey: "same" });
  const b = placeOrder({ lines: [{ variantId: "sakinalu-250g", qty: 1 }], customer, giftNote: "", couponCode: "", checkoutKey: "same" });
  assert.ok(a.ok && b.ok);
  assert.equal(a.order.number, b.order.number);
  assert.equal(readStore().orders.length, 1);
});

test("the server price check result is kept on the order", () => {
  const r = order([{ variantId: "sakinalu-250g", qty: 1 }], { priceCheck: { status: "verified", serverTotal: 254 } });
  assert.ok(r.ok);
  assert.deepEqual(readStore().orders[0].priceCheck, { status: "verified", serverTotal: 254 });
});

test("cancelling puts the coupon back", () => {
  const r = order([{ variantId: "mutton-masala-100g", qty: 4 }], { couponCode: "WELCOME10" });
  assert.ok(r.ok);
  assert.equal(r.order.discount, 58);
  assert.equal(readStore().coupons.find((c) => c.code === "WELCOME10")!.used, 1);
  assert.ok(cancelOrder(r.order.number, "customer"));
  const s = readStore();
  assert.equal(s.coupons.find((c) => c.code === "WELCOME10")!.used, 0);
  assert.equal(s.orders[0].status, "cancelled");
});

test("WELCOME10 works once per mobile number", () => {
  assert.ok(order([{ variantId: "mutton-masala-100g", qty: 4 }], { couponCode: "WELCOME10" }).ok);
  const again = checkCoupon(readStore(), "WELCOME10", 1000, "+91 98765 43210");
  assert.equal(again.ok, false);
  assert.ok(checkCoupon(readStore(), "WELCOME10", 1000, "9000000001").ok);
});

test("a coupon below its minimum is refused with the amount still needed", () => {
  const c = checkCoupon(readStore(), "WELCOME10", 400, null);
  assert.equal(c.ok, false);
  assert.match(c.ok ? "" : c.reason, /₹99 more/);
});

test("a bag asking for more than the stock is refused", () => {
  updateStore((s) => ({ ...s, stock: { ...s.stock, "ikat-silk-saree-std": 2 } }));
  const bag = priceBag(readStore(), [{ variantId: "ikat-silk-saree-std", qty: 3 }]);
  assert.ok(bag.hasProblems);
  assert.equal(bag.lines[0].problem, "Only 2 left.");
  assert.equal(order([{ variantId: "ikat-silk-saree-std", qty: 3 }]).ok, false);
});

test("a size without a count sells up to the most one order can hold", () => {
  assert.equal(priceBag(readStore(), [{ variantId: "sakinalu-250g", qty: 25 }]).hasProblems, false);
  assert.match(priceBag(readStore(), [{ variantId: "sakinalu-250g", qty: 26 }]).lines[0].problem ?? "", /At most 25/);
});

test("made-up stock saved by an older version is dropped, and its orders are kept", () => {
  assert.ok(order([{ variantId: "sakinalu-250g", qty: 1 }]).ok);
  const old = { ...readStore(), version: 2, stock: { "ikat-silk-saree-std": 0 }, batches: [{ id: "b1" }] };
  memory.set("telanganam_store_v1", JSON.stringify(old));
  const now = readStore();
  assert.deepEqual([now.version, now.stock, now.stockKnown, now.orders.length, "batches" in now], [3, {}, false, 1, false]);
});

test("a hidden product can't be ordered", () => {
  updateStore((s) => ({ ...s, hiddenProducts: ["sakinalu"] }));
  assert.equal(order([{ variantId: "sakinalu-250g", qty: 1 }]).ok, false);
});

test("an order unpaid after 24 hours is cancelled on this device", () => {
  const r = order([{ variantId: "chekkalu-250g", qty: 2 }]);
  assert.ok(r.ok);
  assert.equal(expireUnpaidOrders(Date.now() + 23 * 3_600_000), 0);
  assert.equal(expireUnpaidOrders(Date.now() + 25 * 3_600_000), 1);
  assert.equal(readStore().orders[0].status, "cancelled");
});

test("an order waiting for its payment is not on the device, and its coupon is not used", () => {
  const r = prepareOrder({ lines: [{ variantId: "mutton-masala-100g", qty: 4 }], customer, giftNote: "", couponCode: "WELCOME10", checkoutKey: "wait", payBy: "online" });
  assert.ok(r.ok);
  assert.equal(readStore().orders.length, 0);
  assert.equal(readStore().coupons.find((c) => c.code === "WELCOME10")?.used, 0);
  keepOrder(r.order);
  keepOrder(r.order);
  assert.equal(readStore().orders.length, 1);
  assert.equal(readStore().coupons.find((c) => c.code === "WELCOME10")?.used, 1);
});

test("a cash on delivery order is not cancelled for being unpaid", () => {
  assert.ok(order([{ variantId: "mutton-masala-100g", qty: 1 }], { payBy: "cod" }).ok);
  assert.equal(expireUnpaidOrders(Date.now() + 72 * 3_600_000), 0);
  assert.equal(readStore().orders[0].status, "placed");
});
