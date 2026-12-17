"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Product } from "@/data/catalog";
import { SITE_CONFIG } from "@/data/config";
import { useCart } from "@/context/CartContext";
import { formatInr, formatPrice, pricePer100g } from "@/lib/format";
import { useOnlinePayment } from "@/lib/payments/client";
import { ApproxPrice } from "@/components/shop/ApproxPrice";
import { MessageIcon, MinusIcon, PlusIcon } from "@/components/brand/Icons";
import { useVariantStock } from "@/lib/store/hooks";
import { availableQty, effectivePrice, isHidden, useStore } from "@/lib/store/store";
import { formatDay } from "@/lib/store/dates";
import { WishlistButton } from "@/components/shop/WishlistButton";
import { Button, ButtonLink } from "@/components/ui/Button";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { Notice } from "@/components/ui/Notice";
import { usePinnedBarPadding } from "@/lib/use-pinned-bar";

/* Purchase panel on the product page: price of the chosen size, size
   choice (radio group), real stock, quantity (capped by stock and the
   per-line limit), Add to bag and Buy now. On phones a slim purchase bar
   sticks to the bottom once the main button scrolls away (today's
   behaviour; the owner may choose "whenever it is out of view"); the page
   keeps space for it and, while it shows, the page scrolls focus clear of
   it (spec §0 Focus).
   Sarees (owner decision 9) get "Ask about this saree on WhatsApp" (PD-9);
   gift boxes the gift line (PD-11). A withdrawn product says so with one
   way on (PD-1). */

// Saree pages only: ikat silk, ikat cotton and Gadwal (not dupattas or fabric)
const isSaree = (p: Product) => p.category === "handlooms" && p.slug.endsWith("-saree");

export function ProductDetailClient({
  product,
  section,
}: {
  product: Product;
  // For the withdrawn notice's link (PD-1)
  section: { href: string; label: string };
}) {
  const router = useRouter();
  const { addItem, openDrawer, dispatchWhatsApp, getVariantQty } = useCart();
  const state = useStore();

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState("");

  const variant = product.variants[selectedIdx] ?? product.variants[0];
  const { price, soldOut, low, available, nextBatch } = useVariantStock(variant.id, variant.price);
  const hidden = isHidden(state, product.id);
  const loading = available === null;
  const inBag = getVariantQty(variant.id);
  const cap = SITE_CONFIG.maxQtyPerLine;
  // How many more of this size can go in the bag
  const room = loading ? 0 : Math.max(0, Math.min(available, cap) - inBag);
  const unpriced = typeof price !== "number";
  const canBuy = !hidden && !loading && !soldOut && !unpriced && room > 0;
  const qtyShown = Math.max(1, Math.min(qty, room || 1));

  // The label says what happens and what it costs (research §4.6)
  const lineTotal = typeof price === "number" ? price * qtyShown : null;
  const buttonLabel = loading
    ? "Checking stock…"
    : soldOut
      ? "Sold out"
      : unpriced
        ? "Price on WhatsApp"
        : room === 0
          ? "All available stock is in your bag"
          : "Add to bag";

  const add = () =>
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
      qtyShown,
    );

  const handleAddToBag = () => {
    if (!canBuy) return;
    add();
    setStatus(`Added ${qtyShown} × ${product.name}, ${variant.weightOrMeasure}, to your bag.`);
    setQty(1);
    openDrawer();
  };

  const handleBuyNow = () => {
    if (!canBuy) return;
    add();
    router.push("/checkout");
  };

  const askOnWhatsApp = (bulk: boolean) =>
    dispatchWhatsApp(
      bulk
        ? `Namaste Telangaanam. I would like a bulk or festival box quote for:\n- ${product.name} (${variant.label})\n\nPlease share bulk pricing and dispatch timeline.`
        : `Namaste Telangaanam. Please share the price of ${product.name} (${variant.label}).`,
    );

  // Show the phone purchase bar only after the main button scrolls away
  const mainButtonRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  const [phone, setPhone] = useState(false);
  usePinnedBarPadding(barRef, showBar && phone && !hidden);
  useEffect(() => {
    const el = mainButtonRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    io.observe(el);
    // The bar is phones only (below 1024px): no scroll padding on desktop
    const mq = window.matchMedia("(max-width: 1023.98px)");
    const onMq = () => setPhone(mq.matches);
    onMq();
    mq.addEventListener("change", onMq);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, []);

  if (hidden) {
    return (
      <Notice
        tone="info"
        action={
          <ButtonLink href={section.href} variant="quiet" className="whitespace-normal">
            See more in {section.label}
          </ButtonLink>
        }
      >
        <p>This product isn&apos;t available right now.</p>
      </Notice>
    );
  }

  const sizeName = product.category === "handlooms" ? "Size or fabric" : product.category === "combos" ? "Box" : "Pack size";

  const perUnit = pricePer100g(price, variant.weightOrMeasure);

  return (
    <div className="space-y-6">
      <div>
        <p className="flex flex-wrap items-baseline gap-x-2">
          {/* The price is the biggest thing in the buy box (playbook ch. 03) */}
          <span aria-live="polite" className="text-[2.25rem] leading-tight font-semibold text-[var(--text-primary)] tabular-nums">
            {formatPrice(price)}
          </span>
          <ApproxPrice amount={typeof price === "number" ? price : null} className="text-sm text-[var(--text-muted)] tabular-nums" />
          {perUnit ? <span className="text-sm text-[var(--text-muted)] tabular-nums">({perUnit})</span> : null}
        </p>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          For {variant.unitLabel} · MRP, inclusive of all taxes
        </p>
      </div>

      {/* Size choice */}
      {product.variants.length > 1 ? (
        <fieldset>
          <legend className="mb-2 text-base font-semibold text-[var(--text-primary)]">
            {sizeName}: <span className="font-normal text-[var(--text-muted)]">{variant.weightOrMeasure}</span>
          </legend>
          <div role="radiogroup" aria-label={sizeName} className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {product.variants.map((v, idx) => {
              // PD-3: a sold-out size says so before it is tapped
              const left = availableQty(state, v.id);
              const sizeSoldOut = left !== null && left <= 0;
              return (
              <Button
                key={v.id}
                variant="chip"
                role="radio"
                aria-checked={idx === selectedIdx}
                onClick={() => {
                  setSelectedIdx(idx);
                  setQty(1);
                  setStatus("");
                }}
                className="min-h-14 flex-col items-start justify-center gap-0 px-3 py-2 text-left whitespace-normal"
              >
                <span className="block text-base font-semibold">{v.weightOrMeasure}</span>
                {sizeSoldOut ? (
                  <span className="block text-sm font-medium text-[var(--semantic-error)]">Sold out</span>
                ) : (
                  <span className="block text-sm font-normal tabular-nums text-[var(--text-muted)]">
                    {formatPrice(effectivePrice(state, v.id, v.price))}
                  </span>
                )}
              </Button>
              );
            })}
          </div>
        </fieldset>
      ) : (
        <p className="text-sm text-[var(--text-muted)]">
          {sizeName}: <span className="text-[var(--text-primary)]">{variant.weightOrMeasure}</span>
        </p>
      )}

      {/* Stock and batch, from the store */}
      <div aria-live="polite" className="text-sm space-y-1">
        {loading ? (
          <p className="text-[var(--text-muted)]">Checking stock…</p>
        ) : soldOut ? (
          <p className="font-medium text-[var(--semantic-error)]">Sold out in this size. Try another size or check back soon.</p>
        ) : low ? (
          <p className="font-medium text-[var(--accent-text)]">Only {available} left in this size</p>
        ) : (
          <p className="font-medium text-[var(--semantic-positive)]">In stock</p>
        )}
        {nextBatch && !soldOut ? (
          <p className="text-xs text-[var(--text-muted)]">
            Ships from batch {nextBatch.code}: made {formatDay(nextBatch.madeOn)}, best before{" "}
            {formatDay(nextBatch.bestBefore)}
          </p>
        ) : null}
        {inBag > 0 ? <p className="text-xs text-[var(--text-muted)]">{inBag} already in your bag</p> : null}
      </div>

      {/* Quantity and Add to bag on one row, Buy now under them */}
      {/* Quantity and Add to bag on one row (both 52px), Buy now under them
          as the quieter second choice, so only one terracotta button shows */}
      <div className="grid gap-3">
        {/* Under 480px the stepper gets its own row, so "Add to bag · ₹…"
            has the full width and never breaks (audit #15) */}
        <div className="flex flex-wrap min-[480px]:flex-nowrap items-stretch gap-3">
          <div className="inline-flex shrink-0 items-center h-[var(--btn-h-lg)] rounded-[var(--radius-button)] border border-[var(--border-strong)] bg-[var(--surface)]">
            <Button
              variant="icon"
              onClick={() => setQty(Math.max(1, qtyShown - 1))}
              disabled={!canBuy || qtyShown <= 1}
              className="h-full rounded-r-none"
              aria-label="Decrease quantity"
            >
              <MinusIcon className="w-5 h-5" />
            </Button>
            <span aria-live="polite" aria-label={`Quantity ${qtyShown}`} className="w-10 text-center text-base font-semibold tabular-nums">
              {qtyShown}
            </span>
            <Button
              variant="icon"
              onClick={() => setQty(Math.min(room, qtyShown + 1))}
              disabled={!canBuy || qtyShown >= room}
              className="h-full rounded-l-none"
              aria-label="Increase quantity"
            >
              <PlusIcon className="w-5 h-5" />
            </Button>
          </div>

          <Button
            ref={mainButtonRef}
            variant="primary"
            size="lg"
            onClick={handleAddToBag}
            disabled={!canBuy}
            className="flex-1 basis-full min-[480px]:basis-0 min-w-0 whitespace-normal"
          >
            {canBuy && lineTotal !== null ? (
              <>
                {"Add to bag · "}
                <RollingNumber value={formatInr(lineTotal)} />
              </>
            ) : (
              buttonLabel
            )}
          </Button>
        </div>

        <Button variant="secondary" size="lg" full onClick={handleBuyNow} disabled={!canBuy}>
          Buy now
        </Button>
      </div>

      <div className="grid justify-items-start gap-3">
        <WishlistButton productId={product.id} name={product.name} variant="text" className="-ml-1" />
        {isSaree(product) ? (
          <Button
            variant="whatsapp"
            size="md"
            icon={<MessageIcon className="w-5 h-5" />}
            onClick={() =>
              dispatchWhatsApp(`Namaste Telangaanam. I have a question about ${product.name} (${variant.weightOrMeasure}):`)
            }
            className="whitespace-normal text-left"
          >
            Ask about this saree on WhatsApp
          </Button>
        ) : null}
      </div>

      <PurchaseFacts textile={product.category === "handlooms"} />
      {product.category === "combos" ? (
        <Notice tone="info">
          <p>Sending it as a gift? Enter the receiver&apos;s address at checkout and add your message there.</p>
        </Notice>
      ) : null}

      {status ? (
        <p role="status" className="text-sm font-medium text-[var(--semantic-positive)]">
          {status}
        </p>
      ) : null}

      {unpriced ? (
        <Button variant="whatsapp" size="md" icon={<MessageIcon className="w-5 h-5" />} onClick={() => askOnWhatsApp(false)}>
          Ask price on WhatsApp
        </Button>
      ) : null}
      {product.bulkAvailable ? (
        <div className="text-[15px] text-[var(--text-muted)]">
          <p>Ordering 10+ packs for an event?</p>
          <Button
            variant="quiet"
            icon={<MessageIcon className="w-5 h-5 text-[var(--whatsapp)]" />}
            onClick={() => askOnWhatsApp(true)}
            className="-ml-1 whitespace-normal text-left"
          >
            Ask for bulk pricing on WhatsApp
          </Button>
        </div>
      ) : null}

      {/* Phone purchase bar; the page reserves its height below lg */}
      <div
        ref={barRef}
        aria-hidden={!showBar}
        className={`lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-[var(--dur-base)] ease-out motion-reduce:transition-none ${
          showBar ? "translate-y-0" : "translate-y-full pointer-events-none"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-[var(--text-primary)]">{product.name}</p>
            <p className="text-sm text-[var(--text-muted)] tabular-nums">
              {variant.weightOrMeasure} · {formatPrice(price)}
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            tabIndex={showBar ? 0 : -1}
            onClick={handleAddToBag}
            disabled={!canBuy}
            className="shrink-0 px-5"
          >
            {canBuy && lineTotal !== null ? `Add ${variant.weightOrMeasure} · ${formatInr(lineTotal)}` : buttonLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* The three facts a buyer checks before paying, next to the buttons, each
   from the real configuration and policies: delivery, returns, payment. */
function PurchaseFacts({ textile }: { textile: boolean }) {
  const online = useOnlinePayment();
  const { freeDeliveryThresholdHyderabad: hyd, freeDeliveryThresholdIndia: india, returnWindowDays, policies } = SITE_CONFIG;
  const LINK = "text-link";
  const rows: { icon: React.ReactNode; title: string; body: React.ReactNode }[] = [
    {
      icon: <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19.5a1.8 1.8 0 1 0 0-.01M17.5 19.5a1.8 1.8 0 1 0 0-.01" />,
      title: "Delivery",
      body: (
        <>
          Free over {formatInr(hyd)} in Hyderabad city and over {formatInr(india)} across India. The charge for your
          PIN code is shown at checkout.
          {policies.dispatchTime ? ` Dispatched ${policies.dispatchTime}.` : null}
        </>
      ),
    },
    {
      icon: <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" />,
      title: "Returns",
      body: textile ? (
        <>
          Unused, with tags{policies.returnWindowConfirmed ? `, within ${returnWindowDays} days of delivery` : ""}.{" "}
          <Link href="/refund-policy" className={LINK}>
            Returns policy
          </Link>
        </>
      ) : (
        <>
          Food can&apos;t be returned, for freshness. Damaged or wrong item?{" "}
          <Link href="/shipping-policy" className={LINK}>
            How to report it
          </Link>
        </>
      ),
    },
    {
      icon: <path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3" />,
      title: "Payment",
      body:
        online === null
          ? "Shown at checkout."
          : online.enabled
            ? "UPI, card or net banking at checkout."
            : "Place your order now. Our team confirms it and sends a UPI payment link on WhatsApp.",
    },
  ];
  return (
    <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
      {rows.map((r) => (
        <li key={r.title} className="flex gap-3 py-3 text-[15px]">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 w-5 h-5 shrink-0 text-[var(--ink)]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            {r.icon}
          </svg>
          <p className="text-[var(--text-muted)] leading-relaxed">
            <span className="font-semibold text-[var(--text-primary)]">{r.title}.</span> {r.body}
          </p>
        </li>
      ))}
    </ul>
  );
}
