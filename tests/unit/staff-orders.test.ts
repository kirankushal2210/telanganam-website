// Admin > Orders: the real orders and what staff do to them
// (src/lib/staff-orders.ts, src/lib/staff-orders-server.ts, /api/staff/orders)
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import type { NextRequest } from "next/server";
import { POST as placeOrder } from "@/app/api/receipt/route";
import { POST as sendRequest } from "@/app/api/order-request/route";
import { POST as openLink } from "@/app/api/receipt/open/route";
import { GET, POST } from "@/app/api/staff/orders/route";
import { keepInInbox, readInbox } from "@/lib/inbox";
import { orderFromReceipt, withNews, type OrderNews, type ReceiptPayload } from "@/lib/receipt";
import type { OrderRequestRecord } from "@/lib/order-request";
import { orderRequestKey } from "@/lib/order-request";
import { STAFF_COOKIE, staffSession } from "@/lib/staff";
import { NEW_ORDER, allowedActions, changeOrderProgress, customersFrom, type OrderChange, type OrderProgress, type StaffOrder } from "@/lib/staff-orders";
import { changeStaffOrder, readStaffOrders } from "@/lib/staff-orders-server";

const SETTINGS = ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN", "RESEND_API_KEY"];
const realFetch = globalThis.fetch;
beforeEach(() => {
  // Never a real database or email, whatever this computer has set
  for (const name of SETTINGS) delete process.env[name];
  process.env.REVIEWS_STORE = "memory";
  process.env.REVIEWS_ALLOW_MEMORY = "1";
  process.env.ORDER_RECEIPT_SECRET = "test-only-secret-0123456789-0123456789";
  process.env.STAFF_ADMIN_KEY = "test-staff-key-0123456789";
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

const PHONE = "9876543210";
const AT = "2026-12-28T06:00:00.000Z";
// Placed the way the website does it, so the tests read what is really kept
async function place(number: string) {
  const body = JSON.stringify({
    number,
    createdAt: new Date().toISOString(),
    customer: { name: "Asha", phone: PHONE, email: "", address: "House 1, Road 2", city: "Hyderabad", state: "Telangana", pincode: "500038", zone: "hyderabad" },
    giftNote: "Happy Sankranti",
    items: [{ variantId: "mutton-masala-100g", qty: 1, unitPrice: 145 }],
    couponCode: null,
    discount: 0,
    shipping: 79,
    total: 224,
  });
  const res = await placeOrder(new Request("http://localhost/api/receipt", { method: "POST", headers: { "content-type": "application/json" }, body }) as unknown as NextRequest);
  assert.equal(res.status, 200);
  return ((await res.json()) as { token: string }).token;
}
let ip = 0;
const send = (route: (r: NextRequest) => Promise<Response>, body: unknown) =>
  route(new Request("http://localhost/", { method: "POST", headers: { "x-forwarded-for": `10.1.0.${++ip}` }, body: JSON.stringify(body) }) as unknown as NextRequest);
// What the customer sees when they open their tracking link
async function seen(token: string) {
  const { receipt, news } = (await (await send(openLink, { token })).json()) as { receipt: ReceiptPayload; news: OrderNews };
  return withNews(orderFromReceipt(receipt, token), news);
}
const ask = (number: string, type: "cancel" | "return", verified = true) => {
  const r: OrderRequestRecord = { type, number, receivedAt: new Date().toISOString(), reason: type === "return" ? "A flaw" : "", verified, customer: { name: "Asha", phone: PHONE }, total: 224, items: [] };
  return keepInInbox("request", orderRequestKey(r), r);
};
async function order(number: string): Promise<StaffOrder> {
  const o = (await readStaffOrders()).orders.find((x) => x.number === number);
  assert.ok(o, `${number} is not in the list`);
  return o;
}
const step = async (number: string, change: OrderChange) => changeStaffOrder(number, (await order(number)).rev, change);

test("an order goes from new to delivered, and packing waits for the payment", () => {
  let p: OrderProgress = NEW_ORDER;
  const go = (c: OrderChange) => {
    const r = changeOrderProgress(p, c, AT);
    if (r.ok) p = r.progress;
    return r.ok;
  };
  assert.equal(go({ action: "packed" }), false);
  assert.equal(go({ action: "shipped", courier: "Delhivery" }), false);
  assert.ok(go({ action: "paid" }));
  assert.equal(go({ action: "paid" }), false);
  assert.ok(go({ action: "packed" }));
  assert.equal(go({ action: "shipped", courier: "  " }), false);
  assert.ok(go({ action: "shipped", courier: "Delhivery", awb: " AWB1 " }));
  assert.equal(go({ action: "cancel" }), false);
  assert.ok(go({ action: "delivered" }));
  assert.deepEqual([p.status, p.payment, p.courier, p.awb, p.rev, p.history.length], ["delivered", "paid", "Delhivery", "AWB1", 4, 4]);
  assert.deepEqual(allowedActions(p), []);
});

test("cancelling a paid order asks for a refund; an unpaid one does not", () => {
  const after = (...actions: OrderChange["action"][]) =>
    actions.reduce<OrderProgress>((p, action) => {
      const r = changeOrderProgress(p, { action }, AT);
      assert.ok(r.ok, action);
      return r.progress;
    }, NEW_ORDER);
  assert.equal(after("cancel").payment, "pending");
  assert.equal(after("paid", "cancel").payment, "refund-due");
  assert.equal(after("paid", "cancel", "refunded").payment, "refunded");
});

test("undo takes back the last change, once", () => {
  const paid = changeOrderProgress(NEW_ORDER, { action: "paid" }, AT);
  assert.ok(paid.ok);
  const undone = changeOrderProgress(paid.progress, { action: "undo" }, AT);
  assert.ok(undone.ok);
  assert.deepEqual([undone.progress.payment, undone.progress.rev, undone.progress.before], ["pending", 2, null]);
  assert.equal(changeOrderProgress(undone.progress, { action: "undo" }, AT).ok, false);
});

test("an order placed on the website shows in Admin and keeps staff changes", async () => {
  const n = "TLG-261228-201AAA";
  await place(n);
  const fresh = await order(n);
  assert.deepEqual([fresh.status, fresh.payment, fresh.total, fresh.customer.name, fresh.items[0].name, fresh.giftNote, fresh.priceChecked], ["placed", "pending", 224, "Asha", "Mutton Masala", "Happy Sankranti", true]);
  assert.ok((await step(n, { action: "paid" })).ok);
  assert.ok((await step(n, { action: "shipped", courier: "Delhivery", awb: "AWB9" })).ok);
  // The customer's browser sending the order again must not reset it
  await place(n);
  const later = await order(n);
  assert.deepEqual([later.status, later.payment, later.awb, later.rev], ["shipped", "paid", "AWB9", 2]);
});

test("two people changing the same order can't overwrite each other", async () => {
  const n = "TLG-261228-202AAA";
  await place(n);
  assert.ok((await changeStaffOrder(n, 0, { action: "paid" })).ok);
  const second = await changeStaffOrder(n, 0, { action: "cancel" });
  assert.equal(second.ok ? 200 : second.status, 409);
  assert.equal((await order(n)).status, "placed");
});

test("the customer's cancel shows as cancelled, and a paid one as refund due", async () => {
  const n = "TLG-261228-203AAA";
  await place(n);
  await step(n, { action: "paid" });
  await ask(n, "cancel");
  const o = await order(n);
  assert.deepEqual([o.status, o.payment], ["cancelled", "refund-due"]);
  const pack = await step(n, { action: "packed" });
  assert.equal(pack.ok ? 200 : pack.status, 422);
  assert.ok((await step(n, { action: "refunded" })).ok);
  assert.equal((await order(n)).payment, "refunded");
});

test("a cancel after the parcel left is a warning, not a cancelled order", async () => {
  const n = "TLG-261228-204AAA";
  await place(n);
  await step(n, { action: "paid" });
  await step(n, { action: "shipped", courier: "Ravi" });
  await ask(n, "cancel");
  const o = await order(n);
  assert.equal(o.status, "shipped");
  assert.ok(o.customerCancelledAt);
});

test("a request that is not verified never changes the order", async () => {
  const n = "TLG-261228-205AAA";
  await place(n);
  await ask(n, "cancel", false);
  const o = await order(n);
  assert.deepEqual([o.status, o.customerCancelledAt, o.unverified.length], ["placed", null, 1]);
});

test("one damaged entry does not hide the other orders", async () => {
  await keepInInbox("order", "TLG-261228-206AAA", { broken: true });
  await place("TLG-261228-207AAA");
  await order("TLG-261228-207AAA");
  assert.equal((await readStaffOrders()).unreadable, 1);
});

test("customers are counted by mobile, without cancelled orders", async () => {
  const [a, b] = ["TLG-261228-208AAA", "TLG-261228-209AAA"];
  await place(a);
  await place(b);
  await step(a, { action: "paid" });
  await step(b, { action: "cancel" });
  const [c, ...rest] = customersFrom([await order(a), await order(b)]);
  assert.deepEqual([rest.length, c.orders, c.paid], [0, 1, 224]);
});

test("the tracking link shows the customer what staff have done", async () => {
  const n = "TLG-261228-212AAA";
  const token = await place(n);
  const fresh = await seen(token);
  assert.deepEqual([fresh.status, fresh.payment, fresh.history.length], ["placed", "pending", 1]);
  await step(n, { action: "paid" });
  await step(n, { action: "packed" });
  // A mistake taken back is not the customer's business
  await step(n, { action: "cancel" });
  await step(n, { action: "undo" });
  await step(n, { action: "shipped", courier: "Delhivery", awb: "AWB7" });
  const sent = await seen(token);
  assert.deepEqual([sent.status, sent.payment, sent.courier, sent.awb], ["shipped", "paid", "Delhivery", "AWB7"]);
  assert.deepEqual(sent.history.map((h) => h.text), ["Order placed, awaiting payment", "Payment received", "Packed", "Sent with Delhivery, tracking number AWB7"]);
});

test("an order that has left can't be cancelled by the customer; a packed one can", async () => {
  const [gone, here] = ["TLG-261228-213AAA", "TLG-261228-214AAA"];
  const [goneLink, hereLink] = [await place(gone), await place(here)];
  for (const n of [gone, here]) await step(n, { action: "paid" });
  await step(gone, { action: "shipped", courier: "Ravi" });
  await step(here, { action: "packed" });
  const refused = await send(sendRequest, { type: "cancel", token: goneLink });
  assert.equal(refused.status, 409);
  assert.match(((await refused.json()) as { error: string }).error, /already been sent/);
  assert.equal((await order(gone)).customerCancelledAt, null);
  assert.equal((await send(sendRequest, { type: "cancel", token: hereLink })).status, 200);
  const o = await seen(hereLink);
  assert.deepEqual([o.status, o.payment], ["cancelled", "refund-due"]);
  await step(gone, { action: "delivered" });
  assert.equal((await send(sendRequest, { type: "cancel", token: goneLink })).status, 409);
});

test("when the shop cancels, the customer reads who did it", async () => {
  const n = "TLG-261228-215AAA";
  const token = await place(n);
  await step(n, { action: "cancel" });
  const last = (await seen(token)).history.at(-1);
  assert.deepEqual([last?.text, last?.by], ["Cancelled by our team", "staff"]);
});

test("a payment made online on this device is not hidden by older news", () => {
  const paid = { at: AT, text: "Payment received (Razorpay pay_1)", by: "customer" as const };
  const mine = { status: "placed", payment: "paid", history: [{ at: AT, text: "Order placed", by: "customer" }, paid], returnRequest: null } as unknown as Parameters<typeof withNews>[0];
  const news: OrderNews = { changed: true, status: "cancelled", payment: "pending", courier: "", awb: "", history: [], returnRequest: null };
  const o = withNews(mine, news);
  assert.deepEqual([o.payment, o.history.length], ["refund-due", 2]);
  assert.equal(withNews(mine, { ...news, changed: false }), mine);
});

test("only signed-in staff can read or change orders", async () => {
  const n = "TLG-261228-210AAA";
  await place(n);
  const request = (cookie: string | undefined, body?: unknown) =>
    Object.assign(new Request("http://localhost/api/staff/orders", body === undefined ? {} : { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }), {
      cookies: { get: (name: string) => (name === STAFF_COOKIE && cookie ? { value: cookie } : undefined) },
    }) as unknown as NextRequest;
  const paid = { number: n, rev: 0, action: "paid" };
  for (const cookie of [undefined, "1999999999999.forged"]) {
    const read = await GET(request(cookie));
    assert.equal(read.status, 401);
    assert.ok(!(await read.text()).includes(PHONE));
    assert.equal((await POST(request(cookie, paid))).status, 401);
  }
  assert.equal((await order(n)).payment, "pending");
  const staff = staffSession()!;
  assert.equal((await GET(request(staff))).status, 200);
  for (const bad of ["not json", "null", {}, { ...paid, action: "delete" }, { ...paid, rev: "0" }, { ...paid, rev: -1 }]) {
    assert.equal((await POST(request(staff, bad))).status, 400, JSON.stringify(bad));
  }
  assert.equal((await POST(request(staff, { ...paid, number: "TLG-261228-999ZZZ" }))).status, 404);
  assert.equal((await POST(request(staff, paid))).status, 200);
  assert.equal((await order(n)).payment, "paid");
});

test("in Supabase a change is saved only over the version staff saw", async () => {
  const n = "TLG-261228-211AAA";
  await place(n);
  const [row] = (await readInbox("order", 500)).rows.filter((r) => r.ref === n);
  const kept = structuredClone(row.payload) as Record<string, unknown>;
  process.env.SUPABASE_URL = "https://abcdefgh.supabase.co";
  process.env.SUPABASE_SECRET_KEY = "sb_secret_test_only_0123456789";
  const writes: URL[] = [];
  let taken = false;
  globalThis.fetch = (async (input: string, init?: RequestInit) => {
    const url = new URL(input);
    if (init?.method === "PATCH") {
      writes.push(url);
      if (taken) return Response.json([]);
      Object.assign(kept, (JSON.parse(String(init.body)) as { payload: object }).payload);
      return Response.json([{ ref: n }]);
    }
    return Response.json(url.searchParams.get("kind") === "eq.order" ? [{ ref: n, created_at: AT, payload: kept }] : []);
  }) as typeof fetch;
  assert.ok((await changeStaffOrder(n, 0, { action: "paid" })).ok);
  assert.ok((await changeStaffOrder(n, 1, { action: "packed" })).ok);
  assert.deepEqual(writes.map((u) => [u.searchParams.get("kind"), u.searchParams.get("ref"), u.searchParams.get("payload->staff->>rev")]), [["eq.order", `eq.${n}`, "is.null"], ["eq.order", `eq.${n}`, "eq.1"]]);
  taken = true;
  const late = await changeStaffOrder(n, 2, { action: "cancel" });
  assert.equal(late.ok ? 200 : late.status, 409);
  // The database being down is said, never shown as "no orders"
  delete process.env.REVIEWS_STORE;
  globalThis.fetch = (async () => new Response("", { status: 500 })) as typeof fetch;
  assert.equal((await readStaffOrders()).connected, false);
});
