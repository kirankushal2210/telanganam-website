// Launch day: many customers at once (order numbers, saving, reading them all)
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { keepInInbox, readInbox } from "@/lib/inbox";
import { sharedAnswer } from "@/lib/shared-answer";
import { nextOrderNumber } from "@/lib/store/orders";

const realFetch = globalThis.fetch;
const realEnv = { ...process.env };
let calls: { url: string; body: string }[] = [];
const answers = (reply: (n: number, url: string) => { status: number; data: unknown }) => {
  calls = [];
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    calls.push({ url: String(url), body: String(init?.body ?? "") });
    const { status, data } = reply(calls.length, String(url));
    return new Response(JSON.stringify(data), { status });
  }) as typeof fetch;
};
beforeEach(() => {
  process.env.SUPABASE_URL = "https://crowd-test.supabase.co";
  process.env.SUPABASE_SECRET_KEY = "sb_secret_pretend_0123456789";
  delete process.env.REVIEWS_STORE;
});
afterEach(() => {
  globalThis.fetch = realFetch;
  process.env = { ...realEnv };
});

test("20,000 first-time customers on one day all get their own order number", () => {
  const numbers = new Set<string>();
  // Every device's own count starts at the same place. A repeat here is a
  // one-in-five chance over a billion combinations, so allow a single one.
  for (let i = 0; i < 20_000; i++) numbers.add(nextOrderNumber({ counters: { order: 0 } as never }).number);
  assert.ok(numbers.size >= 19_999, String(numbers.size));
  for (const n of [...numbers].slice(0, 50)) assert.match(n, /^TLG-\d{6}-001[A-Z0-9]{6}$/);
});

test("an order is tried again when the database is busy, and not when it refuses", async () => {
  answers((n) => ({ status: n === 1 ? 503 : 201, data: null }));
  assert.equal(await keepInInbox("order", "TLG-1", { a: 1 }), true);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].body, calls[1].body);
  answers(() => ({ status: 401, data: null }));
  assert.equal(await keepInInbox("order", "TLG-1", { a: 1 }), false);
  assert.equal(calls.length, 1);
});

test("Admin gets every order of a busy day, not only the first 1,000", async () => {
  const all = Array.from({ length: 1500 }, (_, i) => ({ ref: `TLG-${i}`, created_at: "2027-01-01T00:00:00Z", payload: { i } }));
  answers((_n, url) => {
    const q = new URL(url).searchParams;
    // One more order arrives between the pages, moving the rest down by one
    const from = Math.max(0, Number(q.get("offset") ?? 0) - 1);
    return { status: 200, data: all.slice(from, from + Math.min(1000, Number(q.get("limit")))) };
  });
  const { connected, rows } = await readInbox("order", 2000);
  assert.ok(connected);
  assert.equal(rows.length, 1500);
  assert.equal(calls.length, 2);
});

test("only Vercel's shared cache may hand out an old answer, never the browser", () => {
  const h = sharedAnswer(10, 30);
  assert.doesNotMatch(h["Cache-Control"], /stale-while-revalidate/);
  assert.match(h["Vercel-CDN-Cache-Control"], /max-age=10, stale-while-revalidate=30/);
});
