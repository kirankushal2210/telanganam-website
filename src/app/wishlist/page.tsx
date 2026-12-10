"use client";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/Button";
import { LoadingLine, Notice } from "@/components/ui/Notice";
import { PRODUCTS } from "@/data/catalog";
import { SHOP_SECTIONS } from "@/data/sections";
import { ProductGrid } from "@/components/shop/ProductRail";
import { HeartIcon } from "@/components/shop/WishlistButton";
import { useUndoableUnsave, useWishlist } from "@/lib/wishlist";
import { useHiddenProducts } from "@/lib/store/hooks";

const noop = () => () => {};

// The heart of a card in the grid (its name is "Save {name} to wishlist", WL-6)
const findHeart = (name: string) =>
  Array.from(document.querySelectorAll<HTMLButtonElement>("main button[aria-pressed]")).find(
    (b) => b.getAttribute("aria-label") === `Save ${name} to wishlist`,
  );

// Whether this browser lets the site keep data (WL-8). Checked once.
let storageOk: boolean | null = null;
function canStore() {
  if (storageOk !== null) return storageOk;
  try {
    const k = "telanganam_probe";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    storageOk = true;
  } catch {
    storageOk = false;
  }
  return storageOk;
}

export default function WishlistPage() {
  const { ids } = useWishlist();
  const hidden = useHiddenProducts();
  const { removedId, removedName, undo } = useUndoableUnsave();
  // Saved in this browser, so the server can't render it
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);
  const storageBlocked = useSyncExternalStore(noop, () => !canStore(), () => false);
  const saved = PRODUCTS.filter((p) => ids.includes(p.id) && !hidden(p.id));
  // Saved items that are no longer sold (WL-2): explains why the count dropped
  const withdrawn = ids.filter((id) => !saved.some((p) => p.id === id)).length;
  // One grid per section, so photo shapes stay consistent
  const groups = SHOP_SECTIONS.map((s) => ({
    section: s,
    items: saved.filter((p) => s.categories.includes(p.category)),
  })).filter((g) => g.items.length > 0);
  // The order the cards are shown in, for the focus rule below
  const shown = groups.flatMap((g) => g.items);
  const shownBefore = useRef(shown);
  const emptyHeadingRef = useRef<HTMLHeadingElement>(null);
  // Undo puts the card back and focus on its heart
  const focusHeartOf = useRef<string | null>(null);
  const undoRemove = () => {
    focusHeartOf.current = removedName;
    undo();
  };

  /* Remove (P19, §14): the card leaves; its heart is gone, so focus moves to
     the next card's heart, else the previous one, else the empty heading. */
  useEffect(() => {
    const restored = focusHeartOf.current;
    if (restored) {
      const heart = findHeart(restored);
      if (heart) {
        focusHeartOf.current = null;
        heart.focus();
      }
    }
    const before = shownBefore.current;
    shownBefore.current = shown;
    if (!removedId) return;
    const at = before.findIndex((p) => p.id === removedId);
    if (at === -1 || shown.some((p) => p.id === removedId)) return;
    // Only when focus was on the removed heart (now lost to the page)
    const active = document.activeElement;
    if (active && active !== document.body) return;
    const next = shown[at] ?? shown[at - 1];
    if (next) {
      findHeart(next.name)?.focus();
    } else {
      emptyHeadingRef.current?.focus();
    }
  });

  return (
    <div className="container-page pt-6 sm:pt-8 pb-10 lg:pb-[72px]">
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
      <h1 className="mt-4 type-commerce-h1 text-[var(--text-primary)] tabular-nums">
        Your wishlist{inBrowser ? ` (${saved.length})` : ""}
      </h1>
      <p className="mt-3 measure text-[var(--text-muted)]">
        Things you&apos;ve saved with the heart. They&apos;re kept in this browser only, so they won&apos;t show on another
        phone or computer.
      </p>

      {inBrowser && storageBlocked ? (
        <Notice tone="info" className="mt-6 max-w-2xl">
          We can&apos;t save items in this browser, so your wishlist won&apos;t be kept. Check that this site is allowed to
          store data, or try another browser.
        </Notice>
      ) : null}
      {inBrowser && withdrawn > 0 ? (
        <Notice tone="info" className="mt-6 max-w-2xl">
          {withdrawn === 1 ? "1 saved item is no longer available." : `${withdrawn} saved items are no longer available.`}
        </Notice>
      ) : null}

      {/* WL-5 with Undo for 5 seconds. The heart already announced the
          removal in the shared polite region, so this line has no role. */}
      <div className="mt-4 min-h-11">
        {inBrowser && removedId && removedName && !ids.includes(removedId) ? (
          <p className="flex flex-wrap items-center gap-x-2 text-[15px] text-[var(--text-primary)]">
            <span>Removed {removedName} from your wishlist.</span>
            <Button variant="quiet" onClick={undoRemove} className="-my-2">
              Undo
            </Button>
          </p>
        ) : null}
      </div>

      <div className="mt-4">
        {!inBrowser ? (
          <div className="flex min-h-[60vh] justify-center py-16">
            <LoadingLine>Loading your wishlist…</LoadingLine>
          </div>
        ) : saved.length === 0 ? (
          <div className="empty-panel">
            <div className="icon-tile">
              <HeartIcon />
            </div>
            <h2 ref={emptyHeadingRef} tabIndex={-1} className="type-panel text-[var(--text-primary)] mb-2">
              Nothing saved yet
            </h2>
            <p className="text-base text-[var(--text-muted)] max-w-md mx-auto mb-6">
              Tap the heart on any product to keep it here for later.
            </p>
            {/* One clear way on (primary), the other sections as quiet links */}
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
              {SHOP_SECTIONS.map((s, i) =>
                i === 0 ? (
                  <ButtonLink key={s.id} href={s.href} variant="primary" size="md">
                    Shop {s.label}
                  </ButtonLink>
                ) : (
                  <ButtonLink key={s.id} href={s.href} variant="quiet" size="md">
                    Browse {s.label.toLowerCase()}
                  </ButtonLink>
                ),
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            {groups.map((g) => (
              <section key={g.section.id} aria-labelledby={`wish-${g.section.id}`}>
                <h2 id={`wish-${g.section.id}`} className="mb-4 type-editorial-m">
                  {g.section.label}{" "}
                  <span className="font-sans text-[15px] font-normal text-[var(--text-muted)] tabular-nums">({g.items.length})</span>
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
