"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  animate,
  m,
  useMotionValue,
  useTransform,
} from "motion/react";
import { useCart } from "@/context/CartContext";
import { BagLineNotice, atMax, useUndoableRemove } from "@/components/shop/BagLineNotice";
import { FreeDeliveryMeter } from "@/components/shop/FreeDeliveryMeter";
import { BagSuggestions } from "@/components/shop/BagSuggestions";
import { SITE_CONFIG } from "@/data/config";
import { formatInr, formatPrice } from "@/lib/format";
import { ApproxPrice } from "@/components/shop/ApproxPrice";
import { Button, ButtonLink } from "@/components/ui/Button";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { buildCartWhatsAppMessage } from "@/lib/whatsapp";
import { OpeningSoon } from "@/components/shop/OpeningSoon";
import { useShopClosed } from "@/lib/store/hooks";
import { useOnlinePayment } from "@/lib/payments/client";
import { payText } from "@/lib/payments/methods";
import { announce } from "@/lib/announce";
import { useWishlist } from "@/lib/wishlist";
import {
  PointerVelocityTracker,
  TRANSITION_SHEET,
  projectMomentum,
  rubberband,
} from "@/lib/motion";
import {
  BagIcon,
  CloseIcon,
  MessageIcon,
  MinusIcon,
  PlusIcon,
} from "@/components/brand/Icons";

const SHEET_DEFAULT_WIDTH = 420;

export function CartDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    hasExcludedLines,
    hasUnpricedItems,
    isDrawerOpen,
    closeDrawer,
    setQty,
    dispatchWhatsApp,
  } = useCart();
  const { remove, notice: removedNotice } = useUndoableRemove();
  const online = useOnlinePayment();
  const closed = useShopClosed();
  const { count: wishlistCount } = useWishlist();

  // Quantity changes are announced (BD-8) in the shared polite region
  const changeQty = (item: (typeof items)[number], qty: number) => {
    if (qty < 1) {
      remove(item);
      return;
    }
    setQty(item.variantId, qty);
    announce(`${item.name}, ${item.variantLabel}: ${qty} in your bag`);
  };

  const sheetRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const x = useMotionValue(SHEET_DEFAULT_WIDTH);
  const backdropOpacity = useTransform(x, [0, SHEET_DEFAULT_WIDTH], [1, 0]);

  const dragStateRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    baseOffset: number;
    axisLocked: "x" | "y" | null;
    tracker: PointerVelocityTracker;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    baseOffset: 0,
    axisLocked: null,
    tracker: new PointerVelocityTracker(),
  });

  useEffect(() => {
    if (!isDrawerOpen) return;
    const width = sheetRef.current?.offsetWidth || SHEET_DEFAULT_WIDTH;
    if (x.get() === 0 || x.get() > width) {
      x.set(width);
    }
    const controls = animate(x, 0, TRANSITION_SHEET);
    return () => controls.stop();
  }, [isDrawerOpen, x]);

  useEffect(() => {
    if (!isDrawerOpen) return;
    // Move focus into the sheet, freeze the page behind it, and hand focus
    // back to whatever opened it once it closes.
    const returnFocusTo = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeDrawer();
        return;
      }
      // Keep Tab inside the bag while it is open
      if (e.key === "Tab" && sheetRef.current) {
        const list = Array.from(
          sheetRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select"),
        );
        if (!list.length) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (!sheetRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      returnFocusTo?.focus?.({ preventScroll: true });
    };
  }, [isDrawerOpen, closeDrawer]);

  const dismiss = () => {
    const width = sheetRef.current?.offsetWidth || SHEET_DEFAULT_WIDTH;
    animate(x, width, {
      ...TRANSITION_SHEET,
      onComplete: () => {
        closeDrawer();
      },
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, textarea, select")) return;

    x.stop();
    const state = dragStateRef.current;
    state.pointerId = e.pointerId;
    state.startX = e.clientX;
    state.startY = e.clientY;
    state.baseOffset = x.get();
    state.axisLocked = null;
    state.tracker.reset(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const state = dragStateRef.current;
    if (state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;

    if (state.axisLocked === null) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dx) >= Math.abs(dy)) {
        state.axisLocked = "x";
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture fallback
        }
      } else {
        state.axisLocked = "y";
        state.pointerId = null;
        return;
      }
    }

    if (state.axisLocked === "x") {
      state.tracker.push(e.clientX, e.clientY);
      const width = sheetRef.current?.offsetWidth || SHEET_DEFAULT_WIDTH;
      const raw = state.baseOffset + dx;
      if (raw < 0) {
        x.set(-rubberband(-raw, width, 0.35));
      } else {
        x.set(raw);
      }
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLElement>) => {
    const state = dragStateRef.current;
    if (state.pointerId !== e.pointerId) return;
    state.pointerId = null;

    if (state.axisLocked !== "x") return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release fallback
    }

    const width = sheetRef.current?.offsetWidth || SHEET_DEFAULT_WIDTH;
    const current = x.get();
    const { vx } = state.tracker.getVelocity();
    const projected = current + projectMomentum(vx, 0.994);

    if ((vx > 260 || projected > width * 0.44) && vx >= -140) {
      dismiss();
    } else {
      animate(x, 0, TRANSITION_SHEET);
    }
  };

  return (
    <AnimatePresence>
      {isDrawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bag-drawer-title"
        >
          <m.button
            type="button"
            onClick={dismiss}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={TRANSITION_SHEET}
            style={{ opacity: backdropOpacity }}
            className="fixed inset-0 bg-[var(--scrim)] cursor-pointer"
            aria-label="Close shopping bag"
          />

          <m.aside
            ref={sheetRef}
            // The bag is always white, even over the dark brown home page
            data-page-theme="light"
            style={{ x }}
            exit={{ x: SHEET_DEFAULT_WIDTH }}
            transition={TRANSITION_SHEET}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className="relative z-10 flex h-full w-full max-w-[420px] flex-col bg-[var(--surface)] text-[var(--text-primary)] border-l border-[var(--border)] touch-pan-y select-none sm:select-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-[var(--surface)]">
              <div className="flex items-baseline gap-2">
                <h2 id="bag-drawer-title" className="type-sub text-[var(--text-primary)]">
                  Your bag
                </h2>
                <span className="tabular-nums text-[15px] text-[var(--text-muted)]">
                  ({totalCount})
                </span>
              </div>
              <Button ref={closeButtonRef} variant="icon" onClick={dismiss} aria-label="Close bag" className="-mr-2">
                <CloseIcon className="w-6 h-6" />
              </Button>
            </div>

            {items.length > 0 && !hasUnpricedItems ? (
              <FreeDeliveryMeter subtotal={subtotal} className="px-6 py-3 border-b border-[var(--border)] bg-[var(--surface)]" />
            ) : null}

            {/* Line Items */}
            <div className="flex-1 overflow-y-auto px-6 py-2">
              <div className="pt-2">{removedNotice}</div>
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-12 h-12 rounded-[var(--radius-card)] bg-[var(--surface-subtle)] grid place-items-center text-[var(--text-muted)] mb-4">
                    <BagIcon className="w-5 h-5" />
                  </div>
                  <h3 className="type-panel text-[var(--text-primary)] mb-6">
                    Your bag is empty
                  </h3>
                  <ButtonLink href="/food" onClick={closeDrawer} variant="primary" size="md">
                    Shop Telangaanam Kitchen
                  </ButtonLink>
                  <ButtonLink href="/handlooms" onClick={closeDrawer} variant="quiet" className="mt-2">
                    Browse handlooms
                  </ButtonLink>
                  {wishlistCount > 0 ? (
                    <ButtonLink href="/wishlist" onClick={closeDrawer} variant="quiet">
                      See your saved items
                    </ButtonLink>
                  ) : null}
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border)]">
                  {items.map((item) => (
                    <li key={item.variantId} className="flex gap-4 py-4">
                      <Link
                        href={`/shop/${item.slug}`}
                        onClick={closeDrawer}
                        className="relative w-20 h-20 rounded-[var(--radius-card)] overflow-hidden shrink-0 bg-[var(--surface-subtle)]"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/shop/${item.slug}`}
                            onClick={closeDrawer}
                            className="font-semibold text-base text-[var(--text-primary)] underline-offset-4 hover:underline focus-visible:underline truncate"
                          >
                            {item.name}
                          </Link>
                          <Button
                            variant="danger"
                            onClick={() => remove(item)}
                            className="-my-3 -mr-1 shrink-0"
                            aria-label={`Remove ${item.name} (${item.variantLabel})`}
                          >
                            Remove
                          </Button>
                        </div>
                        <p className="text-sm text-[var(--text-muted)] mt-0.5">
                          {item.variantLabel}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center h-[46px] rounded-[var(--radius-button)] border border-[var(--border-strong)] bg-[var(--surface)]">
                            <Button
                              variant="icon"
                              onClick={() => changeQty(item, item.qty - 1)}
                              className="h-full rounded-r-none"
                              aria-label={`Decrease quantity for ${item.name}`}
                            >
                              <MinusIcon className="w-5 h-5" />
                            </Button>
                            <span className="tabular-nums w-8 text-center text-base font-semibold text-[var(--text-primary)]">
                              {item.qty}
                            </span>
                            <Button
                              variant="icon"
                              onClick={() => changeQty(item, item.qty + 1)}
                              disabled={atMax(item)}
                              className="h-full rounded-l-none"
                              aria-label={`Increase quantity for ${item.name}`}
                            >
                              <PlusIcon className="w-5 h-5" />
                            </Button>
                          </div>
                          <span className="tabular-nums text-base font-semibold text-[var(--text-primary)]">
                            {typeof item.price === "number" &&
                            SITE_CONFIG.showStarterPrices
                              ? formatInr(item.price * item.qty)
                              : formatPrice(item.price)}
                          </span>
                        </div>
                        <BagLineNotice item={item} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {items.length > 0 ? (
                <BagSuggestions max={2} onNavigate={closeDrawer} className="border-t border-[var(--border)] pt-4 pb-2" />
              ) : null}
            </div>

            {/* Footer */}
            {items.length > 0 ? (
              <div className="border-t border-[var(--border)] bg-[var(--surface)] px-6 py-4 space-y-3">
                {/* The total is the biggest number in the bag (playbook ch. 04) */}
                <div className="flex items-baseline justify-between">
                  <span className="text-[15px] text-[var(--text-muted)]">
                    Subtotal
                  </span>
                  <span className="tabular-nums text-2xl font-semibold text-[var(--text-primary)]">
                    {!hasUnpricedItems ? <RollingNumber value={formatInr(subtotal)} /> : "Price on WhatsApp"}
                    {!hasUnpricedItems ? <> <ApproxPrice amount={subtotal} /></> : null}
                  </span>
                </div>
                {hasExcludedLines ? (
                  <p className="text-sm font-medium text-[var(--semantic-error)]">Sold-out and withdrawn items, and anything above the stock left, are not in this total.</p>
                ) : null}

                {closed ? <OpeningSoon /> : (<>
                {/* One line; the details are on the checkout page */}
                <p className="text-sm text-[var(--text-muted)] leading-snug">
                  Delivery is added at checkout. Pay by {payText(Boolean(online?.enabled))}.{" "}
                  <Link href="/shipping-policy" onClick={closeDrawer} className="text-link">
                    How delivery works
                  </Link>
                </p>

                <ButtonLink href="/checkout" onClick={closeDrawer} variant="primary" size="lg" full>
                  {hasUnpricedItems ? (
                    "Go to checkout"
                  ) : (
                    <>
                      {"Go to checkout · "}
                      <RollingNumber value={formatInr(subtotal)} />
                    </>
                  )}
                </ButtonLink>

                </>)}

                {/* Side by side when they fit, else stacked; never squeezed */}
                <div className="flex flex-wrap gap-2 [&>*]:flex-auto">
                  <ButtonLink href="/cart" onClick={closeDrawer} variant="secondary" size="md" className="px-3">
                    View full bag
                  </ButtonLink>
                  {closed ? null : <Button
                  variant="whatsapp"
                  size="md"
                  className="px-3"
                  icon={<MessageIcon className="w-5 h-5" />}
                  onClick={() => {
                    const msg = buildCartWhatsAppMessage(
                      items.map((i) => ({
                        name: i.name,
                        variantLabel: i.variantLabel,
                        qty: i.qty,
                        unitPrice: i.price,
                      })),
                    );
                    dispatchWhatsApp(msg);
                  }}
                >
                  <span>Order on WhatsApp</span>
                </Button>}
                </div>
              </div>
            ) : null}
          </m.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
