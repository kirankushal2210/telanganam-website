// A customer's cancel or return request (src/lib/order-request-server.ts,
// POST /api/order-request) and how a tracking link then shows it
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import type { NextRequest } from "next/server";
import { POST as sendRequest } from "@/app/api/order-request/route";
import { POST as openLink } from "@/app/api/receipt/open/route";
import { readInbox } from "@/lib/inbox";
import { checkOrderRequest } from "@/lib/order-request-server";
import type { OrderNews } from "@/lib/receipt";
import { checkReceiptRequest, seal } from "@/lib/receipt-server";

const SECRET = "test-secret-0123456789-abcdefghijklmnop";
const DATABASE = ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN"];

beforeEach(() => {
  // Never a real database, whatever this computer has set
  for (const name of DATABASE) delete process.env[name];
  process.env.ORDER_RECEIPT_SECRET = SECRET;
  process.env.REVIEWS_STORE = "memory";
  process.env.REVIEWS_ALLOW_MEMORY = "1";
});

const PHONE = "9876543210";
function link(number: string, variantId = "mutton-masala-100g") {
  const r = checkReceiptRequest({
    number,
    createdAt: new Date().toISOString(),
    customer: { name: "Asha", phone: PHONE, email: "", address: "House 1, Road 2", city: "Hyderabad", state: "Telangana", pincode: "500038", zone: "hyderabad" },
    giftNote: "",
    items: [{ variantId, qty: 1, unitPrice: 145 }],
    couponCode: null,
    discount: 0,
    shipping: 79,
    total: 224,
  });
  assert.ok(r.ok);
  return seal(r.payload, SECRET);
}

// Each call comes from its own connection, so the limits don't add up
let ip = 0;
const post = (route: (r: NextRequest) => Promise<Response>, body: unknown, from = `10.0.0.${++ip}`) =>
  route(new Request("http://localhost/", { method: "POST", headers: { "x-forwarded-for": from, "x-real-ip": from }, body: typeof body === "string" ? body : JSON.stringify(body) }) as NextRequest);
const opened = async (token: string) => (await (await post(openLink, { token })).json()) as { ok: boolean; news: OrderNews | null };
const requests = async (number: string) => (await readInbox("request")).rows.filter((r) => r.ref.startsWith(number));

test("a cancel sent with the tracking link is kept, and the link then says so", async () => {
  const token = link("TLG-261201-101AAA");
  assert.equal((await opened(token)).news, null);
  assert.equal((await post(sendRequest, { type: "cancel", token })).status, 200);
  const news = (await opened(token)).news;
  assert.equal(news?.status, "cancelled");
  assert.deepEqual(news.history.map((h) => [h.text, h.by, Number.isNaN(Date.parse(h.at))]), [["Cancelled by the customer", "customer", false]]);
  const [row] = await requests("TLG-261201-101AAA");
  const kept = row.payload as { verified: boolean; type: string; total: number; customer: { phone: string } };
  assert.deepEqual([kept.verified, kept.type, kept.total], [true, "cancel", 224]);
  assert.ok(kept.customer.phone.endsWith(PHONE));
});

test("cancelling twice keeps one request", async () => {
  const token = link("TLG-261201-102AAA");
  await post(sendRequest, { type: "cancel", token });
  assert.equal((await post(sendRequest, { type: "cancel", token })).status, 200);
  assert.equal((await requests("TLG-261201-102AAA")).length, 1);
});

test("a guessed order number can't make an order look cancelled or block the real cancel", async () => {
  const number = "TLG-261201-103AAA";
  const token = link(number);
  assert.equal((await post(sendRequest, { type: "cancel", number, phone: PHONE, name: "Someone" })).status, 200);
  assert.equal((await opened(token)).news, null);
  await post(sendRequest, { type: "cancel", token });
  assert.equal((await opened(token)).news?.status, "cancelled");
  assert.deepEqual((await requests(number)).map((r) => (r.payload as { verified: boolean }).verified).sort(), [false, true]);
});

test("when the request can't be saved the customer is not told it is done", async () => {
  delete process.env.REVIEWS_STORE;
  const res = await post(sendRequest, { type: "cancel", token: link("TLG-261201-104AAA") });
  assert.equal(res.status, 503);
  assert.equal(((await res.json()) as { ok: boolean }).ok, false);
});

test("a return needs a reason and a handloom, and does not cancel the order", async () => {
  const saree = link("TLG-261201-105AAA", "ikat-silk-saree-std");
  assert.equal((await post(sendRequest, { type: "return", token: saree })).status, 422);
  assert.equal((await post(sendRequest, { type: "return", token: link("TLG-261201-106AAA"), reason: "Not for me" })).status, 422);
  assert.equal((await post(sendRequest, { type: "return", token: saree, reason: "A flaw in the weave" })).status, 200);
  assert.notEqual((await opened(saree)).news?.status, "cancelled");
});

test("bad requests are refused", async () => {
  const token = link("TLG-261201-107AAA");
  const changed = token.slice(0, 30) + (token[30] === "A" ? "B" : "A") + token.slice(31);
  assert.equal((await post(sendRequest, { type: "cancel", token: changed })).status, 404);
  assert.equal((await post(sendRequest, "not json")).status, 400);
  assert.equal((await post(sendRequest, "x".repeat(9000))).status, 413);
  for (const bad of [null, {}, { type: "refund", token }, { type: "cancel" }, { type: "cancel", number: "HACK-1", phone: PHONE }, { type: "cancel", number: "TLG-261201-107AAA", phone: "123" }]) {
    const r = checkOrderRequest(bad, SECRET);
    assert.equal(r.ok ? 200 : r.status, 422, JSON.stringify(bad));
  }
});

test("one connection can't send requests without end", async () => {
  const token = link("TLG-261201-108AAA");
  let last = 0;
  for (let i = 0; i < 11; i++) last = (await post(sendRequest, { type: "cancel", token }, "10.9.9.9")).status;
  assert.equal(last, 429);
});
