"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  LayoutGroup,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  ChevronDown,
  ChevronLeft,
  MessageSquare,
  Minus,
  Plus,
} from "lucide-react";
import {
  type Product,
  type ProductCategory,
} from "@/data/catalog";
import { SITE_CONFIG } from "@/data/config";
import { useCart } from "@/context/CartContext";
import { formatInr, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

const SHELF_SPRING = { type: "spring" as const, bounce: 0, duration: 0.55 };

const MQ_DESKTOP = "(min-width: 640px)";

function subscribeColumns(callback: () => void) {
  const mql = window.matchMedia(MQ_DESKTOP);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getColumnsSnapshot() {
  return window.matchMedia(MQ_DESKTOP).matches ? 4 : 2;
}

function getColumnsServerSnapshot() {
  return 4;
}

function getSilhouetteClasses(category: ProductCategory): string {
  switch (category) {
    case "masalas":
      return "w-[78%] max-w-[144px] aspect-[3/4]";
    case "pindi-vantalu":
      return "w-[86%] max-w-[156px] aspect-[4/4.6]";
    case "handlooms":
      return "w-[84%] max-w-[152px] aspect-[3/3.85]";
    case "combos":
      return "w-[92%] max-w-[168px] aspect-[4/3.6]";
  }
}

export function TelanganamProductShelf({
  products,
  scope = "wall",
}: {
  products: Product[];
  scope?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const cols = useSyncExternalStore(
    subscribeColumns,
    getColumnsSnapshot,
    getColumnsServerSnapshot,
  );

  const rows = useMemo(() => {
    const out: Product[][] = [];
    for (let i = 0; i < products.length; i += cols) {
      out.push(products.slice(i, i + cols));
    }
    return out;
  }, [products, cols]);

  const openProduct = useMemo(
    () => products.find((p) => p.id === openId) ?? null,
    [products, openId],
  );

  useEffect(() => {
    if (!openProduct) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [openProduct]);

  return (
    <LayoutGroup id={`telanganam-shelf-group-${scope}`}>
      <div className="w-full pt-2">
        {rows.map((row, rowIdx) => (
          <div
            key={`${scope}-row-${rowIdx}-${cols}`}
            className="relative mb-12 last:mb-0"
          >
            {/* Objects resting directly on the floating shelf surface */}
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 items-end gap-4 sm:gap-8 px-2 sm:px-6">
              {row.map((product) => {
                const isOpen = openId === product.id;
                const defaultVariant = product.variants[0];
                const frameSize = getSilhouetteClasses(product.category);

                return (
                  <div
                    key={product.id}
                    className="flex flex-col items-center justify-end"
                  >
                    {isOpen ? (
                      <div className={cn(frameSize)} aria-hidden="true" />
                    ) : (
                      <motion.button
                        layoutId={`shelf-item-${scope}-${product.id}`}
                        type="button"
                        onClick={() => setOpenId(product.id)}
                        aria-label={`${product.name}, ${formatPrice(defaultVariant.price)}`}
                        transition={SHELF_SPRING}
                        className={cn(
                          "group relative flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] rounded-lg",
                          frameSize,
                        )}
                      >
                        {/* Studio-lit object frame */}
                        <div className="relative size-full overflow-hidden rounded-t-[6px] rounded-b-[2px] border border-[var(--border)] bg-[var(--surface-subtle)] transition-transform duration-200 ease-out group-hover:-translate-y-1">
                          <Image
                            src={product.image}
                            alt={`${product.name} — ${product.te}`}
                            fill
                            sizes="(max-width: 640px) 44vw, 210px"
                            className="object-cover"
                          />
                          {/* Softbox studio shading across the front face */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0)_16%,rgba(255,255,255,0)_84%,rgba(20,18,16,0.14)_100%)]"
                          />
                          {/* Top highlight rim & base contact occlusion */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/30"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-3 bg-gradient-to-t from-black/20 to-transparent"
                          />
                        </div>

                      </motion.button>
                    )}
                  </div>
                );
              })}
            </div>


            {/* Centered label row beneath each product */}
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 px-2 sm:px-6">
              {row.map((product) => {
                const base = product.variants[0];
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => setOpenId(product.id)}
                    className="group text-center cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <div className="text-[13px] sm:text-[14px] leading-tight font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors">
                      {product.name}
                    </div>
                    <div className="mt-1 font-telugu text-[11px] text-[var(--text-muted)]">
                      {product.te}
                    </div>
                    <div className="mt-0.5 text-[12px] sm:text-[13px] text-[var(--text-secondary)] tabular-nums">
                      {product.variants.length > 1
                        ? `from ${formatPrice(base.price)}`
                        : formatPrice(base.price)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {openProduct ? (
          <ShelfProductModal
            key={openProduct.id}
            product={openProduct}
            scope={scope}
            onClose={() => setOpenId(null)}
          />
        ) : null}
      </AnimatePresence>
    </LayoutGroup>
  );
}

function ShelfProductModal({
  product,
  scope,
  onClose,
}: {
  product: Product;
  scope: string;
  onClose: () => void;
}) {
  const { addItem, openDrawer, dispatchWhatsApp } = useCart();
  const reduceMotion = useReducedMotion();

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>(
    product.category === "handlooms" ? "Weave & material" : "Ingredients",
  );

  const closeRef = useRef<HTMLButtonElement | null>(null);
  const rotateY = useMotionValue(0);
  const sheenX = useTransform(rotateY, [-36, 36], ["-20%", "20%"]);
  const dragRef = useRef<{
    startX: number;
    startAngle: number;
    samples: { x: number; t: number }[];
  } | null>(null);

  const variant = product.variants[selectedVariantIdx] ?? product.variants[0];

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    if (reduceMotion) return;
    // Gentle single presentation sway on arrival
    rotateY.set(-14);
    const controls = animate(rotateY, 0, {
      type: "spring",
      bounce: 0,
      duration: 0.75,
    });
    return () => controls.stop();
  }, [rotateY, reduceMotion]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    rotateY.stop();
    dragRef.current = {
      startX: e.clientX,
      startAngle: rotateY.get(),
      samples: [{ x: e.clientX, t: e.timeStamp }],
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const rawAngle = drag.startAngle + (e.clientX - drag.startX) / 5.5;
    const clamped = Math.max(-36, Math.min(36, rawAngle));
    rotateY.set(clamped);
    drag.samples.push({ x: e.clientX, t: e.timeStamp });
    if (drag.samples.length > 5) drag.samples.shift();
  };

  const onPointerUp = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;
    const first = drag.samples[0];
    const last = drag.samples[drag.samples.length - 1];
    const vx =
      last.t > first.t
        ? ((last.x - first.x) / (last.t - first.t)) * 1000
        : 0;
    const angularVelocity = vx / 5.5;
    animate(rotateY, 0, {
      type: "spring",
      bounce: 0,
      duration: 0.85,
      velocity: angularVelocity,
    });
  };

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
        price: variant.price,
      },
      qty,
    );
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

  const handleBulkEnquiry = () => {
    dispatchWhatsApp(
      `Namaste Telanganam. I would like a bulk or festival box quote for:\n- ${product.name} (${variant.label})\n\nPlease share bulk pricing and dispatch timeline.`,
    );
  };

  const sections: [string, ReactNode][] = [
    [
      product.category === "handlooms" ? "Weave & material" : "Ingredients",
      <ul key="ingredients" className="list-disc space-y-1 pl-5">
        {product.ingredientsOrMaterial.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>,
    ],
    [
      product.category === "handlooms" ? "Care guide" : "Serving & kitchen note",
      <p key="care">{product.preparationOrCare}</p>,
    ],
    [
      "Pairings & bulk orders",
      <div key="pairings" className="space-y-3">
        <p className="text-[var(--text-secondary)]">
          Commonly paired with {product.pairingTags.join(", ")}.
        </p>
        {product.bulkAvailable ? (
          <button
            type="button"
            onClick={handleBulkEnquiry}
            className="control-transition inline-flex items-center gap-2 text-sm font-medium text-[var(--semantic-positive)] hover:underline cursor-pointer"
          >
            <MessageSquare className="size-4" strokeWidth={1.6} />
            <span>Request bulk pricing for 10+ packs</span>
          </button>
        ) : null}
      </div>,
    ],
  ];

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      className="fixed inset-x-0 top-16 bottom-0 z-30 overflow-y-auto"
    >
      {/* Solid warm parchment backdrop matching Telanganam */}
      <motion.div
        className="fixed inset-0 bg-[var(--bg)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
      />

      <div className="relative mx-auto grid min-h-full max-w-[1140px] grid-cols-1 items-center gap-8 px-4 sm:px-8 py-8 md:grid-cols-[1.02fr_1fr] md:gap-14">
        {/* Left: Floating product stage resting on gallery plinth */}
        <div className="relative flex flex-col items-center justify-center md:min-h-[480px]">
          <div style={{ perspective: 1100 }} className="relative z-10 w-full flex justify-center">
            <motion.div
              layoutId={`shelf-item-${scope}-${product.id}`}
              transition={SHELF_SPRING}
              style={{ rotateY }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className="relative aspect-[4/5] w-full max-w-[290px] sm:max-w-[340px] cursor-grab touch-none select-none active:cursor-grabbing overflow-hidden rounded-t-xl rounded-b-[4px] border border-[var(--border)] bg-[var(--surface-subtle)] shadow-[0_24px_48px_-24px_rgba(20,18,16,0.3)]"
            >
              <Image
                src={product.image}
                alt={`${product.name} — ${product.te}`}
                fill
                priority
                sizes="(max-width: 768px) 80vw, 340px"
                className="object-cover pointer-events-none"
              />
              <motion.div
                aria-hidden="true"
                style={{ x: sheenX }}
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,rgba(255,255,255,0.28)_0%,rgba(255,255,255,0)_32%,rgba(255,255,255,0)_74%,rgba(20,18,16,0.16)_100%)]"
              />
            </motion.div>
          </div>

          {/* Crisp studio plinth right under the object */}
          <motion.div
            aria-hidden="true"
            className="relative -mt-[2px] h-[16px] w-[88%] max-w-[420px] rounded-[3px] bg-[linear-gradient(to_bottom,var(--shelf-edge-1),var(--shelf-edge-2))] shadow-[0_18px_40px_-12px_rgba(20,18,16,0.2)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
          <p className="mt-5 text-xs text-[var(--text-muted)]">Drag to tilt</p>
        </div>

        {/* Right: Product specifications, pack sizes & bag actions */}
        <motion.div
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 20 }}
          transition={{ ...SHELF_SPRING, delay: 0.04 }}
          className="relative z-20"
        >
          <div className="mb-6 flex items-center justify-between gap-4">
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="-ml-1.5 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-[var(--text-primary)] underline-offset-4 hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              <ChevronLeft className="size-4" strokeWidth={2} />
              <span>Shelf</span>
            </button>

            <Link
              href={`/shop/${product.slug}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
            >
              Full product page
            </Link>
          </div>

          <h2 className="font-display text-[clamp(28px,3.6vw,38px)] leading-[1.08] font-medium text-[var(--text-primary)] tracking-[-0.02em]">
            {product.name}
          </h2>
          <p lang="te" className="mt-1 font-telugu text-base text-[var(--text-muted)]">
            {product.te}
          </p>
          <p className="mt-3 text-base text-[var(--text-secondary)] leading-snug">
            {product.shortDesc}
          </p>

          <div className="mt-5 flex items-baseline gap-2.5 tabular-nums">
            <span className="font-display text-2xl font-medium text-[var(--text-primary)]">
              {formatPrice(variant.price)}
            </span>
            <span className="text-sm text-[var(--text-muted)]">
              per {variant.unitLabel}
            </span>
          </div>

          <p className="mt-4 max-w-[54ch] text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
            {product.story}
          </p>

          {/* Pack / Cut sizes */}
          <fieldset className="mt-6">
            <legend className="mb-2.5 text-sm font-medium text-[var(--text-primary)]">
              Pack or cut size
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {product.variants.map((v, idx) => {
                const active = idx === selectedVariantIdx;
                return (
                  <label
                    key={v.id}
                    className={cn(
                      "flex cursor-pointer items-center justify-between rounded-lg border bg-[var(--surface)] px-3.5 py-2.5 text-sm transition-[border-color,box-shadow] duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--accent)]",
                      active
                        ? "border-[var(--accent)] shadow-[0_0_0_1px_var(--accent)]"
                        : "border-[var(--border-strong)] hover:border-[var(--text-secondary)]",
                    )}
                  >
                    <input
                      type="radio"
                      name={`shelf-size-${product.id}`}
                      value={v.id}
                      checked={active}
                      onChange={() => setSelectedVariantIdx(idx)}
                      className="sr-only"
                    />
                    <span className="font-medium text-[var(--text-primary)]">
                      {v.weightOrMeasure}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                      {formatPrice(v.price)}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Stepper + Add to bag */}
          <div className="mt-6 flex flex-wrap items-stretch gap-3">
            <div className="flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] h-11">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty === 1}
                className="grid h-full w-10 place-items-center rounded-l-lg text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] disabled:text-[var(--text-muted)] cursor-pointer disabled:cursor-not-allowed"
              >
                <Minus className="size-4" strokeWidth={1.75} />
              </button>
              <span
                className="w-8 text-center text-sm font-medium tabular-nums text-[var(--text-primary)]"
                aria-live="polite"
              >
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(25, q + 1))}
                className="grid h-full w-10 place-items-center rounded-r-lg text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                <Plus className="size-4" strokeWidth={1.75} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="control-transition h-11 flex-1 min-w-[160px] rounded-lg bg-[var(--accent)] px-6 text-sm font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span aria-live="polite">
                {addedFeedback ? "Added to bag" : "Add to bag"}
              </span>
            </button>

            {addedFeedback ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openDrawer();
                }}
                className="control-transition h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                View bag
              </button>
            ) : null}
          </div>

          {/* Delivery & origin summary */}
          <dl className="mt-6 grid gap-1.5 text-xs sm:text-sm leading-snug">
            <div className="flex flex-wrap gap-2">
              <dt className="font-medium text-[var(--text-primary)]">
                Delivery:
              </dt>
              <dd className="text-[var(--text-secondary)] tabular-nums">
                Free over{" "}
                {formatInr(SITE_CONFIG.freeDeliveryThresholdHyderabad)} in
                Hyderabad, or{" "}
                {formatInr(SITE_CONFIG.freeDeliveryThresholdIndia)} across India
              </dd>
            </div>
            <div className="flex flex-wrap gap-2">
              <dt className="font-medium text-[var(--text-primary)]">
                Origin:
              </dt>
              <dd className="text-[var(--text-secondary)]">
                {product.shelfLifeOrOrigin}
              </dd>
            </div>
          </dl>

          {/* Details & Ingredients accordion */}
          <div className="mt-7 border-t border-[var(--border)]">
            {sections.map(([title, body]) => {
              const isOpen = openAccordion === title;
              return (
                <div key={title} className="border-b border-[var(--border)]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenAccordion(isOpen ? null : title)}
                    className="flex w-full items-center justify-between py-3.5 text-left text-sm sm:text-base font-medium text-[var(--text-primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  >
                    <span>{title}</span>
                    <ChevronDown
                      className={cn(
                        "size-4 text-[var(--text-muted)] transition-transform duration-200",
                        isOpen && "rotate-180",
                      )}
                      strokeWidth={1.75}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={SHELF_SPRING}
                        className="overflow-hidden"
                      >
                        <div className="pb-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {body}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
