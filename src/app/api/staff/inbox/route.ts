import type { NextRequest } from "next/server";
import { readInbox } from "@/lib/inbox";
import { staffAllowed } from "@/lib/staff";

/* Orders, enquiries and customers' cancel or return requests the website has
   received, for Admin (staff only) */

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(request: NextRequest) {
  if (staffAllowed(request) !== true) {
    return Response.json({ ok: false, error: "Staff sign-in needed." }, { status: 401, headers: NO_STORE });
  }
  try {
    const [orders, enquiries, requests] = await Promise.all([readInbox("order"), readInbox("enquiry"), readInbox("request")]);
    return Response.json(
      {
        ok: true,
        connected: orders.connected && enquiries.connected && requests.connected,
        orders: orders.rows,
        enquiries: enquiries.rows,
        requests: requests.rows,
      },
      { headers: NO_STORE },
    );
  } catch (e) {
    console.error("[inbox] read failed", e instanceof Error ? e.message : e);
    return Response.json({ ok: false, error: "The inbox could not be read." }, { status: 503, headers: NO_STORE });
  }
}
