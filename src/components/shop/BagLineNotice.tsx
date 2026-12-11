"use client";

import React, { useEffect, useRef, useState } from "react";
import { useCart, type BagLine } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { formatInr } from "@/lib/format";
import { Button } from "@/components/ui/Button";

// The note under a bag line when something changed since it was added
export function BagLineNotice({ item }: { item: BagLine }) {
  const { setQty, removeItem } = useCart();
  const NOTE = "mt-2 flex flex-wrap items-center gap-x-2 text-sm font-medium";

  if (item.problem === "unavailable" || item.problem === "sold-out") {
    return (
      <p role="status" className={`${NOTE} text-[var(--semantic-error)]`}>
        {item.problem === "sold-out" ? "Sold out." : "No longer available."}
        <Button variant="danger" onClick={() => removeItem(item.variantId)} className="-my-2">
          Remove
        </Button>
      </p>
    );
  }
  if (item.problem === "too-many" && item.maxQty !== null) {
    const capped = item.maxQty >= SITE_CONFIG.maxQtyPerLine;
    return (
      <p role="status" className={`${NOTE} text-[var(--text-primary)]`}>
        {capped
          ? `You can order up to ${item.maxQty} of one size. For more, ask us for a bulk quote.`
          : `Only ${item.maxQty} left.`}
        <Button variant="quiet" onClick={() => setQty(item.variantId, item.maxQty!)} className="-my-2">
          Change to {item.maxQty}
        </Button>
      </p>
    );
  }
  if (item.addedPrice !== null && typeof item.price === "number") {
    return (
      <p role="status" className="mt-2 text-sm text-[var(--text-muted)] tabular-nums">
        Price changed from {formatInr(item.addedPrice)} to {formatInr(item.price)} since you added it.
      </p>
    );
  }
  return null;
}

// True when + should stop: at stock or the per-order limit
export const atMax = (item: BagLine) => item.maxQty !== null && item.qty >= item.maxQty;

/* Remove with Undo (research §4.2 Danger): a routine remove happens at once,
   with no "Are you sure?", and an Undo stays for 5 seconds. */
export function useUndoableRemove() {
  const { removeItem, addItem } = useCart();
  const [last, setLast] = useState<BagLine | null>(null);
  // After Undo the same line says BN-3 for 5 seconds
  const [back, setBack] = useState<BagLine | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const undoRef = useRef<HTMLButtonElement>(null);
  const focusUndo = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // The removed line's buttons are gone, so focus moves to Undo
  useEffect(() => {
    if (!focusUndo.current) return;
    focusUndo.current = false;
    undoRef.current?.focus();
  });

  const remove = (item: BagLine) => {
    removeItem(item.variantId);
    setBack(null);
    setLast(item);
    focusUndo.current = true;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLast(null), 5000);
  };
  const undo = () => {
    if (!last) return;
    addItem(
      {
        productId: last.productId,
        slug: last.slug,
        name: last.name,
        te: last.te,
        image: last.image,
        variantId: last.variantId,
        variantLabel: last.variantLabel,
        unitLabel: last.unitLabel,
        price: last.addedPrice ?? last.price,
      },
      last.qty,
    );
    window.clearTimeout(timer.current);
    setLast(null);
    setBack(last);
    timer.current = window.setTimeout(() => setBack(null), 5000);
  };

  const notice = (
    <p role="status" aria-live="polite" className="flex min-h-0 flex-wrap items-center gap-x-2 text-[15px] text-[var(--text-primary)]">
      {last ? (
        <>
          <span>
            Removed {last.name} ({last.variantLabel}).
          </span>
          <Button ref={undoRef} variant="quiet" onClick={undo} className="-my-2">
            Undo
          </Button>
        </>
      ) : back ? (
        <span>
          {back.name} ({back.variantLabel}) is back in your bag.
        </span>
      ) : null}
    </p>
  );
  return { remove, notice };
}
