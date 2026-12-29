"use client";

import { useSyncExternalStore } from "react";
import { ALL_VARIANTS, findVariant } from "@/data/skus";
import { addDays, istDate } from "@/lib/store/dates";
import type { StoreState } from "@/lib/store/types";

/* The shop's data, saved in this browser (localStorage).

   Every page reads and writes through the functions in src/lib/store. Orders
   and stock live on the shop's server; what is here is this device's own copy
   of them. Prices, coupons and hidden products are still only on the device. */

const STORAGE_KEY = "telanganam_store_v1";
const STORE_EVENT = "telanganam-store-updated";

// Shown on the server and during the first paint, before the browser copy
// is read: no stock figures, so nothing renders as sold out by mistake
const PLACEHOLDER: StoreState = {
  version: 3,
  ready: false,
  seededAt: "",
  stock: {},
  stockKnown: false,
  lowStockLimit: {},
  priceOverrides: {},
  hiddenProducts: [],
  orders: [],
  enquiries: [],
  coupons: [],
  counters: { order: 0, enquiry: 0 },
};

function seed(): StoreState {
  return {
    ...PLACEHOLDER,
    ready: true,
    seededAt: new Date().toISOString(),
    lowStockLimit: startingLimits(),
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
        expiresOn: addDays(istDate(), 60),
        usageLimit: 200,
        used: 0,
        active: true,
      },
    ],
  };
}

// "Only 3 left" shows at this many or fewer
function startingLimits(): Record<string, number> {
  return Object.fromEntries(
    ALL_VARIANTS.map(({ product, variant, meta }) => [variant.id, meta.isFood ? 5 : product.category === "handlooms" ? 2 : 3]),
  );
}

// Brings an older saved copy up to date, keeping its orders and enquiries.
// Versions 1 and 2 held made-up stock and food batches; the real counts come
// from the server.
function upgrade(saved: unknown): StoreState | null {
  const s = saved as { version?: number } | null;
  if (!s) return null;
  if (s.version === 3) return saved as StoreState;
  if (s.version !== 1 && s.version !== 2) return null;
  const { batches, ...old } = saved as Omit<StoreState, "version"> & { batches?: unknown };
  void batches;
  return {
    ...old,
    version: 3,
    stock: {},
    stockKnown: false,
    // WELCOME10 became a first-order code after some copies were saved
    coupons: old.coupons.map((c) => (c.code === "WELCOME10" && c.oncePerCustomer === undefined ? { ...c, oncePerCustomer: true } : c)),
  };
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

// How many of a size can be sold now: Infinity when staff have not counted it,
// null before the server's counts are here
export function availableQty(state: StoreState, variantId: string): number | null {
  if (!state.ready || !state.stockKnown) return null;
  if (!findVariant(variantId)) return 0;
  return state.stock[variantId] ?? Number.POSITIVE_INFINITY;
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
