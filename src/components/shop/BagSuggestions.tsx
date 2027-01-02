"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/Button";
import { formatInr } from "@/lib/format";
import { announce } from "@/lib/announce";
import { nextFreeDelivery, suggestForBag, type BagSuggestion } from "@/lib/bag-suggestions";
import { useShopClosed } from "@/lib/store/hooks";
import { availableQty, effectivePrice, isHidden, useStore } from "@/lib/store/store";

/* A short list under the bag's lines while it is short of free delivery
   (rules in lib/bag-suggestions.ts). Gone once delivery is free everywhere,
   while the shop is closed, or when nothing suits. */
export function BagSuggestions({ max, onNavigate, className = "" }: { max: number; onNavigate?: () => void; className?: string }) {
  const { items, subtotal, hasUnpricedItems, addItem } = useCart();
  const store = useStore();
  const closed = useShopClosed();
  const wrapRef = useRef<HTMLDivElement>(null);

  const next = nextFreeDelivery(subtotal);
  const list =
    closed || hasUnpricedItems || !next
      ? []
      : suggestForBag({
          subtotal,
          productIds: items.map((i) => i.productId),
          max,
          hidden: (id) => isHidden(store, id),
          available: (id) => availableQty(store, id),
          price: (v) => effectivePrice(store, v.id, v.price),
        });

  // Only promise free delivery when one of these gets there
  const allReach = list.every((s) => s.reaches);
  const heading = !list[0]?.reaches
    ? "Add something more"
    : allReach && next
      ? `Add one for free delivery ${next.where}`
      : "Add to reach free delivery";

  const add = ({ product, variant, price }: BagSuggestion) => {
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      te: product.te,
      image: product.image,
      variantId: variant.id,
      variantLabel: variant.label,
      unitLabel: variant.unitLabel,
      price,
    });
    announce(`Added ${product.name}, ${variant.weightOrMeasure}, to your bag.`);
    // The row goes away with its button, so keep the keyboard's place here
    wrapRef.current?.focus({ preventScroll: true });
  };

  // Always in the page, even when empty, so focus has somewhere to stay
  return (
    <div ref={wrapRef} tabIndex={-1} className={`outline-none ${list.length > 0 ? className : ""}`}>
      {list.length > 0 && next ? (
        <section aria-label={heading} data-bag-suggestions="">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">{heading}</h3>
          <ul className="mt-1">
            {list.map((s) => (
              <li key={s.product.id} className="flex items-center gap-3 py-2.5">
                <Link
                  href={`/shop/${s.product.slug}`}
                  onClick={onNavigate}
                  className="group/link flex min-w-0 flex-1 items-center gap-3"
                >
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface-subtle)]">
                    <Image src={s.product.image} alt="" fill sizes="56px" className="object-cover" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium leading-snug text-[var(--text-primary)] underline-offset-4 group-hover/link:underline">
                      {s.product.name}
                    </span>
                    <span className="block text-sm tabular-nums text-[var(--text-muted)]">
                      {s.variant.label} · {formatInr(s.price)}
                    </span>
                    {s.reaches && !allReach ? (
                      <span className="block text-sm text-[var(--text-primary)]">Free delivery {next.where}</span>
                    ) : null}
                  </span>
                </Link>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => add(s)}
                  aria-label={`Add ${s.product.name}, ${s.variant.weightOrMeasure}, to your bag`}
                  className="shrink-0"
                >
                  Add
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
