import type { NextRequest } from "next/server";
import { staffAllowed } from "@/lib/staff";
import { readStock, setStock } from "@/lib/stock-server";

/* Stock counts in Admin > Products (staff only).
   GET                          → every count
   POST { variantId, qty, was } → sets one; qty null stops counting the size,
                                  was is the count staff were looking at */

const MOST = 100_000;
const NO_STORE = { "Cache-Control": "no-store" };
const answer = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });
const signIn = () => answer({ ok: false, error: "Staff sign-in needed." }, 401);
const isCount = (v: unknown): v is number | null => v === null || (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= MOST);

export async function GET(request: NextRequest) {
  if (staffAllowed(request) !== true) return signIn();
  try {
    return answer({ ok: true, ...(await readStock()) });
  } catch {
    return answer({ ok: false, error: "The stock could not be read." }, 503);
  }
}

export async function POST(request: NextRequest) {
  if (staffAllowed(request) !== true) return signIn();
  let b: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse((await request.text()).slice(0, 1000));
    if (parsed && typeof parsed === "object") b = parsed as Record<string, unknown>;
  } catch {}
  if (typeof b.variantId !== "string" || !isCount(b.qty) || !isCount(b.was)) {
    return answer({ ok: false, error: "Enter a whole number, 0 or more." }, 400);
  }
  const saved = await setStock(b.variantId, b.qty, b.was);
  if (!saved.ok) return answer({ ok: false, error: saved.error }, saved.status);
  console.info("[stock]", b.variantId, b.was, "→", b.qty);
  return answer({ ok: true });
}
