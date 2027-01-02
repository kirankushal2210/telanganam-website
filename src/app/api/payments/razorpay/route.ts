import type { NextRequest } from "next/server";
import { quoteOrder, type QuoteInput } from "@/lib/pricing";
import { createRazorpayOrder, razorpayKeys } from "@/lib/payments/razorpay";
import { currentShelf } from "@/lib/shelf-server";
import { orderToPay } from "@/lib/staff-orders-server";
import { clientKey, rateLimiter } from "@/lib/rate-limit";

/* Online payment (Razorpay).
   GET  → whether it is switched on, and the public key id
   POST → a Razorpay order for an order being paid. The amount is the one the
          server checked and saved when the order was placed; without a
          saved order the bag is re-priced from the catalogue. Never the
          browser's own amount. Body: order number, lines, pincode, state,
          couponCode, expectedTotal. */

const NO_STORE = { "Cache-Control": "no-store" };
const tooMany = rateLimiter(300, 10 * 60 * 1000);

export async function GET() {
  const keys = razorpayKeys();
  return Response.json(keys ? { enabled: true, keyId: keys.keyId } : { enabled: false }, { headers: NO_STORE });
}

export async function POST(request: NextRequest) {
  const keys = razorpayKeys();
  if (!keys) {
    return Response.json({ ok: false, error: "Online payment is not switched on yet." }, { status: 503, headers: NO_STORE });
  }
  if (tooMany(clientKey(request))) {
    return Response.json({ ok: false, error: "Too many payment attempts from this connection. Please wait a few minutes." }, { status: 429, headers: { ...NO_STORE, "Retry-After": "600" } });
  }
  const raw = await request.text();
  let b: Record<string, unknown> = {};
  try {
    b = JSON.parse(raw.slice(0, 16_000)) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Not valid JSON." }, { status: 400, headers: NO_STORE });
  }
  const number = String(b.number ?? "").toUpperCase();
  if (!/^TLG-\d{6}-\d{3,}[A-Z0-9]{0,6}$/.test(number)) {
    return Response.json({ ok: false, error: "Not a Telangaanam order number." }, { status: 422, headers: NO_STORE });
  }
  const input: QuoteInput = {
    lines: Array.isArray(b.lines)
      ? (b.lines as Record<string, unknown>[]).map((l) => ({ variantId: String(l?.variantId ?? ""), qty: Number(l?.qty) }))
      : [],
    pincode: String(b.pincode ?? ""),
    state: typeof b.state === "string" ? b.state.slice(0, 60) : undefined,
    country: typeof b.country === "string" ? b.country.slice(0, 2) : undefined,
    couponCode: typeof b.couponCode === "string" ? b.couponCode.slice(0, 30) : undefined,
  };
  const saved = await orderToPay(number);
  if (saved?.cancelled) return Response.json({ ok: false, error: "This order is cancelled." }, { status: 409, headers: NO_STORE });
  if (saved && saved.payment !== "pending") return Response.json({ ok: false, error: "This order is already paid." }, { status: 409, headers: NO_STORE });
  const start = async (total: number) => {
    const created = await createRazorpayOrder({ amountPaise: Math.round(total * 100), receipt: number, notes: { order: number } }, keys);
    if (!created.ok) return Response.json({ ok: false, error: created.error }, { status: 502, headers: NO_STORE });
    return Response.json({ ok: true, rzpOrderId: created.id, amount: Math.round(total * 100), keyId: keys.keyId }, { headers: NO_STORE });
  };
  if (saved?.verified) return start(saved.total);
  // A product hidden after the order was placed can still be paid for
  const prices = await currentShelf().then((s) => s.prices, () => null);
  if (!prices) return Response.json({ ok: false, error: "Payment could not start just now. Please try again in a minute." }, { status: 503, headers: NO_STORE });
  const quote = quoteOrder(input, undefined, { prices, hidden: [] });
  if (!quote.ok) {
    // Admin-made coupons are not on the server yet
    return Response.json({ ok: false, error: `${quote.error} Please choose another way to pay.` }, { status: 422, headers: NO_STORE });
  }
  const expected = Number(b.expectedTotal);
  if (Number.isFinite(expected) && Math.abs(expected - quote.total) >= 0.01) {
    return Response.json(
      { ok: false, error: "This order's price has changed since it was placed, or it used a coupon the payment server cannot see. Please check your bag and try again." },
      { status: 409, headers: NO_STORE },
    );
  }
  return start(quote.total);
}
