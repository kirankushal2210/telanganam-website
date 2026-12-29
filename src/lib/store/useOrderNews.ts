"use client";

import { useEffect } from "react";
import { openReceipt } from "@/lib/receipt";
import { applyOrderNews } from "@/lib/store/orders";
import type { Order } from "@/lib/store/types";

/* Asks the shop's server for the latest on orders saved on this device, once
   when they come on screen, so they show Packed, Shipped or Paid as staff
   mark them. If the server can't be reached the saved copy stays. */

const MOST = 5;

export function useOrderNews(orders: (Order | undefined)[]) {
  const links = orders.flatMap((o) => (o?.receipt ? [o.receipt] : [])).slice(0, MOST).join(" ");
  useEffect(() => {
    for (const token of links ? links.split(" ") : []) {
      openReceipt(token).then((res) => {
        if (res.ok && res.news) applyOrderNews(res.receipt.number, res.news);
      });
    }
  }, [links]);
}
