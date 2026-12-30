import type { NextRequest } from "next/server";
import { MOST_PRICE, readShelf, setHidden, setPrice } from "@/lib/shelf-server";
import { staffAllowed } from "@/lib/staff";

/* Prices and hidden products in Admin > Products (staff only).
   GET                          → every change
   POST { variantId, price }    → sets a size's price in whole rupees; null
                                  goes back to the website's own price
   POST { productId, hidden }   → takes a product off the site, or puts it back */

const NO_STORE = { "Cache-Control": "no-store" };
const answer = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });
const signIn = () => answer({ ok: false, error: "Staff sign-in needed." }, 401);
const isPrice = (v: unknown): v is number | null => v === null || (Number.isInteger(v) && (v as number) >= 1 && (v as number) <= MOST_PRICE);

export async function GET(request: NextRequest) {
  if (staffAllowed(request) !== true) return signIn();
  try {
    return answer({ ok: true, ...(await readShelf()) });
  } catch {
    return answer({ ok: false, error: "The prices could not be read." }, 503);
  }
}

export async function POST(request: NextRequest) {
  if (staffAllowed(request) !== true) return signIn();
  let b: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse((await request.text()).slice(0, 1000));
    if (parsed && typeof parsed === "object") b = parsed as Record<string, unknown>;
  } catch {}
  if (typeof b.productId === "string" && typeof b.hidden === "boolean") {
    const saved = await setHidden(b.productId, b.hidden);
    if (!saved.ok) return answer({ ok: false, error: saved.error }, saved.status);
    console.info("[shelf]", b.productId, b.hidden ? "hidden" : "shown");
    return answer({ ok: true });
  }
  if (typeof b.variantId !== "string" || !isPrice(b.price)) {
    return answer({ ok: false, error: "Enter a price in whole rupees, 1 or more." }, 400);
  }
  const saved = await setPrice(b.variantId, b.price);
  if (!saved.ok) return answer({ ok: false, error: saved.error }, saved.status);
  console.info("[shelf]", b.variantId, "price →", b.price);
  return answer({ ok: true });
}
