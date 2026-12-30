"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { PRODUCTS } from "@/data/catalog";
import { findVariant } from "@/data/skus";

/* The shop's real prices and hidden products in Admin, read from the
   website's server (/api/staff/shelf) when the page opens, every minute while
   it is on screen, and after every change. */

type ShelfState = "loading" | "ready" | "signed-out" | "not-set-up" | "failed";

export interface StaffShelf {
  state: ShelfState;
  // What customers pay for a size; null when it has no price
  priceOf: (variantId: string) => number | null;
  isHidden: (productId: string) => boolean;
  // null: back to the website's own price
  savePrice: (variantId: string, price: number | null) => Promise<void>;
  saveHidden: (productId: string, hidden: boolean) => Promise<void>;
}

const rupees = (n: number | null) => (n === null ? "no price" : `₹${n.toLocaleString("en-IN")}`);

// true for a product customers can see, not a sample made in Admin
export const inShop = (productId: string) => PRODUCTS.some((p) => p.id === productId);

// null when it is saved, else what went wrong
async function send(change: object): Promise<string | null> {
  try {
    const res = await fetch("/api/staff/shelf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(change),
      signal: AbortSignal.timeout(20_000),
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    return res.ok && data?.ok ? null : (data?.error ?? "The change was not saved. Please try again.");
  } catch {
    return "The change was not saved: the server could not be reached. Check your internet and try again.";
  }
}

export function useStaffShelf(): StaffShelf {
  const [shelf, setShelf] = useState<{ prices: Record<string, number>; hidden: string[] }>({ prices: {}, hidden: [] });
  const [state, setState] = useState<ShelfState>("loading");
  // Only the newest answer counts, so a slow one can't undo a later change
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const mine = ++latest.current;
    let next: ShelfState = "failed";
    let read: { prices: Record<string, number>; hidden: string[] } | null = null;
    try {
      const res = await fetch("/api/staff/shelf", { cache: "no-store", signal: AbortSignal.timeout(15_000) });
      if (res.status === 401) next = "signed-out";
      else if (res.ok) {
        const data = (await res.json()) as { connected: boolean; prices: Record<string, number>; hidden: string[] };
        next = data.connected ? "ready" : "not-set-up";
        read = { prices: data.prices, hidden: data.hidden };
      }
    } catch {}
    if (mine !== latest.current) return;
    if (read) setShelf(read);
    setState(next);
  }, []);

  useEffect(() => {
    const ifVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const first = setTimeout(ifVisible, 0);
    const timer = setInterval(ifVisible, 60_000);
    document.addEventListener("visibilitychange", ifVisible);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", ifVisible);
    };
  }, [refresh]);

  // Saves a change and offers to put back what was there
  const change = useCallback(
    async (next: object, before: object, done: string) => {
      const error = await send(next);
      if (error) toast.error(error);
      else {
        toast.success(done, {
          action: {
            label: "Undo",
            onClick: async () => {
              const failed = await send(before);
              if (failed) toast.error(failed);
              await refresh();
            },
          },
        });
      }
      await refresh();
    },
    [refresh],
  );

  const priceOf = (variantId: string) => shelf.prices[variantId] ?? findVariant(variantId)?.variant.price ?? null;
  return {
    state,
    priceOf,
    isHidden: (productId) => shelf.hidden.includes(productId),
    savePrice: (variantId, price) => {
      const ref = findVariant(variantId);
      const name = ref ? `${ref.product.name}, ${ref.variant.label}` : variantId;
      return change(
        { variantId, price },
        { variantId, price: shelf.prices[variantId] ?? null },
        `${name}: ${rupees(priceOf(variantId))} → ${rupees(price ?? ref?.variant.price ?? null)}`,
      );
    },
    saveHidden: (productId, hidden) =>
      change(
        { productId, hidden },
        { productId, hidden: !hidden },
        `${PRODUCTS.find((p) => p.id === productId)?.name ?? "Product"} is ${hidden ? "hidden from" : "back in"} the shop`,
      ),
  };
}

const PROBLEM: Partial<Record<ShelfState, string>> = {
  "signed-out": "Sign in as staff on the Orders page to change prices or hide products.",
  "not-set-up": "Prices can't be changed yet: the product changes table is not in the database. Until then the shop uses the website's own prices.",
  failed: "Prices could not be read just now. What you see below may be old. It tries again every minute.",
};

export function ShelfNotice({ state }: { state: ShelfState }) {
  const text = PROBLEM[state];
  return text ? (
    <p role="status" className="rounded-md border border-[#C58B2A]/40 bg-[#C58B2A]/[0.08] px-3 py-2 text-[13px] text-[#6B4A12]">
      {text}
    </p>
  ) : null;
}

// One size's price: type it and press Enter. Empty goes back to the website's
// own price
export function PriceBox({ variantId, name, shelf }: { variantId: string; name: string; shelf: StaffShelf }) {
  const price = shelf.priceOf(variantId);
  // null while the box shows the saved price
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const saveTyped = async () => {
    if (draft === null || saving) return;
    const text = draft.trim().replace(/,/g, "");
    if (text && !/^[1-9]\d{0,6}$/.test(text)) {
      toast.error("Enter a price in whole rupees, 1 or more.");
      return setDraft(null);
    }
    const next = text ? Number(text) : null;
    if (next !== price) {
      setSaving(true);
      await shelf.savePrice(variantId, next);
      setSaving(false);
    }
    setDraft(null);
  };

  return (
    <div className="inline-flex items-center rounded-md border border-[#E6E2D8] bg-[#FAF8F4]">
      <span aria-hidden="true" className="px-1.5 text-xs text-[#6B665E]">
        ₹
      </span>
      <Input
        inputMode="numeric"
        value={draft ?? (price === null ? "" : String(price))}
        placeholder="No price"
        aria-label={`Price in rupees: ${name}`}
        disabled={shelf.state !== "ready" || saving}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={saveTyped}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setDraft(null);
        }}
        className="ledger-mono h-8 w-[72px] rounded-none rounded-r-md border-y-0 border-r-0 border-l border-[#E6E2D8] bg-white px-1.5 text-right text-xs shadow-none placeholder:font-sans placeholder:text-[11px]"
      />
    </div>
  );
}
