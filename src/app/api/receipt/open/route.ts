import type { NextRequest } from "next/server";
import { receiptSecret, unseal } from "@/lib/receipt-server";
import { clientKey, rateLimiter } from "@/lib/rate-limit";
import { newsForCustomer } from "@/lib/staff-orders-server";

/* Opens a sealed order tracking link (see lib/receipt.ts). A link that was
   changed in any way, or not made by this server, does not open. The
   answer also has the order's news: what staff have done in Admin and
   whether the customer cancelled, on any device. */

const tooMany = rateLimiter(600, 10 * 60 * 1000);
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
  return Response.json({ ok: true, receipt, news: await newsForCustomer(receipt.number) }, { headers: NO_STORE });
}
