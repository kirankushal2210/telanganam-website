"use client";

import React from "react";
import Link from "next/link";
import { PRODUCTS } from "@/data/catalog";
import { CATEGORY_GROUPS } from "@/data/sections";
import { useHiddenProducts } from "@/lib/store/hooks";
import { buttonClasses } from "@/components/ui/Button";

/* A search with no match (SC-11, P18): "Try:" three featured products as 44px
   underlined links, then the four sections as chips in the mandatory order
   (Events, Kitchen, Handlooms, Gifts). The same data as the header's search
   panel, which stays untouched. Only for a search; a filter with no match
   shows just the SC-12 button. Put the "Clear search" `Button secondary md`
   (SC-12) after it. */

export function NoMatchSuggestions({ className = "" }: { className?: string }) {
  const hidden = useHiddenProducts();
  const featured = PRODUCTS.filter((p) => p.featured && !hidden(p.id)).slice(0, 3);
  return (
    <div className={className}>
      {featured.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-4">
          <p className="text-[15px] text-[var(--text-muted)]">Try:</p>
          <ul className="flex flex-wrap gap-x-4">
            {featured.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/shop/${p.slug}`}
                  className="inline-flex min-h-11 items-center text-[15px] font-medium text-[var(--text-primary)] underline underline-offset-4"
                >
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <ul className="mt-3 flex flex-wrap gap-2">
        {CATEGORY_GROUPS.map((g) => (
          <li key={g.id}>
            <Link href={g.href} className={buttonClasses({ variant: "chip", size: "sm" })}>
              {g.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
