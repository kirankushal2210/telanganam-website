import { NextResponse, type NextRequest } from "next/server";
import { STAFF_COOKIE, STAFF_HOURS, checkStaffKey, staffKey, staffSession } from "@/lib/staff";

/* Staff sign-in and sign-out (the form at /staff).
   POST { key }  → sets the signed session cookie
   DELETE        → clears it */

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  if (!staffKey()) {
    return NextResponse.json(
      { ok: false, error: "Staff sign-in is not set up yet. Add STAFF_ADMIN_KEY (16 characters or more) in Vercel and redeploy." },
      { status: 503, headers: NO_STORE },
    );
  }
  let key = "";
  try {
    const body = JSON.parse((await request.text()).slice(0, 1000)) as { key?: unknown };
    key = typeof body.key === "string" ? body.key.trim() : "";
  } catch {}
  const ok = checkStaffKey(key, request);
  if (ok !== true) {
    return NextResponse.json(
      { ok: false, error: ok === "locked" ? "Too many wrong keys. Wait ten minutes and try again." : "That staff key is not right." },
      { status: ok === "locked" ? 429 : 401, headers: NO_STORE },
    );
  }
  const res = NextResponse.json({ ok: true }, { headers: NO_STORE });
  res.cookies.set(STAFF_COOKIE, staffSession()!, {
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    path: "/",
    maxAge: STAFF_HOURS * 3600,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true }, { headers: NO_STORE });
  res.cookies.delete(STAFF_COOKIE);
  return res;
}
