"use client";

import type { Shelf } from "@/lib/pricing";
import { readStore, updateStore } from "@/lib/store/store";

/* Keeps this device's copy of the shop's stock, prices and hidden products in
   line with its server (GET /api/stock). The server checks the real count and
   price again when an order is placed, so a copy that is a minute old can't
   sell what isn't there or at an old price. */

const sameNumbers = (a: Record<string, number>, b: Record<string, number>) => {
  const ids = Object.keys(a);
  return ids.length === Object.keys(b).length && ids.every((id) => a[id] === b[id]);
};
const sameIds = (a: string[], b: string[]) => a.length === b.length && a.every((id) => b.includes(id));

function keepStock(stock: Record<string, number>, shelf: Shelf, closed: boolean) {
  const now = readStore();
  const same =
    now.stockKnown &&
    (now.closed ?? false) === closed &&
    sameNumbers(stock, now.stock) &&
    sameNumbers(shelf.prices, now.priceOverrides) &&
    sameIds(shelf.hidden, now.hiddenProducts);
  if (!same) updateStore((s) => ({ ...s, stock, priceOverrides: shelf.prices, hiddenProducts: shelf.hidden, closed, stockKnown: true }));
}

// fresh: past the shared cache, for when this copy turned out to be old
export async function refreshStock(fresh = false): Promise<void> {
  try {
    const res = await fetch(`/api/stock${fresh ? `?at=${Date.now()}` : ""}`, { signal: AbortSignal.timeout(6000) });
    const data = (await res.json()) as { ok?: boolean; open?: boolean; counts?: Record<string, number> } & Partial<Shelf>;
    if (res.ok && data.ok && data.counts) {
      return keepStock(data.counts, { prices: data.prices ?? {}, hidden: data.hidden ?? [] }, data.open === false);
    }
    if (data.open === false) return noteClosed();
  } catch {}
  // No answer: go on with the last counts, or without any
  if (!readStore().stockKnown) updateStore((s) => ({ ...s, stockKnown: true }));
}

// The server said the shop takes no orders yet
export function noteClosed() {
  updateStore((s) => ({ ...s, closed: true, stockKnown: true }));
}

// What the server said is left when it refused an order
export function noteShort(short: Record<string, number>) {
  updateStore((s) => ({ ...s, stock: { ...s.stock, ...short }, stockKnown: true }));
}
