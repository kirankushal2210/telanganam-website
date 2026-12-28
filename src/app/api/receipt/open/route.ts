import type { NextRequest } from "next/server";
import { findInInbox } from "@/lib/inbox";
import { orderRequestRef } from "@/lib/order-request";
import { receiptSecret, unseal } from "@/lib/receipt-server";
import { clientKey, rateLimiter } from "@/lib/rate-limit";

/* Opens a sealed order tracking link (see lib/receipt.ts). A link that was
   changed in any way, or not made by this server, does not open. If the
   customer has cancelled the order (lib/order-request.ts), on any device,
   the answer says when, so the link shows it as cancelled everywhere. */

const tooMany = rateLimiter(60, 10 * 60 * 1000);
const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  const secret = receiptSecret();
  if (!secret) {
    return Response.json({ ok: false, error: "Tracking links are not set up on the server yet." }, { status: 503, headers: NO_STORE });
  }
  if (tooMany(clientKey(request))) {
    return Response.json({ ok: false, error: "Too many tries from this connection. Please wait a few minutes." }, { status: 429, headers: { ...NO_STORE, "Retry-After": "600" } });
  }
  const raw = await request.text();
  let token = "";
  try {
    const body = JSON.parse(raw.slice(0, 8000)) as { token?: unknown };
    token = typeof body.token === "string" ? body.token : "";
  } catch {}
  const receipt = token ? unseal(token, secret) : null;
  if (!receipt) {
    return Response.json(
      { ok: false, error: "This tracking link is not valid. Copy the whole link from your confirmation page or WhatsApp message." },
      { status: 404, headers: NO_STORE },
    );
  }
  const cancel = await findInInbox("request", orderRequestRef(receipt.number, "cancel"));
  return Response.json(
    { ok: true, receipt, ...(cancel ? { cancelRequestedAt: cancel.createdAt } : {}) },
    { headers: NO_STORE },
  );
}
