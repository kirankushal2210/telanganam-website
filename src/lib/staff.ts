import { createHmac, timingSafeEqual } from "node:crypto";
import { clientKey, rateLimiter } from "@/lib/rate-limit";

/* Staff sign-in. One staff key, set on the server as STAFF_ADMIN_KEY (or the
   older REVIEWS_ADMIN_KEY), opens /admin and the staff APIs. Signing in at
   /staff leaves a signed, HTTP-only cookie for 12 hours; the cookie holds an
   expiry time and its signature, never the key. Changing the key on the
   server signs everyone out. Per-person staff accounts come with the
   database's staff table. */

export const STAFF_COOKIE = "tlg_staff";
export const STAFF_HOURS = 12;

export function staffKey(): string | null {
  const key = process.env.STAFF_ADMIN_KEY || process.env.REVIEWS_ADMIN_KEY || "";
  return key.length >= 16 ? key : null;
}

// The live site is always locked. On a developer's computer with no key set,
// the pages stay open: they show only that browser's own data.
export const staffLocked = () => staffKey() !== null || Boolean(process.env.VERCEL);

const sign = (text: string, key: string) => createHmac("sha256", key).update("staff-session:" + text).digest("base64url");

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function staffSession(now: number = Date.now()): string | null {
  const key = staffKey();
  if (!key) return null;
  const until = String(now + STAFF_HOURS * 3_600_000);
  return `${until}.${sign(until, key)}`;
}

export function staffSessionValid(cookie: string | undefined, now: number = Date.now()): boolean {
  const key = staffKey();
  if (!key || !cookie) return false;
  const [until, mark, extra] = cookie.split(".");
  if (!until || !mark || extra !== undefined || !/^\d{13}$/.test(until)) return false;
  return same(mark, sign(until, key)) && Number(until) > now;
}

// Ten wrong keys from one connection in ten minutes, then a pause
const tooManyFails = rateLimiter(10, 10 * 60 * 1000);

export function checkStaffKey(sent: string, request: Request): true | false | "locked" {
  const key = staffKey();
  // No key sent is not a guess: an Admin page left open past its session keeps
  // asking for the inbox, and must not lock staff out of signing in again
  if (!key || !sent) return false;
  if (same(sent, key)) return true;
  return tooManyFails(clientKey(request)) ? "locked" : false;
}

// For the staff APIs: the signed-in cookie, or the key in a header (scripts)
export function staffAllowed(request: Request & { cookies: { get(name: string): { value: string } | undefined } }): true | false | "locked" {
  if (staffSessionValid(request.cookies.get(STAFF_COOKIE)?.value)) return true;
  return checkStaffKey(request.headers.get("x-staff-key") ?? "", request);
}
