// The shop's shared stock (src/lib/stock-server.ts) and every route that
// reads it, takes from it or puts back into it
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import type { NextRequest } from "next/server";
import { POST as cancelRoute } from "@/app/api/order-request/route";
import { POST as placeRoute } from "@/app/api/receipt/route";
import { POST as staffOrders } from "@/app/api/staff/orders/route";
import { GET as readCounts, POST as setCount } from "@/app/api/staff/stock/route";
import { GET as shopStock } from "@/app/api/stock/route";
import { returnStock, setStock, takeStock } from "@/lib/stock-server";

const DATABASE = ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN", "RESEND_API_KEY"];
const KEY = "test-staff-key-0123456789";
const realFetch = globalThis.fetch;

beforeEach(() => {
  // Never a real database, whatever this computer has set
  for (const name of DATABASE) delete process.env[name];
  process.env.ORDER_RECEIPT_SECRET = "test-secret-0123456789-abcdefghijklmnop";
  process.env.REVIEWS_STORE = "memory";
  process.env.REVIEWS_ALLOW_MEMORY = "1";
  process.env.STAFF_ADMIN_KEY = KEY;
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

// Each call comes from its own connection, so the limits don't add up
let ip = 0;
const call = async (route: (r: NextRequest) => Promise<Response>, body?: unknown, key = "") => {
  const from = `10.1.0.${++ip}`;
  const req = Object.assign(
    new Request("http://localhost/", {
      method: body === undefined ? "GET" : "POST",
      headers: { "x-forwarded-for": from, "x-real-ip": from, ...(key ? { "x-staff-key": key } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
    { cookies: { get: () => undefined } },
  );
  const res = await route(req as unknown as NextRequest);
  return { status: res.status, data: (await res.json()) as Record<string, unknown> };
};
const counts = async () => (await call(readCounts, undefined, KEY)).data.counts as Record<string, number>;
const setTo = async (variantId: string, qty: number | null) =>
  call(setCount, { variantId, qty, was: (await counts())[variantId] ?? null }, KEY);
const place = (number: string, items: { variantId: string; qty: number; unitPrice: number }[]) => {
  const goods = items.reduce((n, i) => n + i.qty * i.unitPrice, 0);
  return call(placeRoute, {
    number,
    createdAt: new Date().toISOString(),
    customer: { name: "Asha", phone: "9876543210", email: "", address: "House 1, Road 2", city: "Hyderabad", state: "Telangana", pincode: "500038", zone: "hyderabad" },
    giftNote: "",
    items,
    couponCode: null,
    discount: 0,
    shipping: 79,
    total: goods + 79,
  });
};
const MUTTON = "mutton-masala-100g";
const mutton = (qty: number) => [{ variantId: MUTTON, qty, unitPrice: 145 }];
const staff = (number: string, rev: number, action: string) => call(staffOrders, { number, rev, action }, KEY);

test("only staff can see or change the counts", async () => {
  assert.equal((await call(readCounts)).status, 401);
  assert.equal((await call(setCount, { variantId: MUTTON, qty: 5, was: null })).status, 401);
  assert.equal((await counts())[MUTTON], undefined);
});

test("a count must be a whole number for a size in the shop", async () => {
  for (const qty of [-1, 1.5, "3", undefined]) assert.equal((await call(setCount, { variantId: MUTTON, qty, was: null }, KEY)).status, 400);
  assert.equal((await call(setCount, { variantId: "no-such-size", qty: 1, was: null }, KEY)).status, 422);
});

test("a count is not written over when it changed meanwhile", async () => {
  await setTo(MUTTON, 10);
  assert.equal((await place("TLG-261229-101AAA", mutton(1))).status, 200);
  // Staff still had 10 on screen
  assert.equal((await call(setCount, { variantId: MUTTON, qty: 20, was: 10 }, KEY)).status, 409);
  assert.equal((await counts())[MUTTON], 9);
});

test("the shop sees what is left, but never the full count", async () => {
  await setTo(MUTTON, 400);
  await setTo("sakinalu-250g", 2);
  const { data } = await call(shopStock);
  assert.deepEqual([(data.counts as Record<string, number>)[MUTTON], (data.counts as Record<string, number>)["sakinalu-250g"]], [25, 2]);
});

test("two orders for the last pack: only one gets it, and the other takes nothing", async () => {
  await setTo(MUTTON, 1);
  await setTo("chekkalu-250g", 5);
  const both = await Promise.all(["TLG-261229-201AAA", "TLG-261229-202AAA"].map((n) => place(n, [...mutton(1), { variantId: "chekkalu-250g", qty: 1, unitPrice: 175 }])));
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409]);
  const refused = both.find((r) => r.status === 409)!.data;
  assert.deepEqual(refused.short, { [MUTTON]: 0 });
  assert.match(String(refused.error), /Mutton Masala \(100 g pack\): sold out/);
  assert.equal((await counts())["chekkalu-250g"], 4);
});

test("the same order sent twice takes its packs once", async () => {
  await setTo(MUTTON, 10);
  await place("TLG-261229-301AAA", mutton(3));
  await place("TLG-261229-301AAA", mutton(3));
  assert.equal((await counts())[MUTTON], 7);
});

test("a customer's cancel puts the packs back once, but a bare order number does not", async () => {
  await setTo(MUTTON, 10);
  const placed = await place("TLG-261229-401AAA", mutton(4));
  await call(cancelRoute, { type: "cancel", number: "TLG-261229-401AAA", phone: "9876543210", name: "Asha" });
  assert.equal((await counts())[MUTTON], 6);
  await call(cancelRoute, { type: "cancel", token: placed.data.token });
  await call(cancelRoute, { type: "cancel", token: placed.data.token });
  assert.equal((await counts())[MUTTON], 10);
});

test("a staff cancel puts the packs back, and undoing it takes them again", async () => {
  await setTo(MUTTON, 5);
  const number = "TLG-261229-501AAA";
  await place(number, mutton(5));
  assert.equal((await staff(number, 0, "cancel")).status, 200);
  assert.equal((await counts())[MUTTON], 5);
  assert.equal((await staff(number, 1, "undo")).status, 200);
  assert.equal((await counts())[MUTTON], 0);
});

test("an order can't be brought back once its packs are sold", async () => {
  await setTo(MUTTON, 2);
  const number = "TLG-261229-601AAA";
  await place(number, mutton(2));
  await staff(number, 0, "cancel");
  await place("TLG-261229-602AAA", mutton(1));
  const undo = await staff(number, 1, "undo");
  assert.equal(undo.status, 422);
  assert.match(String(undo.data.error), /only 1 left/);
  assert.equal((await counts())[MUTTON], 1);
});

test("a size without a count sells, and gets nothing back it never took", async () => {
  await setTo("murukulu-250g", null);
  await takeStock("ref-uncounted", [{ variantId: "murukulu-250g", qty: 9 }]);
  await setTo("murukulu-250g", 3);
  await returnStock("ref-uncounted");
  assert.equal((await counts())["murukulu-250g"], 3);
});

/* ---------- With the database, answered by a stand-in ---------- */

function answering(status: number, body: unknown) {
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_SECRET_KEY = "sb_secret_not_a_real_key_000";
  const seen: { url: string; method: string; body: unknown }[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    seen.push({ url, method: init.method ?? "GET", body: init.body ? JSON.parse(String(init.body)) : null });
    return Response.json(body, { status });
  }) as typeof fetch;
  return seen;
}

test("the database takes an order's packs in one step, and says what is short", async () => {
  const seen = answering(200, { ok: false, short: [{ id: MUTTON, left: 1 }] });
  assert.deepEqual(await takeStock("TLG-1", [{ variantId: MUTTON, qty: 2 }]), { ok: false, short: { [MUTTON]: 1 } });
  assert.match(seen[0].url, /\/rest\/v1\/rpc\/take_stock$/);
  assert.deepEqual(seen[0].body, { p_order: "TLG-1", p_items: [{ id: MUTTON, qty: 2 }], p_again: false });
});

test("before the table exists, and when the database fails, orders still go through", async () => {
  answering(404, {});
  assert.deepEqual(await takeStock("TLG-1", [{ variantId: MUTTON, qty: 2 }]), { ok: true });
  assert.deepEqual((await call(shopStock)).data, { ok: true, open: true, counts: {}, prices: {}, hidden: [] });
  assert.equal((await call(readCounts, undefined, KEY)).data.connected, false);
  answering(500, {});
  assert.deepEqual(await takeStock("TLG-1", [{ variantId: MUTTON, qty: 2 }]), { ok: true });
  // Not "nothing is counted": the shop keeps the counts it had
  assert.equal((await call(shopStock)).status, 503);
});

test("the database only changes a count that is still what staff saw", async () => {
  const seen = answering(200, []);
  const saved = await setStock(MUTTON, 8, 5);
  assert.equal(saved.ok ? 0 : saved.status, 409);
  assert.equal(seen[0].method, "PATCH");
  assert.match(seen[0].url, /variant_id=eq\.mutton-masala-100g&qty=eq\.5$/);
  answering(409, {});
  const added = await setStock(MUTTON, 8, null);
  assert.equal(added.ok ? 0 : added.status, 409);
});
