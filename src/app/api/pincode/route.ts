import { cacheLife } from "next/cache";
import type { NextRequest } from "next/server";
import type { PincodeResult } from "@/lib/pincode";

/* PIN code lookup for checkout: city, state and area suggestions from
   India Post's public directory (api.postalpincode.in). The browser can't
   call that service directly (it sends no CORS headers), so the site asks
   on the shopper's behalf. Only the 6-digit PIN is sent, nothing else. */

interface PostOffice {
  Name: string;
  District: string;
  Block: string;
  State: string;
  DeliveryStatus: string;
}

const clean = (s: string | null | undefined) =>
  (s ?? "").replace(/\s+/g, " ").trim();

const useful = (s: string) => s && s.toUpperCase() !== "NA";

// The most frequent value first, then the rest
function byFrequency(values: string[]) {
  const counts = new Map<string, number>();
  for (const v of values.filter(useful)) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v);
}

// PIN codes almost never change, so answers are kept for days
async function lookup(pin: string): Promise<PincodeResult> {
  "use cache";
  cacheLife("days");
  const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`India Post lookup failed: ${res.status}`);
  const body = (await res.json()) as [{ Status: string; PostOffice: PostOffice[] | null }];
  const offices = body?.[0]?.PostOffice ?? [];
  if (body?.[0]?.Status !== "Success" || offices.length === 0) {
    return { status: "not-found" };
  }
  const districts = byFrequency(offices.map((o) => clean(o.District)));
  const blocks = byFrequency(offices.map((o) => clean(o.Block)));
  const state = byFrequency(offices.map((o) => clean(o.State)))[0] ?? "";
  // Delivery post offices first: those are the areas people live in
  const areas = [
    ...offices.filter((o) => o.DeliveryStatus === "Delivery"),
    ...offices.filter((o) => o.DeliveryStatus !== "Delivery"),
  ].map((o) => clean(o.Name));
  return {
    status: "found",
    city: districts[0] ?? blocks[0] ?? "",
    state,
    cities: [...new Set([...districts, ...blocks])].slice(0, 8),
    areas: [...new Set(areas)].slice(0, 12),
  };
}

export async function GET(request: NextRequest) {
  const pin = request.nextUrl.searchParams.get("pin") ?? "";
  if (!/^[1-9]\d{5}$/.test(pin)) {
    return Response.json({ status: "not-found" } satisfies PincodeResult, { status: 400 });
  }
  try {
    return Response.json(await lookup(pin), {
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" },
    });
  } catch {
    // Service down or slow: checkout carries on and the shopper types it in
    return Response.json({ status: "unavailable" } satisfies PincodeResult, { status: 503 });
  }
}
