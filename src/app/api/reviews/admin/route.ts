import type { NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { decideReview, pendingReviews, reviewStoreConnected } from "@/lib/review-store";
import { clientKey, rateLimiter } from "@/lib/rate-limit";

/* Staff approval of reviews (Admin > Reviews). The admin pages have no login
   yet, so this needs the staff key set as REVIEWS_ADMIN_KEY on the server.
   GET  lists reviews waiting for approval
   POST { id, action: "approve" | "reject", reply? } */

const NO_STORE = { "Cache-Control": "no-store" };
const tooManyFails = rateLimiter(10, 10 * 60 * 1000);

function allowed(request: NextRequest): boolean | "locked" {
  const key = process.env.REVIEWS_ADMIN_KEY ?? "";
  const sent = request.headers.get("x-staff-key") ?? "";
  if (key.length < 16) return false;
  const a = Buffer.from(sent);
  const b = Buffer.from(key);
  const ok = a.length === b.length && timingSafeEqual(a, b);
  if (!ok && tooManyFails(clientKey(request))) return "locked";
  return ok;
}

function refuse(state: false | "locked") {
  return Response.json(
    {
      ok: false,
      error:
        state === "locked"
          ? "Too many wrong keys. Wait ten minutes and try again."
          : process.env.REVIEWS_ADMIN_KEY
            ? "That staff key is not right."
            : "Review approval is not set up on the server yet (REVIEWS_ADMIN_KEY).",
    },
    { status: state === "locked" ? 429 : 401, headers: NO_STORE },
  );
}

export async function GET(request: NextRequest) {
  const ok = allowed(request);
  if (ok !== true) return refuse(ok);
  try {
    return Response.json({ ok: true, connected: reviewStoreConnected(), reviews: await pendingReviews() }, { headers: NO_STORE });
  } catch (e) {
    console.error("[reviews] admin read failed", e);
    return Response.json({ ok: false, error: "Reviews could not be loaded." }, { status: 503, headers: NO_STORE });
  }
}

export async function POST(request: NextRequest) {
  const ok = allowed(request);
  if (ok !== true) return refuse(ok);
  let body: { id?: unknown; action?: unknown; reply?: unknown } = {};
  try {
    body = JSON.parse((await request.text()).slice(0, 4000));
  } catch {}
  const id = typeof body.id === "string" ? body.id : "";
  const action = body.action === "approve" || body.action === "reject" ? body.action : null;
  const reply = typeof body.reply === "string" ? body.reply.trim().slice(0, 1000) : "";
  if (!id || !action) {
    return Response.json({ ok: false, error: "Choose approve or reject." }, { status: 400, headers: NO_STORE });
  }
  const review = await decideReview(id, action, reply);
  if (!review) return Response.json({ ok: false, error: "Review not found." }, { status: 404, headers: NO_STORE });
  console.info("[review]", JSON.stringify({ id, decided: review.status, reply: Boolean(reply) }));
  return Response.json({ ok: true, review }, { headers: NO_STORE });
}
