import { PRODUCTS } from "@/data/catalog";
import { findVariant } from "@/data/skus";
import { database, rest } from "@/lib/inbox";
import { memoryAllowed } from "@/lib/kv";
import type { Shelf } from "@/lib/pricing";

/* What staff changed about the products, on the server: a size's price and
   products taken off the site, in Supabase
   (supabase/migrations/0005_product_changes.sql), or this server's memory in
   local tests. Without a change the catalogue in code counts. */

export const MOST_PRICE = 1_000_000;
const KEEP_MS = 5_000;
const NOTHING: Shelf = { prices: {}, hidden: [] };

const message = (e: unknown) => (e instanceof Error ? e.message : e);
// The table isn't in the database yet: the catalogue's own prices count
const notSetUp = (e: unknown) => (e as { status?: number } | null)?.status === 404;

const mem = { prices: new Map<string, number>(), hidden: new Set<string>() };

// connected is false when there is nowhere to keep changes yet. Throws when
// the database is there but did not answer.
export async function readShelf(): Promise<Shelf & { connected: boolean }> {
  const db = database();
  if (!db) {
    if (!memoryAllowed()) return { connected: false, ...NOTHING };
    return { connected: true, prices: Object.fromEntries(mem.prices), hidden: [...mem.hidden] };
  }
  try {
    const rows = (await (await rest(db, "product_changes?select=kind,id,price&limit=1000")).json()) as { kind: string; id: string; price: number | null }[];
    return {
      connected: true,
      prices: Object.fromEntries(rows.flatMap((r) => (r.kind === "price" && r.price ? [[r.id, r.price]] : []))),
      hidden: rows.flatMap((r) => (r.kind === "hidden" ? [r.id] : [])),
    };
  } catch (e) {
    if (notSetUp(e)) return { connected: false, ...NOTHING };
    console.error("[shelf] read failed", message(e));
    throw new Error("The prices could not be read.");
  }
}

/* The same for pricing orders, asked at most every few seconds however many
   customers check out. If the database does not answer, the last known prices
   count; with none known it throws, so an order is never priced on a guess. */
let kept: { at: number; shelf: Shelf } | null = null;
export async function currentShelf(): Promise<Shelf> {
  if (!database()) return readShelf();
  if (kept && Date.now() - kept.at < KEEP_MS) return kept.shelf;
  try {
    const { prices, hidden } = await readShelf();
    kept = { at: Date.now(), shelf: { prices, hidden } };
  } catch (e) {
    if (!kept) throw e;
  }
  return kept.shelf;
}

export type ShelfSaved = { ok: true } | { ok: false; status: 422 | 503; error: string };

// value null takes the change away again
async function save(kind: "price" | "hidden", id: string, value: number | true | null): Promise<ShelfSaved> {
  const db = database();
  if (!db) {
    if (!memoryAllowed()) return { ok: false, status: 503, error: "Price changes are not set up yet." };
    if (kind === "hidden") {
      if (value === null) mem.hidden.delete(id);
      else mem.hidden.add(id);
    } else if (typeof value === "number") mem.prices.set(id, value);
    else mem.prices.delete(id);
    return { ok: true };
  }
  try {
    if (value === null) await rest(db, `product_changes?kind=eq.${kind}&id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
    else {
      await rest(db, "product_changes?on_conflict=kind,id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({ kind, id, price: typeof value === "number" ? value : null, updated_at: new Date().toISOString() }),
      });
    }
    kept = null;
    return { ok: true };
  } catch (e) {
    if (notSetUp(e)) return { ok: false, status: 503, error: "Price changes are not set up yet." };
    console.error("[shelf] change failed", kind, id, message(e));
    return { ok: false, status: 503, error: "The change could not be saved. Please try again." };
  }
}

// null, or the website's own price: back to that price
export async function setPrice(variantId: string, price: number | null): Promise<ShelfSaved> {
  const ref = findVariant(variantId);
  if (!ref) return { ok: false, status: 422, error: "That size is not in the shop." };
  return save("price", variantId, price === ref.variant.price ? null : price);
}

export async function setHidden(productId: string, hidden: boolean): Promise<ShelfSaved> {
  if (!PRODUCTS.some((p) => p.id === productId)) return { ok: false, status: 422, error: "That product is not in the shop." };
  return save("hidden", productId, hidden || null);
}
