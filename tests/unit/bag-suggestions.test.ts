// What the bag offers while it is short of free delivery
import { test } from "node:test";
import assert from "node:assert/strict";
import { nextFreeDelivery, suggestForBag } from "@/lib/bag-suggestions";
import { deliveryFee } from "@/lib/pricing";

const offer = (subtotal: number, productIds: string[], extra: Partial<Parameters<typeof suggestForBag>[0]> = {}) =>
  suggestForBag({ subtotal, productIds, max: 3, hidden: () => false, available: () => 50, price: (v) => v.price, ...extra });

test("the next threshold matches what checkout charges", () => {
  assert.deepEqual(nextFreeDelivery(998), { gap: 1, where: "in Hyderabad city" });
  assert.deepEqual(nextFreeDelivery(999), { gap: 1000, where: "across India" });
  assert.equal(nextFreeDelivery(1999), null);
  for (const subtotal of [145, 540, 850, 1180, 1700, 1900]) {
    const zone = subtotal < 999 ? "hyderabad" : "india";
    for (const s of offer(subtotal, ["mutton-masala"])) {
      assert.equal(deliveryFee(subtotal + s.price, zone) === 0, s.reaches, `${subtotal} + ${s.price}`);
    }
  }
});

test("what reaches free delivery comes first and costs at most 200 over the gap", () => {
  const list = offer(700, ["mutton-masala"]);
  assert.equal(list.length, 3);
  assert.equal(list[0].reaches, true);
  assert.notEqual(list[0].product.category, "masalas");
  for (const s of list) assert.ok(s.price <= 299 + 200);
});

test("nothing in the bag, hidden, sold out, unpriced or still loading is offered", () => {
  const all = offer(300, ["sakinalu"], { max: 50 });
  assert.ok(all.length > 3);
  assert.ok(all.every((s) => s.product.id !== "sakinalu" && s.product.category !== "handlooms"));
  assert.ok(!offer(300, [], { max: 50, hidden: (id) => id === "murukulu" }).some((s) => s.product.id === "murukulu"));
  assert.deepEqual(offer(300, [], { available: () => 0 }), []);
  assert.deepEqual(offer(300, [], { available: () => null }), []);
  assert.deepEqual(offer(300, [], { price: () => null }), []);
});

test("once delivery is free in Hyderabad, only what reaches the rest of India is offered", () => {
  assert.deepEqual(offer(1010, ["mutton-masala", "chekkalu"]), []);
  const near = offer(1700, ["mutton-masala"]);
  assert.ok(near.length > 0 && near.every((s) => s.reaches));
});

test("a gift box is not offered beside what it contains", () => {
  const ids = (list: ReturnType<typeof offer>) => list.map((s) => s.product.id);
  assert.ok(ids(offer(500, ["murukulu"], { max: 50 })).includes("telangana-masala-combo"));
  assert.ok(!ids(offer(500, ["boti-masala"], { max: 50 })).includes("telangana-masala-combo"));
  assert.ok(!ids(offer(520, ["telangana-masala-combo"], { max: 50 })).includes("boti-masala"));
});

test("nothing is offered for an empty bag or once delivery is free across India", () => {
  assert.deepEqual(offer(0, []), []);
  assert.deepEqual(offer(1999, ["sakinalu"]), []);
});
