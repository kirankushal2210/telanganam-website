"use client";

import {
  availableQty,
  effectivePrice,
  isHidden,
  lowStockLimit,
  sellableBatches,
  useStore,
} from "@/lib/store/store";

export interface VariantStock {
  // null until the browser copy has loaded (server render, first paint)
  available: number | null;
  soldOut: boolean;
  low: boolean;
  price: number | null;
  // Food: the batch that ships next
  nextBatch: { code: string; madeOn: string; bestBefore: string } | null;
}

export function useVariantStock(
  variantId: string,
  catalogPrice: number | null,
): VariantStock {
  const state = useStore();
  const available = availableQty(state, variantId);
  const next = sellableBatches(state, variantId)[0];
  return {
    available,
    soldOut: available !== null && available <= 0,
    low:
      available !== null &&
      available > 0 &&
      available <= lowStockLimit(state, variantId),
    price: effectivePrice(state, variantId, catalogPrice),
    nextBatch: next
      ? { code: next.code, madeOn: next.madeOn, bestBefore: next.bestBefore }
      : null,
  };
}

// Product ids staff have taken off the site
export function useHiddenProducts(): (productId: string) => boolean {
  const state = useStore();
  return (productId) => isHidden(state, productId);
}
