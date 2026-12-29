"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { findVariant } from "@/data/skus";

/* The shop's real stock in Admin, read from the website's server
   (/api/staff/stock) when the page opens, every minute while it is on screen,
   and after every change. */

export type StockState = "loading" | "ready" | "signed-out" | "not-set-up" | "failed";

export interface StaffStock {
  state: StockState;
  // A size that is missing has no count and sells without a limit
  counts: Record<string, number>;
  // true when the server has saved it
  save: (variantId: string, qty: number | null) => Promise<boolean>;
}

export function useStaffStock(): StaffStock {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [state, setState] = useState<StockState>("loading");
  // Only the newest answer counts, so a slow one can't undo a later change
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const mine = ++latest.current;
    let next: StockState = "failed";
    let read: Record<string, number> | null = null;
    try {
      const res = await fetch("/api/staff/stock", { cache: "no-store", signal: AbortSignal.timeout(15_000) });
      if (res.status === 401) next = "signed-out";
      else if (res.ok) {
        const data = (await res.json()) as { connected: boolean; counts: Record<string, number> };
        next = data.connected ? "ready" : "not-set-up";
        read = data.counts;
      }
    } catch {}
    if (mine !== latest.current) return;
    if (read) setCounts(read);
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

  const save = useCallback(
    async (variantId: string, qty: number | null) => {
      const ref = findVariant(variantId);
      const name = ref ? `${ref.product.name}, ${ref.variant.label}` : variantId;
      let error = "The count was not saved: the server could not be reached. Check your internet and try again.";
      let saved = false;
      try {
        const res = await fetch("/api/staff/stock", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variantId, qty, was: counts[variantId] ?? null }),
          signal: AbortSignal.timeout(20_000),
        });
        const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
        saved = res.ok && data?.ok === true;
        if (data?.error) error = data.error;
      } catch {}
      if (saved) toast.success(qty === null ? `${name}: no longer counted` : `${name}: ${qty} in stock`);
      else toast.error(error);
      await refresh();
      return saved;
    },
    [counts, refresh],
  );

  return { state, counts, save };
}

const PROBLEM: Partial<Record<StockState, string>> = {
  "signed-out": "Sign in as staff on the Orders page to see and change stock.",
  "not-set-up": "Stock can't be saved yet: the stock table is not in the database. Until then every size sells without a limit.",
  failed: "Stock could not be read just now. The counts below may be old. It tries again every minute.",
};

export function StockNotice({ state }: { state: StockState }) {
  const text = PROBLEM[state];
  return text ? (
    <p role="status" className="rounded-md border border-[#C58B2A]/40 bg-[#C58B2A]/[0.08] px-3 py-2 text-[13px] text-[#6B4A12]">
      {text}
    </p>
  ) : null;
}

// One size's count: type it and press Enter, or use − and +
export function StockCount({ variantId, name, stock }: { variantId: string; name: string; stock: StaffStock }) {
  const count = stock.counts[variantId] ?? null;
  const shown = count === null ? "" : String(count);
  // null while the box shows the saved count
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const off = stock.state !== "ready" || saving;

  const save = async (qty: number | null) => {
    if (qty === count) return setDraft(null);
    setSaving(true);
    await stock.save(variantId, qty);
    setDraft(null);
    setSaving(false);
  };
  const saveTyped = () => {
    if (draft === null || saving) return;
    const text = draft.trim();
    if (!text) return void save(null);
    if (/^\d{1,5}$/.test(text)) return void save(Number(text));
    toast.error("Enter a whole number, 0 or more.");
    setDraft(null);
  };
  const STEP =
    "flex h-8 w-7 cursor-pointer items-center justify-center text-[#6B665E] hover:text-[#141311] disabled:cursor-default disabled:opacity-40";

  return (
    <div className="inline-flex items-center rounded-md border border-[#E6E2D8] bg-[#FAF8F4]">
      <button type="button" className={STEP} disabled={off || !count} onClick={() => save((count ?? 0) - 1)} aria-label={`One fewer: ${name}`}>
        <Minus className="size-3" />
      </button>
      <Input
        inputMode="numeric"
        value={draft ?? shown}
        placeholder="No count"
        aria-label={`In stock: ${name}`}
        disabled={off}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={saveTyped}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setDraft(null);
        }}
        className="ledger-mono h-8 w-[68px] rounded-none border-x border-y-0 border-[#E6E2D8] bg-white px-1 text-center text-xs shadow-none placeholder:font-sans placeholder:text-[11px]"
      />
      <button type="button" className={STEP} disabled={off} onClick={() => save((count ?? 0) + 1)} aria-label={`One more: ${name}`}>
        <Plus className="size-3" />
      </button>
    </div>
  );
}
