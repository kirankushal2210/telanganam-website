"use client";

import { useSyncExternalStore } from "react";
import { PRODUCTS } from "@/data/catalog";
import { useHiddenProducts } from "@/lib/store/hooks";

const KNOWN = new Set(PRODUCTS.map((p) => p.id));

/* Wishlist: product ids saved in this browser (like the bag), so it needs
   no account. Every open tab and every heart button stays in step. */

const KEY = "telanganam_wishlist_v1";
const EVENT = "telanganam-wishlist-updated";
const EMPTY: string[] = [];

let cachedRaw: string | null = null;
let cached: string[] = EMPTY;

function read(): string[] {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === cachedRaw) return cached;
    cachedRaw = raw;
    const parsed = raw ? JSON.parse(raw) : EMPTY;
    cached = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : EMPTY;
    return cached;
  } catch {
    return EMPTY;
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

function write(ids: string[]) {
  try {
    const raw = JSON.stringify(ids);
    cachedRaw = raw;
    cached = ids;
    window.localStorage.setItem(KEY, raw);
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // Storage full or blocked: the heart simply does not stick
  }
}

export function toggleWishlist(productId: string) {
  const ids = read();
  write(ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId]);
}

export function useWishlist() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
  const hidden = useHiddenProducts();
  // The count matches the wishlist page: products no longer sold, or hidden
  // by staff, stay saved but are not counted or shown
  const count = ids.filter((id) => KNOWN.has(id) && !hidden(id)).length;
  return { ids, count, has: (productId: string) => ids.includes(productId), toggle: toggleWishlist };
}
