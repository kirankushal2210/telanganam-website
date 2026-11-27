"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/data/catalog";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { MinusIcon, PlusIcon } from "@/components/brand/Icons";
import { useVariantStock } from "@/lib/store/hooks";

export function ProductCard({ product }: { product: Product }) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const { addItem, setQty, getVariantQty } = useCart();

  const variant = product.variants[selectedVariantIdx] ?? product.variants[0];
  const qty = getVariantQty(variant.id);
  const { price, soldOut, available } = useVariantStock(variant.id, variant.price);
  const atLimit = available !== null && qty >= available;

  const handleAdd = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        te: product.te,
        image: product.image,
        variantId: variant.id,
        variantLabel: variant.label,
        unitLabel: variant.unitLabel,
        price,
      },
      1,
    );
  };

  return (
    <article className="group flex flex-col">
      <Link
        href={`/shop/${product.slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[var(--surface-subtle)] block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        <Image
          src={product.image}
          alt={`${product.name} — ${product.te}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-opacity duration-150 group-hover:opacity-95"
        />
      </Link>

      <div className="flex flex-1 flex-col pt-4">
        <Link
          href={`/shop/${product.slug}`}
          className="font-display text-lg font-medium text-[var(--text-primary)] hover:text-[var(--accent-text)] transition-colors leading-snug"
        >
          {product.name}
        </Link>
        <span lang="te" className="font-telugu text-sm text-[var(--text-muted)]">
          {product.te}
        </span>

        <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed flex-1">
          {product.shortDesc}
        </p>

        {/* Pack size selector: 12px card -> 8px track -> 4px item */}
        {product.variants.length > 1 ? (
          <div
            className="mt-4 inline-flex flex-wrap gap-1 rounded-lg bg-[var(--bg)] p-1 w-fit border border-[var(--border)]"
            role="group"
            aria-label={`Select pack size for ${product.name}`}
          >
            {product.variants.map((v, idx) => {
              const active = idx === selectedVariantIdx;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantIdx(idx)}
                  className={`control-transition rounded px-2.5 py-1 text-xs font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${
                    active
                      ? "bg-[var(--surface)] text-[var(--text-primary)] shadow-xs"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {v.weightOrMeasure}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs font-medium text-[var(--text-muted)]">
            {variant.label}
          </p>
        )}

        {/* Price + Add / Qty control */}
        <div className="mt-4 pt-4 border-t border-[var(--border)] flex items-center justify-between gap-3">
          <span className="tabular-nums font-medium text-sm text-[var(--text-primary)]">
            {formatPrice(price, variant.unitLabel)}
          </span>

          {soldOut && qty === 0 ? (
            <span className="text-xs font-semibold text-[var(--text-muted)]">Sold out</span>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={handleAdd}
              className="control-transition h-8 rounded-lg bg-[var(--accent)] px-4 text-xs font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              Add
            </button>
          ) : (
            <div
              className="inline-flex items-center h-8 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)]"
              aria-label={`Quantity for ${product.name}`}
            >
              <button
                type="button"
                onClick={() => setQty(variant.id, qty - 1)}
                className="control-transition w-8 h-8 grid place-items-center text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] rounded-l-lg cursor-pointer"
                aria-label={`Remove one ${product.name}`}
              >
                <MinusIcon className="w-4 h-4" />
              </button>
              <output className="tabular-nums min-w-[24px] text-center text-xs font-medium text-[var(--text-primary)]">
                {qty}
              </output>
              <button
                type="button"
                onClick={() => setQty(variant.id, qty + 1)}
                disabled={atLimit}
                className="control-transition w-8 h-8 grid place-items-center text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] rounded-r-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label={`Add one ${product.name}`}
              >
                <PlusIcon className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
