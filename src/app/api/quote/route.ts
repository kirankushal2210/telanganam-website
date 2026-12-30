import type { NextRequest } from "next/server";
import { quoteOrder, type QuoteInput, type Shelf } from "@/lib/pricing";
import { currentShelf } from "@/lib/shelf-server";

/* Server price check for checkout: the bag is re-priced from the catalogue
   and staff's price changes, with the coupon and delivery charge, and the GST split worked
   out. Only variant ids, quantities, PIN, state and coupon code are sent; no
   name, phone or address. Nothing is stored. */

const MAX_BODY = 16_000;

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) {
    return Response.json({ ok: false, error: "Request too large." }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false, error: "Not valid JSON." }, { status: 400 });
  }
  const b = (body ?? {}) as Partial<QuoteInput>;
  const input: QuoteInput = {
    lines: Array.isArray(b.lines)
      ? b.lines.map((l) => ({ variantId: String(l?.variantId ?? ""), qty: Number(l?.qty) }))
      : [],
    pincode: String(b.pincode ?? ""),
    state: typeof b.state === "string" ? b.state.slice(0, 60) : undefined,
    country: typeof b.country === "string" ? b.country.slice(0, 2) : undefined,
    couponCode: typeof b.couponCode === "string" ? b.couponCode.slice(0, 30) : undefined,
  };
  let shelf: Shelf;
  try {
    shelf = await currentShelf();
  } catch {
    // Checkout goes on without the check and says so on the order
    return Response.json({ ok: false, error: "Prices could not be checked just now." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const result = quoteOrder(input, undefined, shelf);
  return Response.json(result, {
    status: result.ok ? 200 : 422,
    headers: { "Cache-Control": "no-store" },
  });
}
