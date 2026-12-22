import { kvBackend } from "@/lib/kv";

/* The shop's inbox on the server: every order, booking enquiry and
   newsletter sign-up, kept the moment it arrives, so staff see it on any
   device (Admin reads it) and nothing depends on the customer's browser.

   Kept in the first of these that is connected:
   1. Supabase, table public.inbox (supabase/migrations/0003_inbox.sql),
      written with the server-only service key. The table has Row Level
      Security on and no policies, so the public key cannot read it.
   2. The Upstash store in lib/kv.ts (memory in local tests).
   With neither, callers still write the server log. */

export type InboxKind = "order" | "enquiry" | "newsletter";
export interface InboxRow {
  ref: string;
  createdAt: string;
  payload: unknown;
}

function supabase(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) && key.length > 20 ? { url, key } : null;
}

async function rest(db: { url: string; key: string }, path: string, init: RequestInit = {}) {
  // New "sb_secret_" keys go in apikey only; the older JWT key is also a bearer
  const auth: Record<string, string> = db.key.startsWith("sb_") ? {} : { Authorization: `Bearer ${db.key}` };
  const res = await fetch(`${db.url}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: db.key, ...auth, "Content-Type": "application/json", ...(init.headers as Record<string, string>) },
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Inbox answered ${res.status}`);
  return res;
}

// true when it is safely kept. Never throws: a customer's order must not
// fail because the inbox did; the caller logs the order as well.
export async function keepInInbox(kind: InboxKind, ref: string, payload: unknown): Promise<boolean> {
  const db = supabase();
  if (db) {
    try {
      await rest(db, "inbox?on_conflict=kind,ref", {
        method: "POST",
        headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
        body: JSON.stringify({ kind, ref, payload }),
      });
      return true;
    } catch (e) {
      console.error("[inbox] database write failed", kind, ref, e instanceof Error ? e.message : e);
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

// Newest first; connected is false when there is nowhere to read from
export async function readInbox(kind: InboxKind, limit = 200): Promise<{ connected: boolean; rows: InboxRow[] }> {
  const db = supabase();
  if (db) {
    try {
      const res = await rest(db, `inbox?select=ref,created_at,payload&kind=eq.${kind}&order=created_at.desc&limit=${limit}`);
      const rows = (await res.json()) as { ref: string; created_at: string; payload: unknown }[];
      return { connected: true, rows: rows.map((r) => ({ ref: r.ref, createdAt: r.created_at, payload: r.payload })) };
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
