"use client";

import React from "react";
import { usePathname } from "next/navigation";

/* The site's header and footer. Checkout has neither: its own logo and a
   link back to the bag, so nothing pulls a customer away from paying
   (owner's reference: Flamingo Estate's checkout). */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return usePathname() === "/checkout" ? null : children;
}
