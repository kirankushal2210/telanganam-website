"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { OrderChange, StaffOrder } from "@/lib/staff-orders";

/* The real orders in Admin, read from the website's server
   (GET /api/staff/orders): when Admin opens, every minute while it is on
   screen, when staff come back to it, and after every change. */

export type OrdersState =
  | "loading"
  | "ready"
  // Not signed in, or the 12-hour session ended
  | "signed-out"
  // The server or its database did not answer; orders read earlier stay on screen
  | "failed";

interface StaffOrdersValue {
  orders: StaffOrder[];
  state: OrdersState;
  // Orders the server has but could not read
  unreadable: number;
  refreshing: boolean;
  refresh: () => Promise<void>;
  // true when the server has saved it
  change: (order: StaffOrder, change: OrderChange) => Promise<boolean>;
}

const Context = createContext<StaffOrdersValue | null>(null);
const EVERY = 60_000;

export function StaffOrdersProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<StaffOrder[]>([]);
  const [state, setState] = useState<OrdersState>("loading");
  const [unreadable, setUnreadable] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  // Only the newest answer counts, so a slow one can't undo a later change
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const mine = ++latest.current;
    setRefreshing(true);
    let next: OrdersState = "failed";
    let list: StaffOrder[] | null = null;
    let missing = 0;
    try {
      const res = await fetch("/api/staff/orders", { cache: "no-store", signal: AbortSignal.timeout(15_000) });
      if (res.status === 401) next = "signed-out";
      else if (res.ok) {
        const data = (await res.json()) as { connected: boolean; orders: StaffOrder[]; unreadable: number };
        if (data.connected) {
          missing = data.unreadable;
          next = "ready";
          list = data.orders;
        }
      }
    } catch {}
    if (mine !== latest.current) return;
    if (list) {
      setOrders(list);
      setUnreadable(missing);
    }
    // A signed-out screen must not keep showing customers' details
    if (next === "signed-out") setOrders([]);
    setState(next);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    const ifVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const first = setTimeout(ifVisible, 0);
    const timer = setInterval(ifVisible, EVERY);
    document.addEventListener("visibilitychange", ifVisible);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", ifVisible);
    };
  }, [refresh]);

  const change = useCallback(
    async (order: StaffOrder, wanted: OrderChange) => {
      let error = "The change was not saved: the server could not be reached. Check your internet and try again.";
      let saved = false;
      try {
        const res = await fetch("/api/staff/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ number: order.number, rev: order.rev, ...wanted }),
          signal: AbortSignal.timeout(20_000),
        });
        const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
        saved = res.ok && data?.ok === true;
        if (data?.error) error = data.error;
      } catch {}
      if (saved) toast.success(`${order.number} updated`);
      else toast.error(error);
      await refresh();
      return saved;
    },
    [refresh],
  );

  const value = useMemo(() => ({ orders, state, unreadable, refreshing, refresh, change }), [orders, state, unreadable, refreshing, refresh, change]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useStaffOrders() {
  const value = useContext(Context);
  if (!value) throw new Error("useStaffOrders must be used inside <StaffOrdersProvider>");
  return value;
}
