import type { NextRequest } from "next/server";
import { asRazorpayOrder, verifyWebhookSignature } from "@/lib/payments/razorpay";
import { recordOnlinePayment } from "@/lib/staff-orders-server";

/* Razorpay tells the shop itself that an order is paid, so a payment counts
   even when the customer closes the page too soon. Set up in Razorpay:
   Account & Settings > Webhooks, this address, the event order.paid, and the
   same secret as RAZORPAY_WEBHOOK_SECRET in Vercel. An answer other than 2xx
   asks Razorpay to send the message again. */

const NO_STORE = { "Cache-Control": "no-store" };
const answer = (ok: boolean, status: number) => Response.json({ ok }, { status, headers: NO_STORE });
const MAX_BODY = 64_000;

export async function POST(request: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
  if (secret.length < 16) return answer(false, 503);
  const raw = await request.text();
  if (raw.length > MAX_BODY) return answer(false, 413);
  if (!verifyWebhookSignature(raw, request.headers.get("x-razorpay-signature") ?? "", secret)) return answer(false, 401);

  let message: { event?: string; payload?: { order?: { entity?: unknown }; payment?: { entity?: { id?: unknown } } } };
  try {
    message = JSON.parse(raw) as typeof message;
  } catch {
    return answer(false, 400);
  }
  if (message?.event !== "order.paid") return answer(true, 200);
  const order = asRazorpayOrder(message.payload?.order?.entity);
  const paymentId = message.payload?.payment?.entity?.id;
  // Something else sold with the same Razorpay account is not ours to record
  if (!order || !/^TLG-/.test(order.receipt) || typeof paymentId !== "string" || !/^pay_[A-Za-z0-9]+$/.test(paymentId)) return answer(true, 200);

  const saved = await recordOnlinePayment(order.receipt, { paymentId, amount: order.amount, amountPaid: order.amount_paid, currency: order.currency });
  if (saved === "failed") {
    console.error("[payments] webhook could not save", order.receipt, paymentId);
    return answer(false, 503);
  }
  // Sending it again would not help: a person has to look at it
  if (saved === "mismatch") console.error("[payments] amount does not match the order", order.receipt, paymentId, order.amount_paid);
  return answer(true, 200);
}
