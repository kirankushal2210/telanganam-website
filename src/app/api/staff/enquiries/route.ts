import type { NextRequest } from "next/server";
import { staffAllowed } from "@/lib/staff";
import { ENQUIRY_STATUSES, type EnquiryChange } from "@/lib/staff-enquiries";
import { changeStaffEnquiry, readStaffEnquiries } from "@/lib/staff-enquiries-server";

/* Admin > Events & Catering (staff only).
   GET                                         → every enquiry, newest first
   POST { ref, rev, status | quote | note }    → saves one change */

const NO_STORE = { "Cache-Control": "no-store" };
const answer = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });
const signIn = () => answer({ ok: false, error: "Staff sign-in needed." }, 401);

export async function GET(request: NextRequest) {
  if (staffAllowed(request) !== true) return signIn();
  try {
    return answer({ ok: true, ...(await readStaffEnquiries()) });
  } catch (e) {
    console.error("[staff-enquiries] read failed", e instanceof Error ? e.message : e);
    return answer({ ok: false, error: "The enquiries could not be read." }, 503);
  }
}

function changeFrom(b: Record<string, unknown>): EnquiryChange | null {
  const status = ENQUIRY_STATUSES.find((s) => s === b.status);
  if (status) return { status };
  if (typeof b.quote === "number") return { quote: b.quote };
  if (typeof b.note === "string") return { note: b.note };
  return null;
}

export async function POST(request: NextRequest) {
  if (staffAllowed(request) !== true) return signIn();
  let b: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse((await request.text()).slice(0, 8000));
    if (parsed && typeof parsed === "object") b = parsed as Record<string, unknown>;
  } catch {}
  const ref = typeof b.ref === "string" ? b.ref.trim().slice(0, 40).toUpperCase() : "";
  const change = changeFrom(b);
  if (!ref || !change || !Number.isInteger(b.rev) || (b.rev as number) < 0) {
    return answer({ ok: false, error: "Not a valid change." }, 400);
  }
  const saved = await changeStaffEnquiry(ref, b.rev as number, change);
  if (!saved.ok) return answer({ ok: false, error: saved.error }, saved.status);
  return answer({ ok: true });
}
