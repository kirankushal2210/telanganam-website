"use client";

import { useSyncExternalStore } from "react";
import { ALL_VARIANTS, findVariant } from "@/data/skus";
import { addDays, istDate } from "@/lib/store/dates";
import type { Batch, StoreState } from "@/lib/store/types";

/* The shop's data, saved in this browser (localStorage).

   This is the stand-in for the database until Supabase is connected: every
   page reads and writes through the functions in src/lib/store, so swapping
   this file for database calls leaves the pages unchanged. Until then, each
   phone or computer has its own copy: an order placed on a phone shows in
   the staff admin on that same phone. */

const STORAGE_KEY = "telanganam_store_v1";
const STORE_EVENT = "telanganam-store-updated";

// Shown on the server and during the first paint, before the browser copy
// is read: no stock figures, so nothing renders as sold out by mistake
const PLACEHOLDER: StoreState = {
  version: 2,
  ready: false,
  seededAt: "",
  stock: {},
  batches: [],
  lowStockLimit: {},
  priceOverrides: {},
  hiddenProducts: [],
  orders: [],
  enquiries: [],
  coupons: [],
  counters: { order: 0, enquiry: 0, batch: 0 },
};

// Demo starting stock for non-food sizes. Staff replace these with real
// counts in Admin > Stock & batches; the bag never allows more than this.
function startingStock(product: { id: string; category: string; subType?: string }) {
  if (product.category === "handlooms") return product.subType === "fabric" ? 60 : 20;
  return product.id === "telanganam-utsav-hamper" ? 15 : 30;
}

// Starting stock so the shop and admin have something to show
function seed(): StoreState {
  const today = istDate();
  const stock: Record<string, number> = {};
  const lowStockLimit: Record<string, number> = {};
  const batches: Batch[] = [];
  let batchNo = 0;

  ALL_VARIANTS.forEach(({ product, variant, meta }, i) => {
    if (meta.isFood) {
      lowStockLimit[variant.id] = 5;
      batchNo += 1;
      const madeOn = addDays(today, -((i % 4) + 2));
      batches.push({
        id: `b${batchNo}`,
        variantId: variant.id,
        code: `B${madeOn.replace(/-/g, "").slice(2)}-${String(batchNo).padStart(2, "0")}`,
        madeOn,
        bestBefore: addDays(madeOn, meta.shelfLifeDays ?? 30),
        qty: 12 + ((i * 7) % 20),
      });
      return;
    }
    lowStockLimit[variant.id] = product.category === "handlooms" ? 2 : 3;
    stock[variant.id] = startingStock(product);
  });

  return {
    ...PLACEHOLDER,
    ready: true,
    seededAt: new Date().toISOString(),
    stock,
    batches,
    lowStockLimit,
    coupons: [
      {
        code: "WELCOME10",
        kind: "percent",
        value: 10,
        minOrder: 499,
        expiresOn: null,
        usageLimit: null,
        used: 0,
        active: true,
        oncePerCustomer: true,
      },
      {
        code: "PANDUGA100",
        kind: "flat",
        value: 100,
        minOrder: 999,
        expiresOn: addDays(today, 60),
        usageLimit: 200,
        used: 0,
        active: true,
      },
    ],
    counters: { order: 0, enquiry: 0, batch: batchNo },
  };
}

// Brings an older saved copy up to date, keeping its orders and enquiries.
// Version 1 started handlooms at 1–3 pieces, so the bag stopped at 2 or 3;
// version 2 tops non-food stock up to the new starting counts.
function upgrade(saved: unknown): StoreState | null {
  const s = saved as { version?: number } | null;
  if (!s) return null;
  if (s.version === 2) {
    const v2 = saved as StoreState;
    // WELCOME10 became a first-order code after v2 copies were saved
    const needsFlag = v2.coupons.some((c) => c.code === "WELCOME10" && c.oncePerCustomer === undefined);
    return needsFlag
      ? { ...v2, coupons: v2.coupons.map((c) => (c.code === "WELCOME10" && c.oncePerCustomer === undefined ? { ...c, oncePerCustomer: true } : c)) }
      : v2;
  }
  if (s.version !== 1) return null;
  const old = saved as Omit<StoreState, "version">;
  const stock = { ...old.stock };
  for (const { product, variant, meta } of ALL_VARIANTS) {
    if (meta.isFood) continue;
    stock[variant.id] = Math.max(stock[variant.id] ?? 0, startingStock(product));
  }
  return { ...old, version: 2, stock };
}

let cachedRaw: string | null = null;
let cachedState: StoreState = PLACEHOLDER;

export function readStore(): StoreState {
  if (typeof window === "undefined") return PLACEHOLDER;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw && raw === cachedRaw) return cachedState;
    if (!raw) {
      const fresh = seed();
      const serialized = JSON.stringify(fresh);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedState = fresh;
      return fresh;
    }
    const parsed = JSON.parse(raw) as StoreState;
    cachedRaw = raw;
    const current = upgrade(parsed);
    cachedState = current ? { ...current, ready: true } : seed();
    if (current !== parsed) {
      cachedRaw = JSON.stringify(cachedState);
      window.localStorage.setItem(STORAGE_KEY, cachedRaw);
    }
    return cachedState;
  } catch {
    // Storage blocked (private mode): work from memory for this visit
    if (!cachedState.ready) cachedState = seed();
    return cachedState;
  }
}

function writeStore(next: StoreState) {
  cachedState = next;
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Keep the in-memory copy if storage is full or blocked
  }
  window.dispatchEvent(new Event(STORE_EVENT));
}

// Apply a change and save it. The function gets the latest copy.
export function updateStore(change: (state: StoreState) => StoreState) {
  writeStore(change(readStore()));
}

// Staff admin "Reset demo data"
export function resetStore() {
  writeStore(seed());
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORE_EVENT, callback);
  };
}

const getServerSnapshot = () => PLACEHOLDER;

export function useStore(): StoreState {
  return useSyncExternalStore(subscribe, readStore, getServerSnapshot);
}

/* ---------- Reading stock and prices ---------- */

// Food batches that can still be sold today, oldest best-before first
export function sellableBatches(
  state: StoreState,
  variantId: string,
  todayYmd?: string,
): Batch[] {
  // Nothing to check before the browser copy has loaded (and no clock read
  // during server rendering)
  if (!state.ready) return [];
  const today = todayYmd ?? istDate();
  // Not expired, and enough life left that it arrives fresh
  const lastSellable = addDays(today, findVariant(variantId)?.meta.minDaysLeft ?? 0);
  return state.batches
    .filter((b) => b.variantId === variantId && b.qty > 0 && b.bestBefore >= lastSellable)
    .sort((a, b) => a.bestBefore.localeCompare(b.bestBefore));
}

// How many of a size can be sold now; null before the store has loaded
export function availableQty(state: StoreState, variantId: string): number | null {
  if (!state.ready) return null;
  const meta = findVariant(variantId)?.meta;
  if (!meta) return 0;
  if (meta.isFood) {
    return sellableBatches(state, variantId).reduce((n, b) => n + b.qty, 0);
  }
  return state.stock[variantId] ?? 0;
}

export function lowStockLimit(state: StoreState, variantId: string): number {
  return state.lowStockLimit[variantId] ?? 3;
}

// Staff-set price, or the catalogue price
export function effectivePrice(
  state: StoreState,
  variantId: string,
  catalogPrice: number | null,
): number | null {
  const override = state.priceOverrides[variantId];
  return typeof override === "number" ? override : catalogPrice;
}

export function isHidden(state: StoreState, productId: string): boolean {
  return state.hiddenProducts.includes(productId);
}
