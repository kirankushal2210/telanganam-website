// Review rules (src/lib/reviews.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkReview, displayName, summarize, toPublic, type Review } from "@/lib/reviews";

const good = {
  rating: 5,
  aspects: { taste: 5, freshness: 4, packaging: 5 },
  title: "Just like home",
  body: "Smells like my grandmother's kitchen. The mutton curry came out perfect.",
  recommend: true,
  name: "asha kumari",
  city: "Pune",
};

test("a complete review passes", () => {
  const r = checkReview(good, "masalas");
  assert.equal(r.ok, true);
  if (r.ok) assert.deepEqual(r.value.aspects, { taste: 5, freshness: 4, packaging: 5 });
});

test("stars, title, review, recommend and name are required", () => {
  const r = checkReview({ rating: 0, title: "", body: "short", name: "" }, "masalas");
  assert.equal(r.ok, false);
  if (r.ok) return;
  for (const k of ["rating", "title", "body", "recommend", "name"] as const) assert.ok(r.errors[k], k);
});

test("ratings must be whole stars from 1 to 5", () => {
  assert.equal(checkReview({ ...good, rating: 6 }, "masalas").ok, false);
  assert.equal(checkReview({ ...good, rating: 4.5 }, "masalas").ok, false);
  assert.equal(checkReview({ ...good, aspects: { taste: 9 } }, "masalas").ok, false);
});

test("only this product type's parts are kept", () => {
  const r = checkReview({ ...good, aspects: { taste: 5, weave: 3 } }, "masalas");
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.value.aspects, { taste: 5 });
});

test("web links in the review are refused", () => {
  assert.equal(checkReview({ ...good, body: "Great, also see www.example.com for more deals" }, "masalas").ok, false);
});

test("names show as first name and last initial", () => {
  assert.equal(displayName("asha kumari reddy"), "Asha R.");
  assert.equal(displayName("Ravi"), "Ravi");
  assert.equal(displayName("  "), "");
});

test("summary: average, stars breakdown, parts and recommend share", () => {
  const base: Review = {
    id: "1", productId: "p", orderNumber: "TLG-1", rating: 5, aspects: { taste: 5 }, title: "t", body: "b",
    recommend: true, displayName: "A", city: "", createdAt: "2026-12-01T00:00:00Z", status: "approved", reply: null,
  };
  const s = summarize(
    [toPublic(base), toPublic({ ...base, id: "2", rating: 4, aspects: { taste: 4 } }), toPublic({ ...base, id: "3", rating: 2, recommend: false, aspects: {} })],
    "masalas",
  );
  assert.equal(s.count, 3);
  assert.equal(s.average, 3.7);
  assert.deepEqual(s.byStars, [1, 1, 0, 1, 0]);
  assert.equal(s.aspects.find((a) => a.key === "taste")?.average, 4.5);
  assert.equal(s.recommendPercent, 67);
});

test("the public copy leaves out the order number", () => {
  const pub = toPublic({
    id: "1", productId: "p", orderNumber: "TLG-SECRET", rating: 5, aspects: {}, title: "t", body: "b",
    recommend: true, displayName: "A", city: "", createdAt: "x", status: "approved", reply: null,
  });
  assert.ok(!JSON.stringify(pub).includes("TLG-SECRET"));
});
