"use client";

import { useSyncExternalStore } from "react";
import { PRODUCTS } from "@/data/catalog";
import { useHiddenProducts } from "@/lib/store/hooks";
import { announce } from "@/lib/announce";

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

// False when the browser would not store it (full or blocked): the heart
// simply does not stick, and the caller can say so (WL-8)
function write(ids: string[]): boolean {
  try {
    const raw = JSON.stringify(ids);
    window.localStorage.setItem(KEY, raw);
    cachedRaw = raw;
    cached = ids;
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}

/* The last heart removed, kept for 5 seconds so /wishlist can offer Undo
   (P19, the bag's undo pattern). Module-level, so it works however the heart
   is rendered (the cards are inside ProductGrid). */
const UNDO_MS = 5000;
let lastRemoved: string | null = null;
let undoTimer: number | undefined;
const undoListeners = new Set<() => void>();
function setLastRemoved(id: string | null) {
  lastRemoved = id;
  window.clearTimeout(undoTimer);
  if (id) {
    undoTimer = window.setTimeout(() => {
      lastRemoved = null;
      undoListeners.forEach((l) => l());
    }, UNDO_MS);
  }
  undoListeners.forEach((l) => l());
}

/** Saves or removes a product. Returns false if the browser would not store the change. */
export function toggleWishlist(productId: string): boolean {
  const ids = read();
  const removing = ids.includes(productId);
  const ok = write(removing ? ids.filter((id) => id !== productId) : [...ids, productId]);
  if (ok) setLastRemoved(removing ? productId : null);
  return ok;
}

export function useWishlist() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
  const hidden = useHiddenProducts();
  // The count matches the wishlist page: products no longer sold, or hidden
  // by staff, stay saved but are not counted or shown
  const count = ids.filter((id) => KNOWN.has(id) && !hidden(id)).length;
  return { ids, count, has: (productId: string) => ids.includes(productId), toggle: toggleWishlist };
}

/* Undo for /wishlist (P19, WL-5 / WL-7). `removedId` is the product whose
   heart was just turned off (for 5 seconds), `removedName` its name for the
   status line. `undo()` saves it again and announces WL-7. The heart itself
   already announces WL-5 in the shared polite region, so the visible line
   needs no role="status" of its own. */
export function useUndoableUnsave() {
  const removedId = useSyncExternalStore(
    (cb) => {
      undoListeners.add(cb);
      return () => {
        undoListeners.delete(cb);
      };
    },
    () => lastRemoved,
    () => null,
  );
  const removedName = removedId ? PRODUCTS.find((p) => p.id === removedId)?.name ?? null : null;
  const undo = () => {
    if (!removedId) return;
    toggleWishlist(removedId);
    if (removedName) announce(`${removedName} is back in your wishlist.`);
  };
  return { removedId, removedName, undo };
}
