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
import { BagLineNotice, atMax } from "@/components/shop/BagLineNotice";
import { SITE_CONFIG } from "@/data/config";
import { formatInr, formatPrice } from "@/lib/format";
import { ApproxPrice } from "@/components/shop/ApproxPrice";
import { buildCartWhatsAppMessage } from "@/lib/whatsapp";
import { useOnlinePayment } from "@/lib/payments/client";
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
    removeItem,
    dispatchWhatsApp,
  } = useCart();
  const online = useOnlinePayment();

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
          aria-label="Your Telanganam shopping bag"
        >
          <m.button
            type="button"
            onClick={dismiss}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={TRANSITION_SHEET}
            style={{ opacity: backdropOpacity }}
            className="fixed inset-0 bg-[rgba(42,29,22,0.4)] cursor-pointer"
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
            className="relative z-10 flex h-full w-full max-w-[420px] flex-col bg-[var(--bg)] text-[var(--text-primary)] border-l border-[var(--border)] touch-pan-y select-none sm:select-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-[var(--surface)]">
              <div className="flex items-center gap-2">
                <BagIcon className="w-4 h-4 text-[var(--text-secondary)]" />
                <h2 className="font-sans text-base font-semibold text-[var(--text-primary)]">
                  Your bag
                </h2>
                <span className="tabular-nums text-xs text-[var(--text-muted)]">
                  ({totalCount})
                </span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={dismiss}
                className="control-transition w-11 h-11 rounded-[var(--radius-button)] grid place-items-center text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                aria-label="Close bag"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Line Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-12 h-12 rounded-xl bg-[var(--surface-subtle)] grid place-items-center text-[var(--text-secondary)] mb-4">
                    <BagIcon className="w-4 h-4" />
                  </div>
                  <h3 className="font-sans text-lg font-semibold text-[var(--text-primary)] mb-2">
                    Your bag is empty
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] max-w-xs mb-6">
                    Add masalas, pindi vantalu or handlooms and they will
                    appear here.
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeDrawer}
                    className="control-transition inline-flex items-center justify-center h-11 rounded-[var(--radius-button)] bg-[var(--accent)] px-6 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
                  >
                    Browse shop
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {items.map((item) => (
                    <li
                      key={item.variantId}
                      className="flex gap-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-3"
                    >
                      <Link
                        href={`/shop/${item.slug}`}
                        onClick={closeDrawer}
                        className="relative w-20 h-20 rounded-[var(--radius-button)] overflow-hidden shrink-0 bg-[var(--surface-subtle)]"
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
                            className="font-semibold text-sm text-[var(--text-primary)] hover:underline underline-offset-2 truncate"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.variantId)}
                            className="control-transition -my-3 min-h-11 px-1 text-xs text-[var(--text-muted)] underline underline-offset-2 hover:text-[var(--semantic-error)] shrink-0 cursor-pointer"
                            aria-label={`Remove ${item.name} (${item.variantLabel})`}
                          >
                            Remove
                          </button>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          {item.variantLabel}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center h-11 rounded-[var(--radius-button)] border border-[var(--border-strong)] bg-[var(--surface)]">
                            <button
                              type="button"
                              onClick={() =>
                                setQty(item.variantId, item.qty - 1)
                              }
                              className="control-transition w-11 h-full grid place-items-center text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                              aria-label={`Decrease quantity for ${item.name}`}
                            >
                              <MinusIcon className="w-4 h-4" />
                            </button>
                            <span className="tabular-nums w-7 text-center text-xs font-medium text-[var(--text-primary)]">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setQty(item.variantId, item.qty + 1)
                              }
                              disabled={atMax(item)}
                              className="control-transition w-11 h-full grid place-items-center text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                              aria-label={`Increase quantity for ${item.name}`}
                            >
                              <PlusIcon className="w-4 h-4" />
                            </button>
                          </div>
                          <span className="tabular-nums text-sm font-medium text-[var(--text-primary)]">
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
            </div>

            {/* Footer */}
            {items.length > 0 ? (
              <div className="border-t border-[var(--border)] bg-[var(--surface)] px-6 py-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--text-secondary)]">
                    Estimated subtotal
                  </span>
                  <span className="tabular-nums text-lg font-semibold text-[var(--text-primary)]">
                    {!hasUnpricedItems
                      ? formatInr(subtotal)
                      : "Confirm on WhatsApp"}
                    {!hasUnpricedItems ? <> <ApproxPrice amount={subtotal} /></> : null}
                  </span>
                </div>
                {hasExcludedLines ? (
                  <p className="text-xs font-medium text-[var(--accent-text)]">Sold-out or no-longer-sold items, and any amount above what is in stock, are not in this total.</p>
                ) : null}

                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {online?.enabled
                    ? "Delivery for your PIN code or country is added at checkout, where you pay by UPI, card or net banking."
                    : "Delivery for your PIN code or country is added at checkout. There is no online payment yet: our team confirms your order and sends a UPI payment link."}
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="control-transition h-11 inline-flex items-center justify-center rounded-[var(--radius-button)] border border-[var(--border-strong)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
                  >
                    View bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="control-transition h-11 inline-flex items-center justify-center rounded-[var(--radius-button)] bg-[var(--accent)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    Checkout
                  </Link>
                </div>

                <button
                  type="button"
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
                  className="control-transition w-full h-11 inline-flex items-center justify-center gap-2 rounded-[var(--radius-button)] border border-[var(--forest)] px-4 text-sm font-semibold text-[var(--forest)] hover:bg-[var(--forest)] hover:text-[var(--on-forest)] cursor-pointer"
                >
                  <MessageIcon className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </button>
              </div>
            ) : null}
          </m.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
