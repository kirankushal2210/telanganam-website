// Staff sign-in (src/lib/staff.ts) and the shop's inbox (src/lib/inbox.ts)
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { checkStaffKey, staffKey, staffLocked, staffSession, staffSessionValid } from "@/lib/staff";
import { keepInInbox, readInbox } from "@/lib/inbox";

const KEY = "unit-test-staff-key-123";
const from = (ip: string) => new Request("https://x.test", { headers: { "x-forwarded-for": ip } });

beforeEach(() => {
  process.env.STAFF_ADMIN_KEY = KEY;
  delete process.env.REVIEWS_ADMIN_KEY;
  delete process.env.VERCEL;
});

test("a session opens, and ends after 12 hours", () => {
  const now = 1_800_000_000_000;
  const s = staffSession(now)!;
  assert.equal(staffSessionValid(s, now + 1000), true);
  assert.equal(staffSessionValid(s, now + 12 * 3_600_000 + 1), false);
  assert.ok(!s.includes(KEY));
});

test("a changed, extended or made-up session is refused", () => {
  const now = 1_800_000_000_000;
  const [until, mark] = staffSession(now)!.split(".");
  assert.equal(staffSessionValid(`${Number(until) + 1}.${mark}`, now), false);
  assert.equal(staffSessionValid(`${until}.${mark}.x`, now), false);
  assert.equal(staffSessionValid(`${until}.`, now), false);
  assert.equal(staffSessionValid("", now), false);
  assert.equal(staffSessionValid(undefined, now), false);
});

test("changing the key signs everyone out", () => {
  const s = staffSession()!;
  process.env.STAFF_ADMIN_KEY = "another-staff-key-456789";
  assert.equal(staffSessionValid(s), false);
});

test("a short or missing key never opens anything", () => {
  process.env.STAFF_ADMIN_KEY = "short";
  assert.equal(staffKey(), null);
  assert.equal(staffSession(), null);
  assert.equal(checkStaffKey("short", from("1.1.1.1")), false);
  assert.equal(checkStaffKey("", from("1.1.1.1")), false);
  assert.equal(staffLocked(), false);
  process.env.VERCEL = "1";
  assert.equal(staffLocked(), true);
});

test("wrong keys are refused, then paused", () => {
  assert.equal(checkStaffKey(KEY, from("2.2.2.2")), true);
  for (let i = 0; i < 10; i++) assert.equal(checkStaffKey("wrong", from("2.2.2.2")), false);
  assert.equal(checkStaffKey("wrong", from("2.2.2.2")), "locked");
  assert.equal(checkStaffKey("wrong", from("3.3.3.3")), false);
});

test("asking without a key never uses up the guesses", () => {
  for (let i = 0; i < 50; i++) assert.equal(checkStaffKey("", from("4.4.4.4")), false);
  assert.equal(checkStaffKey("wrong", from("4.4.4.4")), false);
  assert.equal(checkStaffKey(KEY, from("4.4.4.4")), true);
});

test("the inbox keeps each order once, newest first", async () => {
  process.env.REVIEWS_STORE = "memory";
  process.env.REVIEWS_ALLOW_MEMORY = "1";
  assert.equal(await keepInInbox("order", "A", { n: 1 }), true);
  assert.equal(await keepInInbox("order", "B", { n: 2 }), true);
  assert.equal(await keepInInbox("order", "A", { n: 99 }), true);
  const { connected, rows } = await readInbox("order");
  assert.equal(connected, true);
  assert.deepEqual(rows.map((r) => [r.ref, r.payload]), [["B", { n: 2 }], ["A", { n: 1 }]]);
});

test("with nowhere to keep it, the caller is told", async () => {
  delete process.env.REVIEWS_STORE;
  assert.equal(await keepInInbox("enquiry", "E1", {}), false);
  assert.deepEqual(await readInbox("enquiry"), { connected: false, rows: [] });
});
