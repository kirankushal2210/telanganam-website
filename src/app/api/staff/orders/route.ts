import type { NextRequest } from "next/server";
import { staffAllowed } from "@/lib/staff";
import { ORDER_ACTIONS, type OrderAction } from "@/lib/staff-orders";
import { changeStaffOrder, readStaffOrders } from "@/lib/staff-orders-server";

/* Admin > Orders (staff only).
   GET                                        → every order, newest first
   POST { number, rev, action, courier, awb } → moves one order along */

const NO_STORE = { "Cache-Control": "no-store" };
const answer = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });
const signIn = () => answer({ ok: false, error: "Staff sign-in needed." }, 401);

export async function GET(request: NextRequest) {
  if (staffAllowed(request) !== true) return signIn();
  try {
    return answer({ ok: true, ...(await readStaffOrders()) });
  } catch (e) {
    console.error("[staff-orders] read failed", e instanceof Error ? e.message : e);
    return answer({ ok: false, error: "The orders could not be read." }, 503);
  }
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: NextRequest) {
  if (staffAllowed(request) !== true) return signIn();
  let b: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse((await request.text()).slice(0, 2000));
    if (parsed && typeof parsed === "object") b = parsed as Record<string, unknown>;
  } catch {}
  const number = str(b.number, 40).toUpperCase();
  const action = ORDER_ACTIONS.find((a): a is OrderAction => a === b.action);
  if (!number || !action || !Number.isInteger(b.rev) || (b.rev as number) < 0) {
    return answer({ ok: false, error: "Not a valid change." }, 400);
  }
  const saved = await changeStaffOrder(number, b.rev as number, { action, courier: str(b.courier, 60), awb: str(b.awb, 60) });
  if (!saved.ok) return answer({ ok: false, error: saved.error }, saved.status);
  console.info("[staff-orders]", number, action);
  return answer({ ok: true });
}
