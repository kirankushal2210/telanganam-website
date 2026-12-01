import type { NextRequest } from "next/server";
import { checkEnquiry, enquiryRef } from "@/lib/enquiry-rules";

/* Booking enquiries (POST /api/enquiry). The server checks every field with
   the same rules as the form, gives the enquiry its reference number and
   writes it to the server log, so an enquiry is on record even if the
   visitor's browser is cleared. Bots that fill the hidden field get an
   ordinary-looking answer and nothing is recorded. Until the shared
   database is connected, staff see enquiries in Admin > Enquiries on the
   device the form was sent from, and in the server log. */

const MAX_BODY = 8_000;
// At most this many enquiries per connection in the window below
const LIMIT = 8;
const WINDOW_MS = 10 * 60 * 1000;
const recent = new Map<string, number[]>();

function tooMany(key: string, now: number): boolean {
  const hits = (recent.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= LIMIT) {
    recent.set(key, hits);
    return true;
  }
  hits.push(now);
  recent.set(key, hits);
  // Keep the map small on a long-running server
  if (recent.size > 5000) {
    for (const [k, v] of recent) if (v.every((t) => now - t >= WINDOW_MS)) recent.delete(k);
  }
  return false;
}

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

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (tooMany(ip, Date.now())) {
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
  return Response.json({ ok: true, ref }, { headers: NO_STORE });
}
