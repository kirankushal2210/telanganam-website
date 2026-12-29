"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { SITE_CONFIG } from "@/data/config";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { findVariant } from "@/data/skus";
import {
  availableQty,
  effectivePrice,
  isHidden,
  readStore,
  useStore,
} from "@/lib/store/store";
import { expireUnpaidOrders } from "@/lib/store/orders";
import { refreshStock } from "@/lib/store/stock";
import { cleanBag, orderableQty } from "@/lib/cart-clean";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  te: string;
  image: string;
  variantId: string;
  variantLabel: string;
  unitLabel: string;
  price: number | null;
  qty: number;
}

// What the bag shows beside each line, worked out fresh from stock and prices
export interface BagLine extends CartItem {
  // Price when it was added, when today's price is different
  addedPrice: number | null;
  // Most that can be in the bag: stock, capped at the per-order limit;
  // null until stock has loaded
  maxQty: number | null;
  problem: "unavailable" | "sold-out" | "too-many" | null;
}

interface CartContextValue {
  items: BagLine[];
  totalCount: number;
  subtotal: number;
  // Some lines are sold out or no longer sold, so they are left out of the total
  hasExcludedLines: boolean;
  hasUnpricedItems: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  getVariantQty: (variantId: string) => number;
  whatsappPreviewMessage: string | null;
  dispatchWhatsApp: (message: string) => void;
  closeWhatsAppPreview: () => void;
}

const STORAGE_KEY = "telanganam_cart_v1";
const CART_EVENT = "telanganam-cart-updated";
const EMPTY_CART: CartItem[] = [];

let cachedRaw: string | null = null;
let cachedParsed: CartItem[] = EMPTY_CART;

function readCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_CART;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = cleanBag(parsed, SITE_CONFIG.maxQtyPerLine);
    return cachedParsed;
  } catch {
    return EMPTY_CART;
  }
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function subscribeToCart(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onChange = () => callback();
  window.addEventListener("storage", onChange);
  window.addEventListener(CART_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CART_EVENT, onChange);
  };
}

function writeCart(nextItems: CartItem[]) {
  try {
    const serialized = JSON.stringify(nextItems);
    cachedRaw = serialized;
    cachedParsed = nextItems;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

// Most of a size the bag may hold right now
function clampQty(variantId: string, qty: number) {
  const available = availableQty(readStore(), variantId);
  const max = Math.min(available ?? qty, SITE_CONFIG.maxQtyPerLine);
  return Math.min(qty, max);
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const savedItems = useSyncExternalStore(
    subscribeToCart,
    readCartSnapshot,
    getServerSnapshot,
  );
  const store = useStore();
  // The bag keeps what was added, but always shows today's price: a staff
  // price change reaches the drawer, bag page and totals straight away
  const items = useMemo<BagLine[]>(
    () =>
      savedItems.map((item) => {
        const ref = findVariant(item.variantId);
        const catalogPrice = ref?.variant.price ?? item.price;
        const price = effectivePrice(store, item.variantId, catalogPrice);
        const available = availableQty(store, item.variantId);
        const maxQty =
          available === null ? null : Math.min(available, SITE_CONFIG.maxQtyPerLine);
        const problem: BagLine["problem"] =
          !ref || (ref && isHidden(store, ref.product.id))
            ? "unavailable"
            : maxQty === null
              ? null
              : maxQty <= 0
                ? "sold-out"
                : item.qty > maxQty
                  ? "too-many"
                  : null;
        return {
          ...item,
          // Name, photo and size label from today's catalogue, so a renamed
          // photo never shows broken in the bag
          ...(ref
            ? {
                name: ref.product.name,
                te: ref.product.te,
                image: ref.product.image,
                slug: ref.product.slug,
                variantLabel: ref.variant.label,
              }
            : {}),
          price,
          addedPrice:
            typeof item.price === "number" && typeof price === "number" && item.price !== price
              ? item.price
              : null,
          maxQty,
          problem,
        };
      }),
    [savedItems, store],
  );

  // Unpaid orders past the payment window are cancelled when the site opens
  // and every 10 minutes while it stays open
  useEffect(() => {
    if (!store.ready) return;
    expireUnpaidOrders();
    const timer = window.setInterval(() => expireUnpaidOrders(), 10 * 60_000);
    return () => window.clearInterval(timer);
  }, [store.ready]);

  // The shop's stock: when the site opens, every minute while it is on
  // screen, and when the customer comes back to it
  useEffect(() => {
    if (!store.ready) return;
    const ifVisible = () => {
      if (document.visibilityState === "visible") void refreshStock();
    };
    void refreshStock();
    const timer = window.setInterval(ifVisible, 60_000);
    document.addEventListener("visibilitychange", ifVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", ifVisible);
    };
  }, [store.ready]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [whatsappPreviewMessage, setWhatsappPreviewMessage] = useState<
    string | null
  >(null);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(
    () => setIsDrawerOpen((prev) => !prev),
    [],
  );

  const addItem = useCallback(
    (newItem: Omit<CartItem, "qty">, qty = 1) => {
      const current = readCartSnapshot();
      const idx = current.findIndex((i) => i.variantId === newItem.variantId);
      const have = idx >= 0 ? current[idx].qty : 0;
      const wanted = clampQty(newItem.variantId, have + qty);
      if (wanted <= have) return;
      const next =
        idx >= 0
          ? current.map((item, i) => (i === idx ? { ...item, qty: wanted } : item))
          : [...current, { ...newItem, qty: wanted }];
      writeCart(next);
    },
    [],
  );

  const setQty = useCallback((variantId: string, qty: number) => {
    const current = readCartSnapshot();
    const line = current.find((item) => item.variantId === variantId);
    // Going up never passes stock or the per-order limit; going down always works
    const wanted = line && qty > line.qty ? Math.max(line.qty, clampQty(variantId, qty)) : qty;
    const next =
      wanted <= 0
        ? current.filter((item) => item.variantId !== variantId)
        : current.map((item) =>
            item.variantId === variantId ? { ...item, qty: wanted } : item,
          );
    writeCart(next);
  }, []);

  const removeItem = useCallback((variantId: string) => {
    const current = readCartSnapshot();
    writeCart(current.filter((item) => item.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    writeCart([]);
  }, []);

  const getVariantQty = useCallback(
    (variantId: string) => {
      return items.find((i) => i.variantId === variantId)?.qty ?? 0;
    },
    [items],
  );

  const dispatchWhatsApp = useCallback((message: string) => {
    const url = getWhatsAppUrl(message);
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    setWhatsappPreviewMessage(message);
  }, []);

  const closeWhatsAppPreview = useCallback(() => {
    setWhatsappPreviewMessage(null);
  }, []);

  // The total counts only what can be ordered now: sold-out and withdrawn
  // lines stay in the bag (with a note) but not in the total
  const { totalCount, subtotal, hasUnpricedItems, hasExcludedLines } = useMemo(() => {
    let count = 0;
    let sum = 0;
    let excluded = false;
    let unpriced = !SITE_CONFIG.showStarterPrices;
    for (const item of items) {
      count += item.qty;
      const qty = orderableQty(item);
      if (qty < item.qty) excluded = true;
      if (typeof item.price === "number" && SITE_CONFIG.showStarterPrices) {
        sum += item.price * qty;
      } else {
        unpriced = true;
      }
    }
    return { totalCount: count, subtotal: sum, hasUnpricedItems: unpriced, hasExcludedLines: excluded };
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalCount,
      subtotal,
      hasExcludedLines,
      hasUnpricedItems,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      setQty,
      removeItem,
      clearCart,
      getVariantQty,
      whatsappPreviewMessage,
      dispatchWhatsApp,
      closeWhatsAppPreview,
    }),
    [
      items,
      totalCount,
      subtotal,
      hasExcludedLines,
      hasUnpricedItems,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      setQty,
      removeItem,
      clearCart,
      getVariantQty,
      whatsappPreviewMessage,
      dispatchWhatsApp,
      closeWhatsAppPreview,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
