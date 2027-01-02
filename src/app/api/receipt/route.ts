import type { NextRequest } from "next/server";
import { checkReceiptRequest, receiptSecret, seal } from "@/lib/receipt-server";
import { alertShop, orderAlert } from "@/lib/alerts";
import { razorpayKeys } from "@/lib/payments/razorpay";
import { saveOrder } from "@/lib/staff-orders-server";
import { currentShelf } from "@/lib/shelf-server";
import { shopOpen } from "@/lib/shop-open";
import { shortNow, shortText, takeStock } from "@/lib/stock-server";
import { clientKey, rateLimiter } from "@/lib/rate-limit";

/* Seals a just-placed order into a tracking link (see lib/receipt.ts). The
   server checks the order, prices it again from the catalogue, takes its
   packs out of stock (or says what is sold out, and nothing is placed), records the
   order in the server log and the shop's inbox (lib/inbox.ts), and returns
   the sealed token.
   An order to be paid online is only held here: it is placed, its packs are
   taken and staff hear of it once the money arrives (recordOnlinePayment). */

const MAX_BODY = 32_000;
const tooMany = rateLimiter(1000, 10 * 60 * 1000);
const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  if (!shopOpen()) {
    return Response.json({ ok: false, closed: true, error: "We are opening soon and not taking orders yet." }, { status: 403, headers: NO_STORE });
  }
  const secret = receiptSecret();
  if (!secret) {
    return Response.json({ ok: false, error: "Tracking links are not set up on the server yet." }, { status: 503, headers: NO_STORE });
  }
  const raw = await request.text();
  if (raw.length > MAX_BODY) {
    return Response.json({ ok: false, error: "The order is too large." }, { status: 413, headers: NO_STORE });
  }
  if (tooMany(clientKey(request))) {
    return Response.json({ ok: false, error: "Too many orders from this connection. Please wait a few minutes." }, { status: 429, headers: { ...NO_STORE, "Retry-After": "600" } });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false, error: "Not valid JSON." }, { status: 400, headers: NO_STORE });
  }
  const checked = checkReceiptRequest(body, undefined, await currentShelf().catch(() => null));
  if (!checked.ok) {
    return Response.json({ ok: false, error: checked.error }, { status: 422, headers: NO_STORE });
  }
  const p = checked.payload;
  const held = p.payBy === "online";
  if (held && !razorpayKeys()) {
    return Response.json({ ok: false, error: "Online payment isn't available right now. Please choose another way to pay." }, { status: 503, headers: NO_STORE });
  }
  const stock = held ? await shortNow(p.items) : await takeStock(p.number, p.items);
  if (!stock.ok) {
    return Response.json(
      { ok: false, error: `Not enough left. ${shortText(stock.short)}.`, short: stock.short },
      { status: 409, headers: NO_STORE },
    );
  }
  console.info(
    held ? "[order held for payment]" : "[order]",
    JSON.stringify({ number: p.number, createdAt: p.createdAt, total: p.total, check: p.check, serverTotal: p.serverTotal, customer: p.customer, items: p.items, couponCode: p.couponCode }),
  );
  const token = seal(p, secret);
  const saved = await saveOrder(p, token, held);
  if (saved.state === "paid") return Response.json({ ok: true, token: saved.token, check: p.check, paid: true }, { headers: NO_STORE });
  // Without it kept here, a payment would have no order to belong to
  if (saved.state === "failed" || (held && saved.state === "unsaved")) {
    return Response.json({ ok: false, error: "Your order isn't placed and nothing was charged: we couldn't save it just now. Please try again in a moment." }, { status: 503, headers: NO_STORE });
  }
  if (!held) alertShop(orderAlert(p, saved.state === "saved"));
  return Response.json({ ok: true, token, check: p.check }, { headers: NO_STORE });
}
