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
import { DeliveryCheck } from "@/components/shop/DeliveryCheck";
import { ProductFold } from "@/components/shop/ProductFold";
import { WishlistButton } from "@/components/shop/WishlistButton";
import { Button, ButtonLink } from "@/components/ui/Button";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { Notice } from "@/components/ui/Notice";
import { usePinnedBarPadding } from "@/lib/use-pinned-bar";

/* Purchase panel on the product page, laid out after flamingoestate.com
   (owner, 23 December 2026): the sizes in one pill, a box with the chosen
   size's price and facts, then quantity and Add to bag. Real stock, quantity (capped by stock and the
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
  children,
}: {
  product: Product;
  // The story and the product's own folds: they sit under the buttons
  children?: React.ReactNode;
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
  const { price, soldOut, closed, low, available } = useVariantStock(variant.id, variant.price);
  const hidden = isHidden(state, product.id);
  const loading = available === null;
  const inBag = getVariantQty(variant.id);
  const cap = SITE_CONFIG.maxQtyPerLine;
  // How many more of this size can go in the bag
  const room = loading ? 0 : Math.max(0, Math.min(available, cap) - inBag);
  const unpriced = typeof price !== "number";
  const canBuy = !hidden && !loading && !closed && !soldOut && !unpriced && room > 0;
  const qtyShown = Math.max(1, Math.min(qty, room || 1));

  // The label says what happens and what it costs (research §4.6)
  const lineTotal = typeof price === "number" ? price * qtyShown : null;
  const buttonLabel = loading
    ? "Checking stock…"
    : closed
      ? "Opening soon"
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
    // Everything below the screen counts as "in view" here, so a jump straight
    // past the button is still noticed
    const io = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting), {
      rootMargin: "0px 0px 1000000px 0px",
    });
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
      <>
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
        {children}
      </>
    );
  }

  const sizeName = product.category === "handlooms" ? "Size or fabric" : product.category === "combos" ? "Box" : "Pack size";

  const perUnit = pricePer100g(price, variant.weightOrMeasure);
  const { freeDeliveryThresholdHyderabad: hyd, freeDeliveryThresholdIndia: india } = SITE_CONFIG;

  return (
    <div className="space-y-4">
      {/* Size choice: one pill with a part for each size, the chosen one filled */}
      {product.variants.length > 1 ? (
        <div
          role="radiogroup"
          aria-label={sizeName}
          className={`grid gap-1 border border-[var(--ink)] p-1 ${
            product.variants.length === 2 ? "grid-cols-2 rounded-full" : product.variants.length === 3 ? "grid-cols-3 rounded-full" : "grid-cols-2 rounded-[28px]"
          }`}
        >
          {product.variants.map((v, idx) => {
            // PD-3: a sold-out size says so before it is tapped
            const left = availableQty(state, v.id);
            const sizeSoldOut = !closed && left !== null && left <= 0;
            return (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={idx === selectedIdx}
                onClick={() => {
                  setSelectedIdx(idx);
                  setQty(1);
                  setStatus("");
                }}
                className="control-transition flex min-h-12 min-w-0 cursor-pointer flex-col items-center justify-center rounded-full px-2 text-center leading-tight text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] aria-checked:bg-[var(--accent)] aria-checked:text-[var(--on-accent)]"
              >
                <span className="block text-[15px] font-medium">{v.weightOrMeasure}</span>
                <span className="mt-0.5 block text-[13px] tabular-nums">
                  {sizeSoldOut ? "Sold out" : formatPrice(effectivePrice(state, v.id, v.price))}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {/* The chosen size: its price, and what is true of it today */}
      <div className="rounded-[14px] border border-[var(--ink)] px-4 py-4 sm:px-5">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-base text-[var(--text-primary)]">
            <span className="sr-only">{sizeName}: </span>
            {variant.weightOrMeasure}
          </p>
          <p className="flex flex-wrap items-baseline justify-end gap-x-2">
            <ApproxPrice amount={typeof price === "number" ? price : null} className="text-sm text-[var(--text-muted)] tabular-nums" />
            <span aria-live="polite" className="text-[1.375rem] leading-tight text-[var(--text-primary)] tabular-nums">
              {formatPrice(price)}
            </span>
          </p>
        </div>
        <ul className="mt-3 list-disc space-y-1 pl-4 text-sm leading-snug text-[var(--text-muted)] marker:text-[var(--text-primary)]">
          <li aria-live="polite">
            {loading ? (
              "Checking stock…"
            ) : closed ? (
              // No stock claim while nothing can be ordered
              "Opening soon"
            ) : soldOut ? (
              <span className="font-medium text-[var(--semantic-error)]">Sold out in this size. Try another size or check back soon.</span>
            ) : low ? (
              <span className="font-medium text-[var(--accent-text)]">Only {available} left in this size</span>
            ) : (
              <span className="font-medium text-[var(--semantic-positive)]">In stock</span>
            )}
          </li>
          <li>MRP, inclusive of all taxes{perUnit ? <span className="tabular-nums"> ({perUnit})</span> : null}</li>
          <li>
            Free delivery over {formatInr(hyd)} in Hyderabad city, {formatInr(india)} across India
          </li>
          {inBag > 0 ? <li>{inBag} already in your bag</li> : null}
        </ul>
      </div>

      {/* Quantity and Add to bag on one row (both 52px), Buy now under them
          as the quieter second choice, so only one terracotta button shows */}
      <div className="grid gap-2">
        {/* Under 380px the stepper gets its own row, so "Add to bag · ₹…"
            has the full width and never breaks (audit #15) */}
        <div className="flex flex-wrap min-[380px]:flex-nowrap items-stretch gap-2">
          <div className="inline-flex shrink-0 items-center h-[var(--btn-h-lg)] rounded-full border border-[var(--ink)]">
            <Button
              variant="icon"
              onClick={() => setQty(Math.max(1, qtyShown - 1))}
              disabled={!canBuy || qtyShown <= 1}
              className="h-full rounded-r-none"
              aria-label="Decrease quantity"
            >
              <MinusIcon className="w-5 h-5" />
            </Button>
            <span aria-live="polite" aria-label={`Quantity ${qtyShown}`} className="w-7 text-center text-base tabular-nums">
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
            className="flex-1 basis-full min-[380px]:basis-0 min-w-0 !px-4 whitespace-normal"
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

        {closed ? (
          <p className="text-[15px] text-[var(--text-muted)]">We aren&apos;t taking orders yet. You can save this to your wishlist.</p>
        ) : (
          <Button variant="secondary" size="lg" full onClick={handleBuyNow} disabled={!canBuy}>
            Buy now
          </Button>
        )}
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
      <DeliveryCheck amount={lineTotal} />

      {/* Phone purchase bar; the page reserves its height below lg */}
      <div
        ref={barRef}
        aria-hidden={!showBar}
        className={`lg:hidden fixed inset-x-0 bottom-0 !mb-0 z-40 border-t border-[var(--border)] bg-[var(--surface)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-[var(--dur-base)] ease-out motion-reduce:transition-none ${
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

      {children}

      <div className="!mt-0">
        <PurchaseFacts textile={product.category === "handlooms"} />
        {product.bulkAvailable ? (
          <ProductFold title="Ordering 10 or more packs">
            <Button
              variant="quiet"
              icon={<MessageIcon className="w-5 h-5 text-[var(--whatsapp)]" />}
              onClick={() => askOnWhatsApp(true)}
              className="-ml-1 whitespace-normal text-left"
            >
              Ask for bulk pricing on WhatsApp
            </Button>
          </ProductFold>
        ) : null}
      </div>
    </div>
  );
}

/* The three facts a buyer checks before paying, each from the real
   configuration and policies. The free-delivery rule is in the box above;
   these open on a tap. The page adds its own rows under these. */
function PurchaseFacts({ textile }: { textile: boolean }) {
  const online = useOnlinePayment();
  const { returnWindowDays, policies } = SITE_CONFIG;
  return (
    <div>
      <ProductFold title="Delivery">
        <p>
          Enter your PIN code above to see the charge. Checkout shows it again before you order.
          {policies.dispatchTime ? ` Dispatched ${policies.dispatchTime}.` : null}
        </p>
      </ProductFold>
      <ProductFold title="Returns">
        {textile ? (
          <p>
            Unused, with tags{policies.returnWindowConfirmed ? `, within ${returnWindowDays} days of delivery` : ""}.{" "}
            <Link href="/refund-policy" className="text-link">
              Returns policy
            </Link>
          </p>
        ) : (
          <p>
            Food can&apos;t be returned, for freshness. Damaged or wrong item?{" "}
            <Link href="/shipping-policy" className="text-link">
              How to report it
            </Link>
          </p>
        )}
      </ProductFold>
      <ProductFold title="Payment">
        <p>
          {online === null
            ? "Shown at checkout."
            : online.enabled
              ? "UPI, card or net banking at checkout."
              : "Place your order now. Our team confirms it and sends a UPI payment link on WhatsApp."}
        </p>
      </ProductFold>
    </div>
  );
}
