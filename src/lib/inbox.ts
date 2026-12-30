import { kvBackend } from "@/lib/kv";

/* The shop's inbox on the server: every order, booking enquiry, newsletter
   sign-up and customer's cancel or return request, kept the moment it
   arrives, so staff see it on any device (Admin reads it) and nothing depends
   on the customer's browser.

   Kept in the first of these that is connected:
   1. Supabase, table public.inbox (supabase/migrations/0003_inbox.sql),
      written with the server-only service key. The table has Row Level
      Security on and no policies, so the public key cannot read it.
   2. The Upstash store in lib/kv.ts (memory in local tests).
   With neither, callers still write the server log. */

export type InboxKind = "order" | "enquiry" | "newsletter" | "request";
export interface InboxRow {
  ref: string;
  createdAt: string;
  payload: unknown;
}

export function database(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) && key.length > 20 ? { url, key } : null;
}

// Asks the database over its web API; status is on the error it throws
export async function rest(db: { url: string; key: string }, path: string, init: RequestInit = {}, timeoutMs = 5000) {
  // New "sb_secret_" keys go in apikey only; the older JWT key is also a bearer
  const auth: Record<string, string> = db.key.startsWith("sb_") ? {} : { Authorization: `Bearer ${db.key}` };
  const res = await fetch(`${db.url}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: db.key, ...auth, "Content-Type": "application/json", ...(init.headers as Record<string, string>) },
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw Object.assign(new Error(`Database answered ${res.status}`), { status: res.status });
  return res;
}

// true when it is safely kept. Never throws: a customer's order must not
// fail because the inbox did; the caller logs the order as well.
export async function keepInInbox(kind: InboxKind, ref: string, payload: unknown): Promise<boolean> {
  const db = database();
  if (db) {
    // Twice, in case the database is busy for a moment: writing the same
    // entry again adds nothing. Both tries fit in the time checkout waits.
    for (let attempt = 0; attempt < 2; attempt++) {
      if (attempt) await new Promise((r) => setTimeout(r, 200 + Math.random() * 300));
      try {
        await rest(
          db,
          "inbox?on_conflict=kind,ref",
          {
            method: "POST",
            headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
            body: JSON.stringify({ kind, ref, payload }),
          },
          3000,
        );
        return true;
      } catch (e) {
        console.error("[inbox] database write failed", kind, ref, e instanceof Error ? e.message : e);
        // Refused for good (a wrong key, a missing table): no second try
        const status = (e as { status?: number }).status;
        if (status && status < 500 && status !== 429) break;
      }
    }
  }
  const kv = kvBackend();
  if (!kv) return false;
  try {
    const row: InboxRow = { ref, createdAt: new Date().toISOString(), payload };
    const [first] = await kv.run([["SET", `inbox:once:${kind}:${ref}`, "1", "NX"]]);
    if (first !== null) {
      await kv.run([
        ["HSET", `inbox:${kind}`, ref, JSON.stringify(row)],
        ["LPUSH", `inbox:list:${kind}`, ref],
      ]);
    }
    return true;
  } catch (e) {
    console.error("[inbox] store write failed", kind, ref, e instanceof Error ? e.message : e);
    return false;
  }
}

// One entry by its reference; null when it isn't there or the inbox can't be
// read. Never throws and gives up quickly: it runs while a customer waits for
// their tracking link to open.
let findFailureLogged = false;
export async function findInInbox(kind: InboxKind, ref: string): Promise<InboxRow | null> {
  const db = database();
  if (db) {
    try {
      const res = await rest(db, `inbox?select=ref,created_at,payload&kind=eq.${kind}&ref=eq.${encodeURIComponent(ref)}&limit=1`, {}, 2500);
      const rows = (await res.json()) as { ref: string; created_at: string; payload: unknown }[];
      return rows[0] ? { ref: rows[0].ref, createdAt: rows[0].created_at, payload: rows[0].payload } : null;
    } catch (e) {
      // Once per server start: this runs on every tracking link
      if (!findFailureLogged) console.error("[inbox] database lookup failed", kind, e instanceof Error ? e.message : e);
      findFailureLogged = true;
    }
  }
  const kv = kvBackend();
  if (!kv) return null;
  try {
    const [raw] = await kv.run([["HMGET", `inbox:${kind}`, ref]]);
    const first = (raw as (string | null)[] | null)?.[0];
    return first ? (JSON.parse(first) as InboxRow) : null;
  } catch {
    return null;
  }
}

// Replaces an entry's contents, but only while its staff.rev is still the one
// given (0: no staff change yet), so two people can't overwrite each other.
// Never throws.
export async function changeInInbox(kind: InboxKind, ref: string, payload: unknown, rev: number): Promise<"saved" | "changed" | "failed"> {
  const db = database();
  try {
    if (db) {
      const same = `${encodeURIComponent("payload->staff->>rev")}=${rev === 0 ? "is.null" : `eq.${rev}`}`;
      const res = await rest(db, `inbox?select=ref&kind=eq.${kind}&ref=eq.${encodeURIComponent(ref)}&${same}`, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ payload }),
      });
      return ((await res.json()) as unknown[]).length ? "saved" : "changed";
    }
    const kv = kvBackend();
    if (!kv) return "failed";
    const [raw] = await kv.run([["HMGET", `inbox:${kind}`, ref]]);
    const first = (raw as (string | null)[] | null)?.[0];
    if (!first) return "failed";
    const row = JSON.parse(first) as InboxRow;
    const staff = (row.payload as { staff?: { rev?: number } } | null)?.staff;
    if ((staff?.rev ?? 0) !== rev) return "changed";
    await kv.run([["HSET", `inbox:${kind}`, ref, JSON.stringify({ ...row, payload })]]);
    return "saved";
  } catch (e) {
    console.error("[inbox] change failed", kind, ref, e instanceof Error ? e.message : e);
    return "failed";
  }
}

const PAGE = 1000;

// Newest first; connected is false when there is nowhere to read from
export async function readInbox(kind: InboxKind, limit = 200): Promise<{ connected: boolean; rows: InboxRow[] }> {
  const db = database();
  if (db) {
    try {
      // Supabase hands out at most 1,000 rows at a time. An entry that
      // arrives between two pages moves the rest down, so repeats are dropped.
      const rows = new Map<string, InboxRow>();
      for (let from = 0; from < limit; from += PAGE) {
        const size = Math.min(PAGE, limit - from);
        const res = await rest(db, `inbox?select=ref,created_at,payload&kind=eq.${kind}&order=created_at.desc,ref&limit=${size}${from ? `&offset=${from}` : ""}`);
        const page = (await res.json()) as { ref: string; created_at: string; payload: unknown }[];
        for (const r of page) if (!rows.has(r.ref)) rows.set(r.ref, { ref: r.ref, createdAt: r.created_at, payload: r.payload });
        if (page.length < size) break;
      }
      return { connected: true, rows: [...rows.values()] };
    } catch (e) {
      console.error("[inbox] database read failed", kind, e instanceof Error ? e.message : e);
    }
  }
  const kv = kvBackend();
  if (!kv) return { connected: false, rows: [] };
  const [refs] = await kv.run([["LRANGE", `inbox:list:${kind}`, 0, limit - 1]]);
  const list = (refs as string[]) ?? [];
  if (!list.length) return { connected: true, rows: [] };
  const [raw] = await kv.run([["HMGET", `inbox:${kind}`, ...list]]);
  return {
    connected: true,
    rows: (raw as (string | null)[]).flatMap((r) => {
      try {
        return r ? [JSON.parse(r) as InboxRow] : [];
      } catch {
        return [];
      }
    }),
  };
}
