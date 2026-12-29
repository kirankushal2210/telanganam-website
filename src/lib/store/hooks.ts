"use client";

import {
  availableQty,
  effectivePrice,
  isHidden,
  lowStockLimit,
  useStore,
} from "@/lib/store/store";

export interface VariantStock {
  // null until the browser copy has loaded (server render, first paint)
  available: number | null;
  soldOut: boolean;
  // The shop takes no orders yet: "Opening soon"
  closed: boolean;
  low: boolean;
  price: number | null;
}

export function useVariantStock(
  variantId: string,
  catalogPrice: number | null,
): VariantStock {
  const state = useStore();
  const available = availableQty(state, variantId);
  return {
    available,
    soldOut: available !== null && available <= 0,
    closed: available !== null && state.closed === true,
    low:
      available !== null &&
      available > 0 &&
      available <= lowStockLimit(state, variantId),
    price: effectivePrice(state, variantId, catalogPrice),
  };
}

// True once the server has said the shop takes no orders yet
export function useShopClosed(): boolean {
  const state = useStore();
  return state.ready && state.stockKnown && state.closed === true;
}

// Product ids staff have taken off the site
export function useHiddenProducts(): (productId: string) => boolean {
  const state = useStore();
  return (productId) => isHidden(state, productId);
}
