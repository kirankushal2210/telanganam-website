"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { PRODUCTS } from "@/data/catalog";
import { SHOP_SECTIONS } from "@/data/sections";
import { ProductGrid } from "@/components/shop/ProductRail";
import { HeartIcon } from "@/components/shop/WishlistButton";
import { useWishlist } from "@/lib/wishlist";
import { useHiddenProducts } from "@/lib/store/hooks";

const noop = () => () => {};

export default function WishlistPage() {
  const { ids } = useWishlist();
  const hidden = useHiddenProducts();
  // Saved in this browser, so the server can't render it
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);
  const saved = PRODUCTS.filter((p) => ids.includes(p.id) && !hidden(p.id));
  // One grid per section, so photo shapes stay consistent
  const groups = SHOP_SECTIONS.map((s) => ({
    section: s,
    items: saved.filter((p) => s.categories.includes(p.category)),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12 pt-6 sm:pt-8 pb-10 lg:pb-[72px]">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--text-muted)]">
          <li>
            <Link href="/" className="hover:text-[var(--text-primary)] hover:underline underline-offset-4">
              Home
            </Link>
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-[var(--text-primary)]">
              Wishlist
            </span>
          </li>
        </ol>
      </nav>
      <h1 className="mt-4 font-display text-4xl sm:text-5xl text-[var(--text-primary)] tabular-nums">
        Your wishlist{inBrowser ? ` (${saved.length})` : ""}
      </h1>
      <p className="mt-3 max-w-2xl text-[var(--text-muted)]">
        Products you have saved with the heart. They are kept in this browser on this device.
      </p>

      <div className="mt-8">
        {!inBrowser ? (
          <p role="status" className="min-h-[60vh] py-16 text-center text-sm text-[var(--text-muted)]">
            Loading your wishlist…
          </p>
        ) : saved.length === 0 ? (
          <div className="rounded-[var(--radius-editorial)] border border-[var(--border)] bg-[var(--surface)] p-10 sm:p-12 text-center">
            <div className="w-12 h-12 mx-auto rounded-[var(--radius-card)] bg-[var(--surface-subtle)] grid place-items-center text-[var(--text-muted)] mb-4">
              <HeartIcon />
            </div>
            <h2 className="font-sans text-xl font-semibold text-[var(--text-primary)] mb-2">Nothing saved yet</h2>
            <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto mb-6">
              Tap the heart on any product to keep it here for later.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {SHOP_SECTIONS.map((s, i) => (
                <Link
                  key={s.id}
                  href={s.href}
                  className={`inline-flex items-center justify-center h-11 rounded-[var(--radius-button)] px-6 text-sm font-semibold ${
                    i === 0
                      ? "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
                      : "border border-[var(--forest)] text-[var(--forest)] hover:bg-[var(--forest)] hover:text-[var(--on-forest)]"
                  }`}
                >
                  {s.label}
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            {groups.map((g) => (
              <section key={g.section.id} aria-labelledby={`wish-${g.section.id}`}>
                <h2 id={`wish-${g.section.id}`} className="mb-4 font-display text-2xl sm:text-3xl text-[var(--text-primary)]">
                  {g.section.label}
                </h2>
                <ProductGrid products={g.items} />
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
