// Admin > Events & Catering: the real enquiries and what staff do to them
// (src/lib/staff-enquiries.ts, src/lib/staff-enquiries-server.ts, /api/staff/enquiries)
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import type { NextRequest } from "next/server";
import { POST as sendEnquiry } from "@/app/api/enquiry/route";
import { GET, POST } from "@/app/api/staff/enquiries/route";
import { keepInInbox } from "@/lib/inbox";
import { MAX_NOTE, NEW_ENQUIRY, changeEnquiryProgress, type StaffEnquiry } from "@/lib/staff-enquiries";

const SETTINGS = ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN", "RESEND_API_KEY"];
const KEY = "test-staff-key-0123456789";
const realFetch = globalThis.fetch;
beforeEach(() => {
  // Never a real database or email, whatever this computer has set
  for (const name of SETTINGS) delete process.env[name];
  process.env.REVIEWS_STORE = "memory";
  process.env.REVIEWS_ALLOW_MEMORY = "1";
  process.env.STAFF_ADMIN_KEY = KEY;
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

let ip = 0;
const call = async (route: (r: NextRequest) => Promise<Response>, body?: unknown, key = KEY) => {
  const req = Object.assign(
    new Request("http://localhost/", {
      method: body === undefined ? "GET" : "POST",
      headers: { "x-forwarded-for": `10.2.0.${++ip}`, ...(key ? { "x-staff-key": key } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
    { cookies: { get: () => undefined } },
  );
  const res = await route(req as unknown as NextRequest);
  return { status: res.status, data: (await res.json()) as Record<string, unknown> };
};
const list = async () => (await call(GET)).data as unknown as { connected: boolean; enquiries: StaffEnquiry[]; unreadable: number };
// Sent the way the booking form does it
async function send(name: string) {
  const { status, data } = await call(sendEnquiry, { service: "Telangana catering", name, phone: "9876543210", guests: "50", notes: "Veg only" }, "");
  assert.equal(status, 200);
  return data.ref as string;
}
const get = async (ref: string) => {
  const e = (await list()).enquiries.find((x) => x.ref === ref);
  assert.ok(e, `${ref} is not in the list`);
  return e;
};

test("an enquiry from the website reaches staff, newest first", async () => {
  await send("Asha First");
  const ref = await send("Ravi Second");
  const { connected, enquiries } = await list();
  assert.equal(connected, true);
  assert.equal(enquiries[0].ref, ref);
  const { name, guests, notes, status, quote, rev } = enquiries[0];
  assert.deepEqual({ name, guests, notes, status, quote, rev }, { name: "Ravi Second", guests: "50", notes: "Veg only", status: "new", quote: null, rev: 0 });
});

test("only staff can read or change enquiries", async () => {
  const ref = await send("Private Person");
  for (const key of ["", "wrong-key-0123456789"]) {
    assert.equal((await call(GET, undefined, key)).status, 401);
    assert.equal((await call(POST, { ref, rev: 0, status: "lost" }, key)).status, 401);
  }
  assert.equal((await get(ref)).status, "new");
});

test("status, quote and notes are kept for every device", async () => {
  const ref = await send("Kept Person");
  assert.equal((await call(POST, { ref, rev: 0, note: "  Called, wants 60 plates  " })).status, 200);
  assert.equal((await call(POST, { ref, rev: 1, quote: 48000 })).status, 200);
  let e = await get(ref);
  assert.equal(e.staffNotes[0].text, "Called, wants 60 plates");
  assert.deepEqual([e.quote, e.status, e.rev], [48000, "quoted", 2]);
  assert.equal((await call(POST, { ref, rev: 2, status: "confirmed" })).status, 200);
  e = await get(ref);
  assert.deepEqual([e.status, e.quote, e.staffNotes.length, e.name, e.notes], ["confirmed", 48000, 1, "Kept Person", "Veg only"]);
});

test("two people changing one enquiry can't overwrite each other", async () => {
  const ref = await send("Busy Person");
  assert.equal((await call(POST, { ref, rev: 0, status: "called" })).status, 200);
  const late = await call(POST, { ref, rev: 0, status: "lost" });
  assert.equal(late.status, 409);
  assert.equal((await get(ref)).status, "called");
});

test("bad changes are refused", async () => {
  const ref = await send("Strict Person");
  for (const bad of [{}, { status: "sold" }, { quote: "500" }, { note: 5 }]) assert.equal((await call(POST, { ref, rev: 0, ...bad })).status, 400, JSON.stringify(bad));
  for (const bad of [{ quote: 0 }, { quote: -5 }, { quote: 10.5 }, { quote: 1e9 }, { note: "  " }, { note: "x".repeat(MAX_NOTE + 1) }]) assert.equal((await call(POST, { ref, rev: 0, ...bad })).status, 422, JSON.stringify(bad).slice(0, 40));
  assert.equal((await call(POST, { ref, status: "called" })).status, 400);
  assert.equal((await call(POST, { ref: "ENQ-000000-NONE", rev: 0, status: "called" })).status, 404);
  assert.equal((await get(ref)).rev, 0);
});

test("a later quote does not move a confirmed enquiry back", () => {
  const r = changeEnquiryProgress({ ...NEW_ENQUIRY, status: "confirmed" }, { quote: 900 }, "2026-12-29T06:00:00.000Z");
  assert.ok(r.ok && r.progress.status === "confirmed");
});

test("one damaged entry is counted and hides nothing else", async () => {
  const ref = await send("Good Person");
  const before = (await list()).unreadable;
  await keepInInbox("enquiry", "ENQ-BROKEN", null);
  const after = await list();
  assert.equal(after.unreadable, before + 1);
  assert.ok(after.enquiries.some((e) => e.ref === ref));
});

test("a database that does not answer is said, not shown as no enquiries", async () => {
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_SECRET_KEY = "sb_secret_not_a_real_key_000";
  delete process.env.REVIEWS_STORE;
  delete process.env.REVIEWS_ALLOW_MEMORY;
  globalThis.fetch = async () => new Response("down", { status: 500 });
  assert.equal((await list()).connected, false);
});
