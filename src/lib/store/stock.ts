"use client";

import { readStore, updateStore } from "@/lib/store/store";

/* Keeps this device's copy of the shop's stock in line with its server
   (GET /api/stock). The server checks the real count again when an order is
   placed, so a copy that is a minute old can't sell what isn't there. */

function keepStock(stock: Record<string, number>, closed: boolean) {
  const now = readStore();
  const ids = Object.keys(stock);
  const same = now.stockKnown && (now.closed ?? false) === closed && ids.length === Object.keys(now.stock).length && ids.every((id) => now.stock[id] === stock[id]);
  if (!same) updateStore((s) => ({ ...s, stock, closed, stockKnown: true }));
}

export async function refreshStock(): Promise<void> {
  try {
    const res = await fetch("/api/stock", { signal: AbortSignal.timeout(6000) });
    const data = (await res.json()) as { ok?: boolean; open?: boolean; counts?: Record<string, number> };
    if (res.ok && data.ok && data.counts) return keepStock(data.counts, data.open === false);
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
