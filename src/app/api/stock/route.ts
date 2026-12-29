import type { NextRequest } from "next/server";
import { shopOpen } from "@/lib/shop-open";
import { publicCounts, readStock } from "@/lib/stock-server";

/* What the shop has left (GET /api/stock), for every visitor. A size that is
   missing has no count and sells without a limit. Shared for up to 10
   seconds, so a busy shop doesn't ask the database for every visitor; placing
   an order always checks the real count. `open` says whether the shop takes
   orders (lib/shop-open.ts). */

export async function GET(request: NextRequest) {
  // Reading the request keeps this from being answered once, at build time
  void request.headers.get("accept");
  try {
    const { counts } = await readStock();
    return Response.json({ ok: true, open: shopOpen(), counts: publicCounts(counts) }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=10" } });
  } catch {
    return Response.json({ ok: false, open: shopOpen() }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
