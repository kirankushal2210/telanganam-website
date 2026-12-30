import assert from "node:assert/strict";
import { test } from "node:test";
import { PRODUCTS } from "@/data/catalog";
import { coloursOf, inPriceBand, PRICE_OPTIONS } from "@/lib/handloom-filters";

const looms = PRODUCTS.filter((p) => p.category === "handlooms");

test("every handloom has a colour and a price band, so no filter hides it for good", () => {
  for (const p of looms) {
    assert.ok(p.colours?.length, `${p.name} has no colour`);
    const prices = p.variants.map((v) => v.price);
    assert.ok(PRICE_OPTIONS.some((b) => inPriceBand(prices, b.value)), `${p.name} is in no price band`);
  }
});

test("only colours something is made in are offered", () => {
  assert.deepEqual(coloursOf(looms).map((c) => c.value), ["red", "yellow", "green", "blue", "purple"]);
  assert.deepEqual(coloursOf(looms.filter((p) => p.id === "ikat-dupatta")).map((c) => c.value), ["red", "blue"]);
});

test("a price on the edge is found, a missing price is not", () => {
  assert.equal(inPriceBand([1999], "under-2000"), true);
  assert.equal(inPriceBand([2000], "under-2000"), false);
  assert.equal(inPriceBand([5000], "2000-5000"), true);
  assert.equal(inPriceBand([5000], "5000-10000"), true);
  assert.equal(inPriceBand([10000], "over-10000"), false);
  assert.equal(inPriceBand([null], "under-2000"), false);
  assert.equal(inPriceBand([7900, 17500], "over-10000"), true);
});
