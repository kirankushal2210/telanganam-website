// Delivery charges, coupons, GST and the server price check (src/lib/pricing.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { couponDiscount, deliveryFee, isServerCoupon, quoteOrder, zoneForPin } from "@/lib/pricing";
import { computeTax } from "@/lib/store/tax";

test("delivery: Hyderabad city ₹79, free from ₹999", () => {
  assert.equal(deliveryFee(998, "hyderabad"), 79);
  assert.equal(deliveryFee(999, "hyderabad"), 0);
  assert.equal(deliveryFee(0, "hyderabad"), 0);
});

test("delivery: rest of India ₹149, free from ₹1,999", () => {
  assert.equal(deliveryFee(1998, "india"), 149);
  assert.equal(deliveryFee(1999, "india"), 0);
});

test("zone: only PINs 500001–500100 are Hyderabad city", () => {
  assert.equal(zoneForPin("500001"), "hyderabad");
  assert.equal(zoneForPin("500038"), "hyderabad");
  assert.equal(zoneForPin("500100"), "hyderabad");
  assert.equal(zoneForPin("500101"), "india");
  assert.equal(zoneForPin("501301"), "india");
  assert.equal(zoneForPin("400001"), "india");
});

test("coupons: percent rounds to the rupee, flat never exceeds the subtotal", () => {
  assert.equal(couponDiscount({ kind: "percent", value: 10 }, 580), 58);
  assert.equal(couponDiscount({ kind: "percent", value: 10 }, 585), 59);
  assert.equal(couponDiscount({ kind: "flat", value: 100 }, 80), 80);
  assert.ok(isServerCoupon(" welcome10 "));
  assert.ok(!isServerCoupon("STAFF50"));
});

test("quote: 4 × Mutton Masala 100 g with WELCOME10 to Hyderabad", () => {
  const q = quoteOrder({
    lines: [{ variantId: "mutton-masala-100g", qty: 4 }],
    pincode: "500038",
    state: "Telangana",
    couponCode: "WELCOME10",
  });
  assert.ok(q.ok);
  assert.equal(q.subtotal, 580);
  assert.equal(q.discount, 58);
  assert.equal(q.shipping, 79);
  assert.equal(q.total, 601);
  assert.equal(q.tax.kind, "intra");
  assert.equal(q.tax.igst, 0);
  assert.equal(q.tax.cgst, q.tax.sgst);
  assert.ok(Math.abs(q.tax.taxable + q.tax.cgst + q.tax.sgst - q.total) < 0.011);
});

test("quote: outside Telangana is all IGST", () => {
  const q = quoteOrder({ lines: [{ variantId: "sakinalu-500g", qty: 3 }], pincode: "400001", state: "Maharashtra" });
  assert.ok(q.ok);
  assert.equal(q.tax.kind, "inter");
  assert.equal(q.tax.cgst + q.tax.sgst, 0);
  assert.ok(q.tax.igst > 0);
  assert.equal(q.zone, "india");
});

test("quote: outside India needs a postcode, has no GST, and the delivery charge is confirmed later", () => {
  const q = quoteOrder({ lines: [{ variantId: "sakinalu-500g", qty: 2 }, { variantId: "mutton-masala-100g", qty: 1 }], pincode: "00000", country: "AE" });
  assert.ok(q.ok);
  assert.equal(q.zone, "international");
  assert.equal(q.shipping, 0);
  assert.equal(q.shippingToBeConfirmed, true);
  assert.equal(q.tax.kind, "export");
  assert.equal(q.tax.cgst + q.tax.sgst + q.tax.igst, 0);
  // Zero-rated: the whole price is the taxable value
  assert.equal(q.tax.taxable, q.total);
  assert.equal(q.total, q.subtotal);
  // India stays the default when no country is sent
  const home = quoteOrder({ lines: [{ variantId: "sakinalu-500g", qty: 2 }], pincode: "500038" });
  assert.ok(home.ok);
  assert.equal(home.zone, "hyderabad");
  assert.equal(home.shippingToBeConfirmed, false);
});

test("quote: outside India refuses fresh sweets, unknown countries and missing postcodes", () => {
  const sweet = quoteOrder({ lines: [{ variantId: "ariselu-500g", qty: 1 }], pincode: "00000", country: "AE" });
  assert.equal(sweet.ok, false);
  if (!sweet.ok) assert.match(sweet.error, /within India only/);
  const where = quoteOrder({ lines: [{ variantId: "sakinalu-500g", qty: 1 }], pincode: "00000", country: "ZZ" });
  assert.equal(where.ok, false);
  const noPost = quoteOrder({ lines: [{ variantId: "sakinalu-500g", qty: 1 }], pincode: "", country: "AE" });
  assert.equal(noPost.ok, false);
  if (!noPost.ok) assert.match(noPost.error, /postcode/i);
});

test("quote: uses catalogue prices, ignoring anything else sent", () => {
  const q = quoteOrder({
    lines: [{ variantId: "mutton-masala-250g", qty: 1, unitPrice: 1 } as never],
    pincode: "400001",
  });
  assert.ok(q.ok);
  assert.equal(q.lines[0].unitPrice, 330);
});

test("quote: refuses bad bags", () => {
  const bad = (input: Parameters<typeof quoteOrder>[0]) => {
    const q = quoteOrder(input);
    assert.equal(q.ok, false, JSON.stringify(input));
    return q.ok ? "" : q.error;
  };
  bad({ lines: [], pincode: "500038" });
  bad({ lines: [{ variantId: "no-such-thing", qty: 1 }], pincode: "500038" });
  bad({ lines: [{ variantId: "sakinalu-250g", qty: 0 }], pincode: "500038" });
  bad({ lines: [{ variantId: "sakinalu-250g", qty: 1.5 }], pincode: "500038" });
  bad({ lines: [{ variantId: "sakinalu-250g", qty: 26 }], pincode: "500038" });
  bad({ lines: [{ variantId: "sakinalu-250g", qty: 1 }], pincode: "50003" });
  bad({ lines: [{ variantId: "sakinalu-250g", qty: 1 }, { variantId: "sakinalu-250g", qty: 2 }], pincode: "500038" });
  assert.match(bad({ lines: [{ variantId: "sakinalu-250g", qty: 1 }], pincode: "500038", couponCode: "FREE99" }), /isn't valid/);
  assert.match(bad({ lines: [{ variantId: "sakinalu-250g", qty: 1 }], pincode: "500038", couponCode: "PANDUGA100" }), /at least/);
});

test("GST: the parts always add up to the total exactly", () => {
  for (const [amounts, discount, shipping, state] of [
    [[145, 330, 610], 0, 79, "Telangana"],
    [[12500], 1250, 0, "Karnataka"],
    [[175, 175, 175], 52, 149, "Telangana"],
    [[1], 0, 149, "Delhi"],
  ] as const) {
    const t = computeTax(amounts.map((a) => ({ amount: a, gstRate: 5 })), discount, shipping, state).order;
    const total = amounts.reduce((n, a) => n + a, 0) - discount + shipping;
    assert.ok(Math.abs(t.taxable + t.cgst + t.sgst + t.igst - total) < 0.011, `${amounts} → ${JSON.stringify(t)}`);
  }
});
