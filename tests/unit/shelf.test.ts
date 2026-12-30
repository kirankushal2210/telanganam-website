// Staff's price changes and hidden products, shared by every device
// (src/lib/shelf-server.ts), and every route that prices an order
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import type { NextRequest } from "next/server";
import { POST as quoteRoute } from "@/app/api/quote/route";
import { POST as placeRoute } from "@/app/api/receipt/route";
import { GET as readChanges, POST as change } from "@/app/api/staff/shelf/route";
import { GET as shopStock } from "@/app/api/stock/route";

const DATABASE = ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN", "RESEND_API_KEY"];
const KEY = "test-staff-key-0123456789";
const MUTTON = "mutton-masala-100g";
const realFetch = globalThis.fetch;
const realNow = Date.now;

beforeEach(() => {
  // Never a real database, whatever this computer has set
  for (const name of DATABASE) delete process.env[name];
  process.env.ORDER_RECEIPT_SECRET = "test-secret-0123456789-abcdefghijklmnop";
  process.env.REVIEWS_STORE = "memory";
  process.env.REVIEWS_ALLOW_MEMORY = "1";
  process.env.STAFF_ADMIN_KEY = KEY;
  process.env.SHOP_OPEN = "1";
});
afterEach(async () => {
  globalThis.fetch = realFetch;
  Date.now = realNow;
  for (const name of DATABASE) delete process.env[name];
  await call(change, { variantId: MUTTON, price: null }, KEY);
  await call(change, { productId: "mutton-masala", hidden: false }, KEY);
});

let ip = 0;
async function call(route: (r: NextRequest) => Promise<Response>, body?: unknown, key = "") {
  const from = `10.2.0.${++ip}`;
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
}
const quote = (variantId = MUTTON) => call(quoteRoute, { lines: [{ variantId, qty: 2 }], pincode: "500038", state: "Telangana" });
const place = (number: string, unitPrice: number) =>
  call(placeRoute, {
    number,
    createdAt: new Date().toISOString(),
    customer: { name: "Asha", phone: "9876543210", email: "", address: "House 1, Road 2", city: "Hyderabad", state: "Telangana", pincode: "500038", zone: "hyderabad" },
    giftNote: "",
    items: [{ variantId: MUTTON, qty: 1, unitPrice }],
    couponCode: null,
    discount: 0,
    shipping: 79,
    total: unitPrice + 79,
  });
const useDatabase = () => {
  process.env.SUPABASE_URL = "https://shelf-test.supabase.co";
  process.env.SUPABASE_SECRET_KEY = "sb_secret_pretend_0123456789";
};

test("only staff can see or make changes", async () => {
  assert.equal((await call(readChanges)).status, 401);
  assert.equal((await call(change, { variantId: MUTTON, price: 1 })).status, 401);
  assert.equal((await call(change, { productId: "mutton-masala", hidden: true })).status, 401);
  assert.equal((await quote()).data.subtotal, 290);
});

test("a price must be whole rupees, for a size in the shop", async () => {
  for (const price of [0, -5, 1.5, "150", undefined, 1_000_001]) assert.equal((await call(change, { variantId: MUTTON, price }, KEY)).status, 400);
  assert.equal((await call(change, { variantId: "no-such-size", price: 150 }, KEY)).status, 422);
  assert.equal((await call(change, { productId: "no-such-product", hidden: true }, KEY)).status, 422);
});

test("a new price reaches every visitor and every order", async () => {
  assert.equal((await call(change, { variantId: MUTTON, price: 150 }, KEY)).status, 200);
  assert.deepEqual((await call(shopStock)).data.prices, { [MUTTON]: 150 });
  assert.equal((await quote()).data.subtotal, 300);
  assert.equal((await place("TLG-261230-001AAAAAA", 150)).data.check, "verified");
  // Someone sending the old price is found out
  assert.equal((await place("TLG-261230-001BBBBBB", 145)).data.check, "not-checked");
  await call(change, { variantId: MUTTON, price: 145 }, KEY);
  assert.deepEqual((await call(shopStock)).data.prices, {}, "the website's own price needs no change kept");
});

test("a hidden product can't be ordered until it is shown again", async () => {
  await call(change, { productId: "mutton-masala", hidden: true }, KEY);
  assert.deepEqual((await call(shopStock)).data.hidden, ["mutton-masala"]);
  const refused = await quote();
  assert.equal(refused.status, 422);
  assert.match(String(refused.data.error), /Mutton Masala is not available/);
  assert.equal((await quote("sakinalu-250g")).status, 200);
  await call(change, { productId: "mutton-masala", hidden: false }, KEY);
  assert.equal((await quote()).status, 200);
});

test("the database: no table yet, a crowd, and a failure", async () => {
  useDatabase();
  let asked = 0;
  let status = 404;
  globalThis.fetch = (async () => {
    asked++;
    return new Response(JSON.stringify(status === 200 ? [{ kind: "price", id: MUTTON, price: 160 }] : {}), { status });
  }) as typeof fetch;
  // An order is priced only by a price that was really read
  status = 500;
  assert.equal((await quote()).status, 503);
  // Before the table exists the website's own prices count
  status = 404;
  assert.equal((await quote()).data.subtotal, 290);
  assert.equal((await call(change, { variantId: MUTTON, price: 150 }, KEY)).status, 503);
  let clock = realNow() + 10_000;
  Date.now = () => clock;
  status = 200;
  asked = 0;
  assert.equal((await quote()).data.subtotal, 320);
  await Promise.all(Array.from({ length: 50 }, () => quote()));
  assert.equal(asked, 1, "fifty customers, one question to the database");
  // Then the database fails: the last known price goes on
  clock += 10_000;
  status = 500;
  assert.equal((await quote()).data.subtotal, 320);
});
