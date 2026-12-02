import type { NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { kvBackend } from "@/lib/kv";
import { isEmail } from "@/lib/validate";
import { clientKey, rateLimiter } from "@/lib/rate-limit";

/* Newsletter sign-ups (footer form).
   POST { email, website }  → saves the address in the shared store (set
                              nl:subscribers; nl:joined hash holds when).
                              "website" is a hidden field only bots fill.
   GET  (x-staff-key)       → the list, for staff.
   With no store connected the address is written to the server log, so a
   sign-up is never lost silently. */

const NO_STORE = { "Cache-Control": "no-store" };
const tooMany = rateLimiter(10, 10 * 60 * 1000);

export async function POST(request: NextRequest) {
  if (tooMany(clientKey(request))) {
    return Response.json({ ok: false, error: "Too many tries. Please wait a few minutes." }, { status: 429, headers: NO_STORE });
  }
  let b: Record<string, unknown> = {};
  try {
    b = JSON.parse((await request.text()).slice(0, 2000)) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Not valid JSON." }, { status: 400, headers: NO_STORE });
  }
  // Hidden field filled in: a bot. Answer normally, record nothing.
  if (typeof b.website === "string" && b.website.trim()) {
    return Response.json({ ok: true, status: "joined" }, { headers: NO_STORE });
  }
  const email = String(b.email ?? "").trim().toLowerCase().slice(0, 120);
  if (!isEmail(email)) {
    return Response.json({ ok: false, error: "Enter a valid email address." }, { status: 422, headers: NO_STORE });
  }
  const db = kvBackend();
  if (!db) {
    console.info("newsletter sign-up (no store connected)", { email, at: new Date().toISOString() });
    return Response.json({ ok: true, status: "joined" }, { headers: NO_STORE });
  }
  try {
    const [added] = await db.run([["SADD", "nl:subscribers", email]]);
    if (Number(added) === 1) await db.run([["HSET", "nl:joined", email, new Date().toISOString()]]);
    return Response.json({ ok: true, status: Number(added) === 1 ? "joined" : "already" }, { headers: NO_STORE });
  } catch (e) {
    console.error("newsletter store failed", e instanceof Error ? e.message : e, { email });
    return Response.json({ ok: false, error: "We couldn't save that right now. Please try again in a moment." }, { status: 503, headers: NO_STORE });
  }
}

function staffAllowed(request: NextRequest): boolean {
  const key = process.env.STAFF_ADMIN_KEY || process.env.REVIEWS_ADMIN_KEY || "";
  const sent = request.headers.get("x-staff-key") ?? "";
  if (key.length < 16) return false;
  const a = Buffer.from(sent);
  const c = Buffer.from(key);
  return a.length === c.length && timingSafeEqual(a, c);
}

export async function GET(request: NextRequest) {
  if (!staffAllowed(request)) {
    return Response.json({ ok: false, error: "Staff key needed." }, { status: 401, headers: NO_STORE });
  }
  const db = kvBackend();
  if (!db) return Response.json({ ok: true, connected: false, subscribers: [] }, { headers: NO_STORE });
  const [emails] = await db.run([["SMEMBERS", "nl:subscribers"]]);
  const list = ((emails as string[]) ?? []).sort();
  const [joined] = list.length ? await db.run([["HMGET", "nl:joined", ...list]]) : [[]];
  return Response.json(
    { ok: true, connected: true, subscribers: list.map((email, i) => ({ email, joinedAt: (joined as (string | null)[])[i] ?? null })) },
    { headers: NO_STORE },
  );
}
