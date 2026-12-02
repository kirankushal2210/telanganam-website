"use client";

import { useSyncExternalStore } from "react";
import { INR, isCurrency } from "@/lib/international";

/* The currency a visitor chose for the "≈" amounts beside rupee prices.
   Kept in the browser, like the bag; the server never sees it. */

const KEY = "telanganam_currency_v1";
const listeners = new Set<() => void>();

function read(): string {
  try {
    const v = window.localStorage.getItem(KEY) ?? INR;
    return isCurrency(v) ? v : INR;
  } catch {
    return INR;
  }
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) fn();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export function setCurrency(code: string) {
  const v = isCurrency(code) ? code : INR;
  try {
    window.localStorage.setItem(KEY, v);
  } catch {}
  listeners.forEach((fn) => fn());
}

// "INR" until the browser has loaded, then the saved choice
export function useCurrency(): string {
  return useSyncExternalStore(subscribe, read, () => INR);
}
