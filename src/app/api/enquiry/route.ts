import type { NextRequest } from "next/server";
import { alertShop, enquiryAlert } from "@/lib/alerts";
import { checkEnquiry, enquiryRef } from "@/lib/enquiry-rules";
import { keepInInbox } from "@/lib/inbox";
import { clientKey, rateLimiter } from "@/lib/rate-limit";

/* Booking enquiries (POST /api/enquiry). The server checks every field with
   the same rules as the form, gives the enquiry its reference number and
   writes it to the server log, so an enquiry is on record even if the
   visitor's browser is cleared. Bots that fill the hidden field get an
   ordinary-looking answer and nothing is recorded. A copy goes to the shop's
   inbox (lib/inbox.ts), which Admin > Enquiries reads on any device. */

const MAX_BODY = 8_000;
// At most 8 enquiries per connection in 10 minutes
const tooMany = rateLimiter(60, 10 * 60 * 1000);
const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) {
    return Response.json({ ok: false, errors: {}, error: "The enquiry is too long." }, { status: 413, headers: NO_STORE });
  }
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    body = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return Response.json({ ok: false, errors: {}, error: "Not valid JSON." }, { status: 400, headers: NO_STORE });
  }

  // Hidden field filled in: a bot. Answer normally, record nothing.
  if (typeof body.website === "string" && body.website.trim()) {
    return Response.json({ ok: true, ref: enquiryRef() }, { headers: NO_STORE });
  }

  if (tooMany(clientKey(request))) {
    return Response.json(
      { ok: false, errors: {}, error: "Too many enquiries from this connection. Please wait a few minutes and try again." },
      { status: 429, headers: { ...NO_STORE, "Retry-After": "600" } },
    );
  }

  const result = checkEnquiry(body);
  if (!result.ok) {
    return Response.json({ ok: false, errors: result.errors }, { status: 422, headers: NO_STORE });
  }

  const ref = enquiryRef();
  console.info(
    "[enquiry]",
    JSON.stringify({ ref, receivedAt: new Date().toISOString(), ...result.value }),
  );
  const saved = await keepInInbox("enquiry", ref, result.value);
  alertShop(enquiryAlert(ref, result.value, saved));
  return Response.json({ ok: true, ref }, { headers: NO_STORE });
}
