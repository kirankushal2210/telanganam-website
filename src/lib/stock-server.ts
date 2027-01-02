import { SITE_CONFIG } from "@/data/config";
import { findVariant } from "@/data/skus";
import { database, rest } from "@/lib/inbox";
import { memoryAllowed } from "@/lib/kv";

/* The shop's real stock on the server: one count for each size, in Supabase
   (supabase/migrations/0004_stock.sql), or this server's memory in local
   tests. A size staff have not counted yet has no count and sells without a
   limit. An order takes its packs all together or not at all, and gives back
   exactly what it took when it is cancelled. */

export type Counts = Record<string, number>;
export interface StockLine {
  variantId: string;
  qty: number;
}

const FAILED = "Stock could not be read.";
const message = (e: unknown) => (e instanceof Error ? e.message : e);
// The table isn't in the database yet: the shop then sells as if nothing has
// been counted
const notSetUp = (e: unknown) => (e as { status?: number } | null)?.status === 404;

/* ---------- Memory, for local tests ---------- */

const mem = {
  counts: new Map<string, number>(),
  orders: new Map<string, { state: "taken" | "returned"; taken: StockLine[] }>(),
};

/* ---------- Counts ---------- */

// connected is false when there is nowhere to keep counts yet. Throws when
// the database is there but did not answer.
export async function readStock(): Promise<{ connected: boolean; counts: Counts }> {
  const db = database();
  if (db) {
    try {
      const rows = (await (await rest(db, "stock?select=variant_id,qty&limit=1000")).json()) as { variant_id: string; qty: number }[];
      return { connected: true, counts: Object.fromEntries(rows.map((r) => [r.variant_id, r.qty])) };
    } catch (e) {
      if (notSetUp(e)) return { connected: false, counts: {} };
      console.error("[stock] read failed", message(e));
      throw new Error(FAILED);
    }
  }
  if (!memoryAllowed()) return { connected: false, counts: {} };
  return { connected: true, counts: Object.fromEntries(mem.counts) };
}

// What every visitor may see: never more than one order can hold, so the
// shop's full stock stays private
export const publicCounts = (counts: Counts): Counts =>
  Object.fromEntries(Object.entries(counts).map(([id, qty]) => [id, Math.min(qty, SITE_CONFIG.maxQtyPerLine)]));

export type StockSaved = { ok: true } | { ok: false; status: 409 | 422 | 503; error: string };
const CHANGED: StockSaved = { ok: false, status: 409, error: "This count has just changed, perhaps because of an order. It is up to date now; please check it and try again." };

// Staff set a count. was: the count they were looking at (null: none), so an
// order placed meanwhile is never written over. qty null: stop counting.
export async function setStock(variantId: string, qty: number | null, was: number | null): Promise<StockSaved> {
  if (!findVariant(variantId)) return { ok: false, status: 422, error: "That size is not in the shop." };
  const db = database();
  if (!db) {
    if (!memoryAllowed()) return { ok: false, status: 503, error: "Stock is not set up yet." };
    if ((mem.counts.get(variantId) ?? null) !== was) return CHANGED;
    if (qty === null) mem.counts.delete(variantId);
    else mem.counts.set(variantId, qty);
    return { ok: true };
  }
  try {
    const same = `stock?variant_id=eq.${encodeURIComponent(variantId)}&qty=eq.${was}`;
    const back = { Prefer: "return=representation" };
    const now = new Date().toISOString();
    if (was === null && qty === null) return { ok: true };
    const res =
      was === null
        ? await rest(db, "stock", { method: "POST", headers: back, body: JSON.stringify({ variant_id: variantId, qty }) })
        : qty === null
          ? await rest(db, same, { method: "DELETE", headers: back })
          : await rest(db, same, { method: "PATCH", headers: back, body: JSON.stringify({ qty, updated_at: now }) });
    return ((await res.json()) as unknown[]).length ? { ok: true } : CHANGED;
  } catch (e) {
    if ((e as { status?: number }).status === 409) return CHANGED;
    if (notSetUp(e)) return { ok: false, status: 503, error: "Stock is not set up yet." };
    console.error("[stock] change failed", variantId, message(e));
    return { ok: false, status: 503, error: "The count could not be saved. Please try again." };
  }
}

/* ---------- Orders ---------- */

// short: what is left of each size there wasn't enough of
export type StockTaken = { ok: true } | { ok: false; short: Counts };

// Safe to call twice for the same order. again: also for an order that was
// cancelled, when staff bring it back. If the database does not answer the
// order still goes through: staff check it by hand, and nothing is lost.
export async function takeStock(order: string, lines: StockLine[], again = false): Promise<StockTaken> {
  const db = database();
  if (db) {
    try {
      const res = await rest(db, "rpc/take_stock", {
        method: "POST",
        body: JSON.stringify({ p_order: order, p_items: lines.map((l) => ({ id: l.variantId, qty: l.qty })), p_again: again }),
      });
      const out = (await res.json()) as { ok: boolean; short?: { id: string; left: number }[] };
      return out.ok ? { ok: true } : { ok: false, short: Object.fromEntries((out.short ?? []).map((s) => [s.id, s.left])) };
    } catch (e) {
      if (!notSetUp(e)) console.error("[stock] not taken for", order, message(e));
      return { ok: true };
    }
  }
  if (!memoryAllowed()) return { ok: true };
  const before = mem.orders.get(order);
  if (before?.state === "taken" || (before && !again)) return { ok: true };
  const counted = lines.filter((l) => mem.counts.has(l.variantId));
  const short = counted.filter((l) => mem.counts.get(l.variantId)! < l.qty);
  if (short.length) return { ok: false, short: Object.fromEntries(short.map((l) => [l.variantId, mem.counts.get(l.variantId)!])) };
  for (const l of counted) mem.counts.set(l.variantId, mem.counts.get(l.variantId)! - l.qty);
  mem.orders.set(order, { state: "taken", taken: counted });
  return { ok: true };
}

// Whether there is enough now, without taking any. Unknown counts as enough.
export async function shortNow(lines: StockLine[]): Promise<StockTaken> {
  const { counts } = await readStock().catch(() => ({ counts: {} as Counts }));
  const short = lines.filter((l) => counts[l.variantId] !== undefined && counts[l.variantId] < l.qty);
  return short.length ? { ok: false, short: Object.fromEntries(short.map((l) => [l.variantId, counts[l.variantId]])) } : { ok: true };
}

// Puts back what a cancelled order took, once. Never throws.
export async function returnStock(order: string): Promise<void> {
  const db = database();
  if (db) {
    try {
      await rest(db, "rpc/return_stock", { method: "POST", body: JSON.stringify({ p_order: order }) });
    } catch (e) {
      if (!notSetUp(e)) console.error("[stock] not put back for", order, message(e));
    }
    return;
  }
  const entry = mem.orders.get(order);
  if (entry?.state !== "taken") return;
  for (const l of entry.taken) if (mem.counts.has(l.variantId)) mem.counts.set(l.variantId, mem.counts.get(l.variantId)! + l.qty);
  entry.state = "returned";
}

// "Sakinalu (250 g pack): only 2 left"
export function shortText(short: Counts): string {
  return Object.entries(short)
    .map(([id, left]) => {
      const ref = findVariant(id);
      return `${ref ? `${ref.product.name} (${ref.variant.label})` : id}: ${left > 0 ? `only ${left} left` : "sold out"}`;
    })
    .join("; ");
}
