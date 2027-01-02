// Paying online, from the order to Admin: the amount asked for, the check
// after paying, and Razorpay's own message (webhook). Razorpay is pretend.
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import type { NextRequest } from "next/server";
import { POST as placeOrder } from "@/app/api/receipt/route";
import { POST as startPayment } from "@/app/api/payments/razorpay/route";
import { POST as verify } from "@/app/api/payments/razorpay/verify/route";
import { POST as webhook } from "@/app/api/payments/razorpay/webhook/route";
import { keepInInbox } from "@/lib/inbox";
import { orderRequestRef } from "@/lib/order-request";
import { paymentSignature } from "@/lib/payments/razorpay";
import { withNews, type OrderNews } from "@/lib/receipt";
import type { Order } from "@/lib/store/types";
import { changeStaffOrder, newsForCustomer, readStaffOrders } from "@/lib/staff-orders-server";
import { readStock, setStock } from "@/lib/stock-server";
import { payOptions } from "@/lib/payments/methods";

const CLEAR = ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN", "RESEND_API_KEY"];
const KEYS = { RAZORPAY_KEY_ID: "rzp_test_AbC123xyz", RAZORPAY_KEY_SECRET: "test_secret_0123456789abcdef", RAZORPAY_WEBHOOK_SECRET: "test_webhook_0123456789" };
const realFetch = globalThis.fetch;
// What the pretend Razorpay holds
let rzp: Record<string, { id: string; receipt: string; amount: number; amount_paid: number; currency: string }> = {};
let down = false;
beforeEach(() => {
  for (const name of CLEAR) delete process.env[name];
  Object.assign(process.env, KEYS, { REVIEWS_STORE: "memory", REVIEWS_ALLOW_MEMORY: "1", ORDER_RECEIPT_SECRET: "test-only-secret-0123456789-0123456789" });
  rzp = {};
  down = false;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    assert.ok(String(url).startsWith("https://api.razorpay.com/v1/orders"), `no other address is called: ${url}`);
    if (down) throw new Error("no connection");
    if (init?.method === "POST") {
      const b = JSON.parse(String(init.body)) as { amount: number; receipt: string; currency: string };
      const id = `order_${b.receipt.replace(/\W/g, "")}${Object.keys(rzp).length}`;
      rzp[id] = { id, receipt: b.receipt, amount: b.amount, amount_paid: 0, currency: b.currency };
      return Response.json(rzp[id]);
    }
    const o = rzp[String(url).split("/").pop()!];
    return o ? Response.json(o) : Response.json({}, { status: 404 });
  }) as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = realFetch;
  for (const k of Object.keys(KEYS)) delete process.env[k];
});

let ip = 0;
const post = (route: (r: NextRequest) => Promise<Response>, body: unknown, headers: Record<string, string> = {}) =>
  route(new Request("http://localhost/", { method: "POST", headers: { "x-forwarded-for": `10.9.0.${++ip}`, ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) }) as unknown as NextRequest);
const ITEMS = [{ variantId: "mutton-masala-100g", qty: 1, unitPrice: 145 }];
async function send(number: string, extra: object = {}, abroad = false) {
  const customer = { name: "Asha", phone: "9876543210", email: "", address: "House 1, Road 2", city: "Hyderabad", state: "Telangana", pincode: "500038", zone: "hyderabad", ...(abroad ? { country: "AE", phone: "+971501234567", pincode: "00000", zone: "international" } : {}) };
  const res = await post(placeOrder, { number, createdAt: new Date().toISOString(), customer, giftNote: "", items: ITEMS, couponCode: null, discount: 0, shipping: 79, total: 224, ...extra });
  return { status: res.status, ...((await res.json()) as { ok: boolean; token?: string; paid?: boolean; error?: string }) };
}
const place = async (number: string) => assert.equal((await send(number)).status, 200);
const listed = async (number: string) => (await readStaffOrders()).orders.find((o) => o.number === number);
const start = async (number: string, extra: object = {}) => {
  const res = await post(startPayment, { number, lines: ITEMS, pincode: "500038", state: "Telangana", expectedTotal: 224, ...extra });
  return { status: res.status, ...((await res.json()) as { ok: boolean; rzpOrderId: string; amount: number; error?: string }) };
};
const finish = (number: string, orderId: string, paymentId: string) =>
  post(verify, { number, razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: paymentSignature(orderId, paymentId, KEYS.RAZORPAY_KEY_SECRET) });
const tell = (orderId: string, paymentId: string, event = "order.paid", secret = KEYS.RAZORPAY_WEBHOOK_SECRET) => {
  const raw = JSON.stringify({ event, payload: { order: { entity: rzp[orderId] }, payment: { entity: { id: paymentId } } } });
  return post(webhook, raw, { "x-razorpay-signature": createHmac("sha256", secret).update(raw).digest("hex") });
};
const inAdmin = async (number: string) => {
  const o = (await readStaffOrders()).orders.find((x) => x.number === number);
  assert.ok(o);
  return o;
};
const pay = (id: string) => (rzp[id].amount_paid = rzp[id].amount);

test("the saved total is charged, whatever the browser says", async () => {
  await place("TLG-270102-101");
  const r = await start("TLG-270102-101", { lines: [], expectedTotal: 1 });
  assert.deepEqual([r.ok, r.amount, rzp[r.rzpOrderId].receipt], [true, 22400, "TLG-270102-101"]);
});

test("a finished payment shows as paid in Admin once, however often it is reported", async () => {
  await place("TLG-270102-102");
  const { rzpOrderId } = await start("TLG-270102-102");
  pay(rzpOrderId);
  assert.equal((await finish("TLG-270102-102", rzpOrderId, "pay_A1")).status, 200);
  assert.equal((await tell(rzpOrderId, "pay_A1")).status, 200);
  const o = await inAdmin("TLG-270102-102");
  assert.deepEqual([o.payment, o.canUndo, o.history.filter((h) => h.text.includes("pay_A1")).length], ["paid", false, 1]);
  const again = await start("TLG-270102-102");
  assert.deepEqual([again.status, again.error], [409, "This order is already paid."]);
});

test("the customer closed the page: Razorpay's message alone marks it paid", async () => {
  await place("TLG-270102-103");
  const { rzpOrderId } = await start("TLG-270102-103");
  pay(rzpOrderId);
  assert.equal((await tell(rzpOrderId, "pay_B1", "order.paid", "someone-else-0123456789")).status, 401);
  assert.equal((await inAdmin("TLG-270102-103")).payment, "pending");
  assert.equal((await tell(rzpOrderId, "pay_B1")).status, 200);
  assert.equal((await inAdmin("TLG-270102-103")).payment, "paid");
});

test("a payment for one order cannot pay for another, and a part payment does not count", async () => {
  await place("TLG-270102-104");
  await place("TLG-270102-105");
  const { rzpOrderId } = await start("TLG-270102-104");
  pay(rzpOrderId);
  assert.equal((await finish("TLG-270102-105", rzpOrderId, "pay_C1")).status, 400);
  rzp[rzpOrderId].amount_paid = 100;
  await finish("TLG-270102-104", rzpOrderId, "pay_C1");
  assert.deepEqual([(await inAdmin("TLG-270102-104")).payment, (await inAdmin("TLG-270102-105")).payment], ["pending", "pending"]);
});

test("Razorpay can't be reached after paying: the customer is told it worked, and the message later records it", async () => {
  await place("TLG-270102-106");
  const { rzpOrderId } = await start("TLG-270102-106");
  pay(rzpOrderId);
  down = true;
  assert.equal((await finish("TLG-270102-106", rzpOrderId, "pay_D1")).status, 200);
  assert.equal((await inAdmin("TLG-270102-106")).payment, "pending");
  assert.equal((await tell(rzpOrderId, "pay_D1")).status, 200);
  assert.equal((await inAdmin("TLG-270102-106")).payment, "paid");
});

test("a cancelled order can't be paid, and money that still arrives is a refund due", async () => {
  await place("TLG-270102-107");
  const { rzpOrderId } = await start("TLG-270102-107");
  assert.ok((await changeStaffOrder("TLG-270102-107", 0, { action: "cancel" })).ok);
  assert.equal((await start("TLG-270102-107")).status, 409);
  pay(rzpOrderId);
  await tell(rzpOrderId, "pay_E1");
  assert.equal((await inAdmin("TLG-270102-107")).payment, "refund-due");

  await place("TLG-270102-108");
  const second = await start("TLG-270102-108");
  await keepInInbox("request", orderRequestRef("TLG-270102-108", "cancel"), { type: "cancel", number: "TLG-270102-108", receivedAt: new Date().toISOString(), reason: "", verified: true, customer: { name: "Asha", phone: "9876543210" }, total: 224, items: [] });
  pay(second.rzpOrderId);
  await tell(second.rzpOrderId, "pay_E2");
  assert.equal((await inAdmin("TLG-270102-108")).payment, "refund-due");
});

test("an order the shop can't find is asked for again; other messages are ignored", async () => {
  rzp.order_x = { id: "order_x", receipt: "TLG-270102-999", amount: 100, amount_paid: 100, currency: "INR" };
  assert.equal((await tell("order_x", "pay_F1")).status, 503);
  rzp.order_y = { id: "order_y", receipt: "another-shop", amount: 100, amount_paid: 100, currency: "INR" };
  assert.equal((await tell("order_y", "pay_F2")).status, 200);
  assert.equal((await tell("order_x", "pay_F1", "payment.failed")).status, 200);
});

test("the customer's page shows the payment once, from both places", async () => {
  await place("TLG-270102-109");
  const { rzpOrderId } = await start("TLG-270102-109");
  pay(rzpOrderId);
  await tell(rzpOrderId, "pay_G1");
  const news = (await newsForCustomer("TLG-270102-109")) as OrderNews;
  const at = new Date().toISOString();
  const local = { status: "placed", payment: "paid", history: [{ at, text: "Order placed", by: "customer" }, { at, text: "Payment received (Razorpay pay_G1)", by: "staff" }], returnRequest: null } as unknown as Order;
  const shown = withNews(local, news);
  assert.deepEqual([shown.payment, shown.history.filter((h) => h.text.includes("pay_G1")).length], ["paid", 1]);
});

const ONLINE = { payBy: "online" };
const COD = { payBy: "cod" };
const left = async () => (await readStock()).counts["mutton-masala-100g"];

test("an order paid online is placed only once the money arrives", async () => {
  const n = "TLG-270102-201";
  assert.ok((await setStock("mutton-masala-100g", 5, null)).ok);
  assert.equal((await send(n, ONLINE)).ok, true);
  assert.deepEqual([await listed(n), await left()], [undefined, 5]);
  const { rzpOrderId } = await start(n);
  pay(rzpOrderId);
  assert.equal((await finish(n, rzpOrderId, "pay_H1")).status, 200);
  const o = await inAdmin(n);
  assert.deepEqual([o.payment, o.payBy, await left()], ["paid", "online", 4]);
  // Sent again after paying: still one order, and the customer is told it is paid
  const again = await send(n, ONLINE);
  assert.deepEqual([again.ok, again.paid, await left()], [true, true, 4]);
  assert.ok((await setStock("mutton-masala-100g", null, 4)).ok);
});

test("a customer who gives up online can pay cash on delivery: one order", async () => {
  const n = "TLG-270102-202";
  await send(n, ONLINE);
  const { rzpOrderId } = await start(n);
  assert.equal((await send(n, COD)).ok, true);
  assert.deepEqual([(await inAdmin(n)).payBy, (await inAdmin(n)).payment], ["cod", "pending"]);
  // The bank lets the first payment through after all
  pay(rzpOrderId);
  await tell(rzpOrderId, "pay_I1");
  assert.equal((await inAdmin(n)).payment, "paid");
  assert.equal((await readStaffOrders()).orders.filter((o) => o.number === n).length, 1);
});

test("sold out while paying: the order is placed and staff are warned, not the customer", async () => {
  const n = "TLG-270102-203";
  assert.ok((await setStock("mutton-masala-100g", 1, null)).ok);
  await send(n, ONLINE);
  const { rzpOrderId } = await start(n);
  assert.ok((await setStock("mutton-masala-100g", 0, 1)).ok);
  const late = await send("TLG-270102-204", ONLINE);
  assert.equal(late.status, 409);
  pay(rzpOrderId);
  await tell(rzpOrderId, "pay_J1");
  assert.ok((await inAdmin(n)).history.some((h) => h.text.startsWith("Check the stock")));
  assert.ok(!(await newsForCustomer(n))!.history.some((h) => h.text.startsWith("Check the stock")));
  assert.ok((await setStock("mutton-masala-100g", null, 0)).ok);
});

test("without Razorpay keys an online order is refused, and nothing is kept", async () => {
  delete process.env.RAZORPAY_KEY_ID;
  assert.equal((await send("TLG-270102-205", ONLINE)).status, 503);
});

test("cash on delivery is packed before it is paid, and marked paid after delivery", async () => {
  const n = "TLG-270102-206";
  await send(n, COD);
  const go = async (action: "packed" | "shipped" | "delivered" | "paid") => changeStaffOrder(n, (await inAdmin(n)).rev, { action, courier: "Delhivery" });
  assert.equal((await go("paid")).ok, false);
  for (const a of ["packed", "shipped", "delivered", "paid"] as const) assert.ok((await go(a)).ok, a);
  const o = await inAdmin(n);
  assert.deepEqual([o.status, o.payment, o.history.at(-1)?.text], ["delivered", "paid", "Cash received"]);
  const back = "TLG-270102-207";
  await send(back, COD);
  assert.ok((await changeStaffOrder(back, 0, { action: "shipped", courier: "Delhivery" })).ok);
  assert.ok((await changeStaffOrder(back, 1, { action: "cancel" })).ok);
  assert.deepEqual([(await inAdmin(back)).status, (await inAdmin(back)).payment], ["cancelled", "pending"]);
});

test("cash on delivery is for India only", async () => {
  assert.equal((await send("TLG-270102-208", COD, true)).status, 422);
  const ids = (online: boolean, abroad: boolean) => payOptions({ online, abroad, total: 500 }).map((o) => o.id);
  assert.deepEqual(ids(true, false), ["upi", "debit", "credit", "netbanking", "cod"]);
  assert.deepEqual(ids(true, true), ["debit", "credit"]);
  assert.deepEqual(ids(false, false), ["cod"]);
  assert.deepEqual(ids(false, true), []);
});
