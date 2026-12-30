import { sharedAnswer } from "@/lib/shared-answer";
import type { NextRequest } from "next/server";
import { currentShelf } from "@/lib/shelf-server";
import { shopOpen } from "@/lib/shop-open";
import { publicCounts, readStock } from "@/lib/stock-server";

/* What the shop has left (GET /api/stock), for every visitor. A size that is
   missing has no count and sells without a limit. Shared between
   visitors: after 10 seconds one of them causes a fresh read while everyone
   gets the last answer at once, so a crowd neither waits nor floods the
   database; placing an order always checks the real count. `open` says
   whether the shop takes orders (lib/shop-open.ts); `prices` and `hidden` are
   staff's changes to the products (lib/shelf-server.ts). */

export async function GET(request: NextRequest) {
  // Reading the request keeps this from being answered once, at build time
  void request.headers.get("accept");
  try {
    const [{ counts }, { prices, hidden }] = await Promise.all([readStock(), currentShelf()]);
    return Response.json({ ok: true, open: shopOpen(), counts: publicCounts(counts), prices, hidden }, { headers: sharedAnswer(10, 30) });
  } catch {
    return Response.json({ ok: false, open: shopOpen() }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
