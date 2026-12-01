/* The bag is saved in the browser, so what comes back can be from an older
   version of the site, half-written, or edited by hand. This keeps only
   lines that make sense: a size id, a whole quantity from 1 up to the
   per-order limit, and one line per size. Prices here are only what the
   bag showed when added; the bag and checkout always price from the
   catalogue. */

export interface SavedBagLine {
  productId: string;
  slug: string;
  name: string;
  te: string;
  image: string;
  variantId: string;
  variantLabel: string;
  unitLabel: string;
  price: number | null;
  qty: number;
}

const text = (v: unknown, max = 200) => (typeof v === "string" ? v.slice(0, max) : "");

export function cleanBag(raw: unknown, maxQtyPerLine: number): SavedBagLine[] {
  if (!Array.isArray(raw)) return [];
  const byVariant = new Map<string, SavedBagLine>();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const e = entry as Record<string, unknown>;
    const variantId = text(e.variantId, 80).trim();
    const qty = Math.floor(Number(e.qty));
    if (!variantId || !Number.isFinite(qty) || qty < 1) continue;
    const price = typeof e.price === "number" && Number.isFinite(e.price) && e.price >= 0 ? e.price : null;
    const existing = byVariant.get(variantId);
    if (existing) {
      existing.qty = Math.min(existing.qty + qty, maxQtyPerLine);
      continue;
    }
    byVariant.set(variantId, {
      productId: text(e.productId, 80),
      slug: text(e.slug, 120),
      name: text(e.name),
      te: text(e.te),
      image: text(e.image, 300),
      variantId,
      variantLabel: text(e.variantLabel),
      unitLabel: text(e.unitLabel, 60),
      price,
      qty: Math.min(qty, maxQtyPerLine),
    });
  }
  return [...byVariant.values()];
}

// Quantity of a bag line that can actually be ordered, for the total
export function orderableQty(line: { qty: number; maxQty: number | null; problem: string | null }): number {
  if (line.problem === "unavailable" || line.problem === "sold-out") return 0;
  if (line.problem === "too-many" && line.maxQty !== null) return Math.max(0, line.maxQty);
  return line.qty;
}
