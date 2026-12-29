// The "Opening soon" switch (src/lib/shop-open.ts)
import { beforeEach, afterEach, test } from "node:test";
import assert from "node:assert/strict";
import type { NextRequest } from "next/server";
import { POST as placeRoute } from "@/app/api/receipt/route";
import { GET as shopStock } from "@/app/api/stock/route";
import { shopOpen } from "@/lib/shop-open";

const DATABASE = ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN", "RESEND_API_KEY"];
const before = process.env.SHOP_OPEN;
beforeEach(() => {
  // Never a real database, whatever this computer has set
  for (const name of DATABASE) delete process.env[name];
  process.env.ORDER_RECEIPT_SECRET = "test-secret-0123456789-abcdefghijklmnop";
  process.env.REVIEWS_STORE = "memory";
  process.env.REVIEWS_ALLOW_MEMORY = "1";
});
afterEach(() => {
  process.env.SHOP_OPEN = before;
});

const send = async (route: (r: NextRequest) => Promise<Response>, body?: unknown) => {
  const res = await route(new Request("http://localhost/", { method: body ? "POST" : "GET", body: body ? JSON.stringify(body) : undefined }) as unknown as NextRequest);
  return { status: res.status, data: (await res.json()) as Record<string, unknown> };
};

test("the shop is closed unless SHOP_OPEN is exactly 1", () => {
  delete process.env.SHOP_OPEN;
  assert.equal(shopOpen(), false);
  for (const v of ["", "0", "true", "no"]) {
    process.env.SHOP_OPEN = v;
    assert.equal(shopOpen(), false, v);
  }
  process.env.SHOP_OPEN = "1";
  assert.equal(shopOpen(), true);
});

test("a closed shop refuses orders on the server and tells the pages", async () => {
  delete process.env.SHOP_OPEN;
  const refused = await send(placeRoute, { number: "TLG-261229-001" });
  assert.equal(refused.status, 403);
  assert.equal(refused.data.closed, true);
  assert.equal((await send(shopStock)).data.open, false);
});

test("an open shop looks at the order itself", async () => {
  process.env.SHOP_OPEN = "1";
  assert.equal((await send(placeRoute, { number: "nonsense" })).status, 422);
  assert.equal((await send(shopStock)).data.open, true);
});
