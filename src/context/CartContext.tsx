"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { SITE_CONFIG } from "@/data/config";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { findVariant } from "@/data/skus";
import { effectivePrice, useStore } from "@/lib/store/store";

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

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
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
    cachedParsed = Array.isArray(parsed) ? (parsed as CartItem[]) : EMPTY_CART;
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
  const items = useMemo(
    () =>
      savedItems.map((item) => {
        const catalogPrice = findVariant(item.variantId)?.variant.price ?? item.price;
        const price = effectivePrice(store, item.variantId, catalogPrice);
        return price === item.price ? item : { ...item, price };
      }),
    [savedItems, store],
  );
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
      const next =
        idx >= 0
          ? current.map((item, i) =>
              i === idx ? { ...item, qty: item.qty + qty } : item,
            )
          : [...current, { ...newItem, qty }];
      writeCart(next);
    },
    [],
  );

  const setQty = useCallback((variantId: string, qty: number) => {
    const current = readCartSnapshot();
    const next =
      qty <= 0
        ? current.filter((item) => item.variantId !== variantId)
        : current.map((item) =>
            item.variantId === variantId ? { ...item, qty } : item,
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

  const { totalCount, subtotal, hasUnpricedItems } = useMemo(() => {
    let count = 0;
    let sum = 0;
    let unpriced = !SITE_CONFIG.showStarterPrices;
    for (const item of items) {
      count += item.qty;
      if (typeof item.price === "number" && SITE_CONFIG.showStarterPrices) {
        sum += item.price * item.qty;
      } else {
        unpriced = true;
      }
    }
    return { totalCount: count, subtotal: sum, hasUnpricedItems: unpriced };
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalCount,
      subtotal,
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
