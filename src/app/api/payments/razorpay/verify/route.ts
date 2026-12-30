import type { NextRequest } from "next/server";
import { razorpayKeys, verifyPaymentSignature } from "@/lib/payments/razorpay";
import { clientKey, rateLimiter } from "@/lib/rate-limit";

/* Checks a finished Razorpay payment: the signature proves Razorpay, not
   the browser, says this payment belongs to this Razorpay order. The order
   is then marked paid in the shop (in the browser's copy until the database
   is connected; then here). */

const NO_STORE = { "Cache-Control": "no-store" };
const tooMany = rateLimiter(300, 10 * 60 * 1000);

export async function POST(request: NextRequest) {
  const keys = razorpayKeys();
  if (!keys) {
    return Response.json({ ok: false, error: "Online payment is not switched on yet." }, { status: 503, headers: NO_STORE });
  }
  if (tooMany(clientKey(request))) {
    return Response.json({ ok: false, error: "Too many tries from this connection." }, { status: 429, headers: NO_STORE });
  }
  let b: Record<string, unknown> = {};
  try {
    b = JSON.parse((await request.text()).slice(0, 4000)) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Not valid JSON." }, { status: 400, headers: NO_STORE });
  }
  const number = String(b.number ?? "").toUpperCase();
  const orderId = String(b.razorpay_order_id ?? "");
  const paymentId = String(b.razorpay_payment_id ?? "");
  const signature = String(b.razorpay_signature ?? "");
  const ok =
    /^order_[A-Za-z0-9]+$/.test(orderId) &&
    /^pay_[A-Za-z0-9]+$/.test(paymentId) &&
    verifyPaymentSignature({ orderId, paymentId, signature }, keys.keySecret);
  if (!ok) {
    console.warn("payment signature rejected", { number, orderId, paymentId });
    return Response.json({ ok: false, error: "The payment could not be confirmed." }, { status: 400, headers: NO_STORE });
  }
  // Until orders live in the database this is the server's record of the payment
  console.info("payment verified", { number, orderId, paymentId });
  return Response.json({ ok: true }, { headers: NO_STORE });
}
