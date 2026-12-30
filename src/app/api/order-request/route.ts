import type { NextRequest } from "next/server";
import { alertShop, requestAlert } from "@/lib/alerts";
import { keepInInbox } from "@/lib/inbox";
import { orderRequestKey } from "@/lib/order-request";
import { checkOrderRequest } from "@/lib/order-request-server";
import { clientKey, rateLimiter } from "@/lib/rate-limit";
import { receiptSecret } from "@/lib/receipt-server";
import { returnStock } from "@/lib/stock-server";
import { hasShipped } from "@/lib/staff-orders-server";

/* A customer cancels an order or asks to return a handloom (POST
   /api/order-request, see lib/order-request.ts). The server checks which
   order it is for, writes the request to the server log and keeps it in the
   shop's inbox beside the order. Only when the inbox has it does the tracking
   page tell the customer it is done; otherwise they are asked to try again. */

const MAX_BODY = 8_000;
// At most 10 requests per connection in 10 minutes
const tooMany = rateLimiter(60, 10 * 60 * 1000);
const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  const secret = receiptSecret();
  if (!secret) {
    return Response.json({ ok: false, error: "Order requests are not set up on the server yet." }, { status: 503, headers: NO_STORE });
  }
  const raw = await request.text();
  if (raw.length > MAX_BODY) {
    return Response.json({ ok: false, error: "The request is too long." }, { status: 413, headers: NO_STORE });
  }
  if (tooMany(clientKey(request))) {
    return Response.json(
      { ok: false, error: "Too many requests from this connection. Please wait a few minutes." },
      { status: 429, headers: { ...NO_STORE, "Retry-After": "600" } },
    );
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false, error: "Not valid JSON." }, { status: 400, headers: NO_STORE });
  }
  const checked = checkOrderRequest(body, secret);
  if (!checked.ok) {
    return Response.json({ ok: false, error: checked.error }, { status: checked.status, headers: NO_STORE });
  }
  const v = checked.value;
  // Only told to someone holding the order's link: for a bare order number
  // staff decide, and the answer gives nothing away
  if (v.type === "cancel" && v.verified && (await hasShipped(v.number))) {
    return Response.json(
      { ok: false, error: "This order has already been sent, so it can't be cancelled." },
      { status: 409, headers: NO_STORE },
    );
  }
  console.info("[order-request]", JSON.stringify(v));
  if (!(await keepInInbox("request", orderRequestKey(v), v))) {
    console.error("[order-request] not kept in the inbox", v.number, v.type);
    return Response.json({ ok: false, error: "The request could not be saved." }, { status: 503, headers: NO_STORE });
  }
  // The packs can be sold again. A bare order number only asks staff to look.
  if (v.type === "cancel" && v.verified) await returnStock(v.number);
  alertShop(requestAlert(v, orderRequestKey(v)));
  return Response.json({ ok: true }, { headers: NO_STORE });
}
