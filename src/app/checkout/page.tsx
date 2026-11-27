"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { formatInr, formatPrice } from "@/lib/format";
import { buildCartWhatsAppMessage } from "@/lib/whatsapp";
import { MessageIcon } from "@/components/brand/Icons";

export default function CheckoutPage() {
  const { items, totalCount, subtotal, hasUnpricedItems, dispatchWhatsApp } =
    useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Hyderabad");
  const [pincode, setPincode] = useState("");
  const [zone, setZone] = useState<"hyderabad" | "india">("hyderabad");
  const [giftNote, setGiftNote] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [dispatched, setDispatched] = useState(false);

  const freeThreshold =
    zone === "hyderabad"
      ? SITE_CONFIG.freeDeliveryThresholdHyderabad
      : SITE_CONFIG.freeDeliveryThresholdIndia;
  const shippingFee =
    !SITE_CONFIG.showStarterPrices || items.length === 0
      ? 0
      : subtotal >= freeThreshold
        ? 0
        : zone === "hyderabad"
          ? SITE_CONFIG.standardDeliveryHyderabad
          : SITE_CONFIG.standardDeliveryIndia;
  const grandTotal = subtotal + shippingFee;

  const invalidName = Boolean(touched.name && !name.trim());
  const invalidPhone = Boolean(
    touched.phone && phone.replace(/\D/g, "").length < 7,
  );
  const invalidAddress = Boolean(touched.address && !address.trim());
  const invalidCity = Boolean(touched.city && !city.trim());
  const invalidPin = Boolean(
    touched.pincode && pincode.replace(/\D/g, "").length < 5,
  );

  const handleCheckoutSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (items.length === 0) return;

    setTouched({
      name: true,
      phone: true,
      address: true,
      city: true,
      pincode: true,
    });

    if (
      !name.trim() ||
      phone.replace(/\D/g, "").length < 7 ||
      !address.trim() ||
      !city.trim() ||
      pincode.replace(/\D/g, "").length < 5
    ) {
      return;
    }

    const message = buildCartWhatsAppMessage(
      items.map((i) => ({
        name: i.name,
        variantLabel: i.variantLabel,
        qty: i.qty,
        unitPrice: i.price,
      })),
      {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        pincode: pincode.trim(),
        zone,
        giftNote,
      },
    );

    setDispatched(true);
    dispatchWhatsApp(message);
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[900px] px-4 sm:px-8 py-16 text-center">
        <h1 className="font-display text-3xl font-medium text-[var(--text-primary)] mb-3">
          Nothing to check out yet
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mb-6">
          Add Telanganam masalas, pindi vantalu, or handlooms to your bag
          first.
        </p>
        <Link
          href="/shop"
          className="control-transition inline-flex rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
        >
          Go to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-12 sm:py-16">
      <div className="mb-8">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
          Delivery &amp; order confirmation
        </h1>
          <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
            చెక్‌అవుట్
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleCheckoutSubmit}
          noValidate
          className="lg:col-span-7 rounded-xl surface-card p-6 sm:p-8 grid gap-4"
        >
          <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
            Delivery zone &amp; address
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setZone("hyderabad");
                setCity("Hyderabad");
              }}
              className={`control-transition rounded-lg p-4 text-left border cursor-pointer ${
                zone === "hyderabad"
                  ? "bg-[var(--accent-tint)] border-[var(--accent)]"
                  : "bg-[var(--bg)] border-[var(--border)] hover:border-[var(--border-strong)]"
              }`}
            >
              <span className="block text-sm font-medium text-[var(--text-primary)]">
                Hyderabad local
              </span>
              <span className="block text-xs text-[var(--text-secondary)] mt-1 tabular-nums">
                Free over{" "}
                {formatInr(SITE_CONFIG.freeDeliveryThresholdHyderabad)}, same
                or next day
              </span>
            </button>

            <button
              type="button"
              onClick={() => setZone("india")}
              className={`control-transition rounded-lg p-4 text-left border cursor-pointer ${
                zone === "india"
                  ? "bg-[var(--accent-tint)] border-[var(--accent)]"
                  : "bg-[var(--bg)] border-[var(--border)] hover:border-[var(--border-strong)]"
              }`}
            >
              <span className="block text-sm font-medium text-[var(--text-primary)]">
                Rest of India
              </span>
              <span className="block text-xs text-[var(--text-secondary)] mt-1 tabular-nums">
                Free over {formatInr(SITE_CONFIG.freeDeliveryThresholdIndia)},
                tracked in 3–6 days
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
              Full name *
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                placeholder="Your full name"
                className={`h-11 rounded-lg border bg-[var(--bg)] px-3.5 text-base font-normal text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] ${
                  invalidName
                    ? "border-[var(--accent)]"
                    : "border-[var(--border-strong)]"
                }`}
              />
              {invalidName ? (
                <span className="text-xs font-medium text-[var(--accent-text)]">
                  Enter your name.
                </span>
              ) : null}
            </label>
            <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
              Phone / WhatsApp *
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                placeholder="+91 98..."
                className={`h-11 rounded-lg border bg-[var(--bg)] px-3.5 text-base font-normal text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] ${
                  invalidPhone
                    ? "border-[var(--accent)]"
                    : "border-[var(--border-strong)]"
                }`}
              />
              {invalidPhone ? (
                <span className="text-xs font-medium text-[var(--accent-text)]">
                  Enter a valid phone number.
                </span>
              ) : null}
            </label>
          </div>

          <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
            Street address / Flat / Colony *
            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, address: true }))}
              placeholder="House no., apartment, street, landmark"
              className={`rounded-lg border bg-[var(--bg)] px-3.5 py-3 text-base font-normal text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] ${
                invalidAddress
                  ? "border-[var(--accent)]"
                  : "border-[var(--border-strong)]"
              }`}
            />
            {invalidAddress ? (
              <span className="text-xs font-medium text-[var(--accent-text)]">
                Enter your delivery address.
              </span>
            ) : null}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
              City *
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, city: true }))}
                className={`h-11 rounded-lg border bg-[var(--bg)] px-3.5 text-base font-normal text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] ${
                  invalidCity
                    ? "border-[var(--accent)]"
                    : "border-[var(--border-strong)]"
                }`}
              />
              {invalidCity ? (
                <span className="text-xs font-medium text-[var(--accent-text)]">
                  Enter your city.
                </span>
              ) : null}
            </label>
            <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
              PIN code *
              <input
                type="text"
                inputMode="numeric"
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, pincode: true }))}
                placeholder="e.g. 500038"
                className={`h-11 rounded-lg border bg-[var(--bg)] px-3.5 text-base font-normal text-[var(--text-primary)] tabular-nums focus:outline-none focus:border-[var(--accent)] ${
                  invalidPin
                    ? "border-[var(--accent)]"
                    : "border-[var(--border-strong)]"
                }`}
              />
              {invalidPin ? (
                <span className="text-xs font-medium text-[var(--accent-text)]">
                  Enter a valid PIN code.
                </span>
              ) : null}
            </label>
          </div>

          <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
            Gift or packing note (optional)
            <input
              type="text"
              value={giftNote}
              onChange={(e) => setGiftNote(e.target.value)}
              placeholder="Greeting card note or spice preference"
              className="h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-base font-normal text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>

          <p className="text-xs text-[var(--text-secondary)] leading-relaxed border-t border-[var(--border)] pt-3">
            Your itemized order and delivery address go straight to our
            Telanganam WhatsApp desk to confirm dispatch timing and share a
            direct UPI payment link.
          </p>

          {dispatched ? (
            <p className="text-xs font-medium text-[var(--semantic-positive)] bg-[var(--semantic-positive-tint)] rounded-lg px-4 py-3">
              Your order summary is ready to send on WhatsApp
            </p>
          ) : null}

          <button
            type="submit"
            className="control-transition w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--semantic-positive)] px-6 py-4 text-base font-medium text-white hover:bg-[var(--semantic-positive-hover)] cursor-pointer"
          >
            <MessageIcon className="w-4 h-4" />
            <span>Place order on WhatsApp</span>
          </button>
        </form>

        <aside className="lg:col-span-5 rounded-xl surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-medium text-[var(--text-primary)] tabular-nums">
              Items ({totalCount})
            </h2>
            <Link
              href="/cart"
              className="control-transition text-xs font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]"
            >
              Edit bag
            </Link>
          </div>

          <ul className="divide-y divide-[var(--border)] max-h-80 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.variantId} className="py-3 flex gap-3 items-center">
                <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-[var(--surface-subtle)] shrink-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                    {item.variantLabel} × {item.qty}
                  </p>
                </div>
                <span className="text-sm font-medium text-[var(--text-primary)] tabular-nums">
                  {typeof item.price === "number" &&
                  SITE_CONFIG.showStarterPrices
                    ? formatInr(item.price * item.qty)
                    : formatPrice(item.price)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-[var(--border)] pt-4 text-sm">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Subtotal</span>
              <span className="font-medium text-[var(--text-primary)] tabular-nums">
                {!hasUnpricedItems ? formatInr(subtotal) : "Confirm on WhatsApp"}
              </span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>
                Shipping ({zone === "hyderabad" ? "Hyderabad" : "Pan-India"})
              </span>
              <span className="font-medium text-[var(--semantic-positive)] tabular-nums">
                {hasUnpricedItems
                  ? "Confirm on WhatsApp"
                  : shippingFee === 0
                    ? "Free"
                    : formatInr(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-[var(--border)]">
              <span className="font-medium text-[var(--text-primary)]">
                Estimated payable
              </span>
              <span className="font-display text-2xl font-medium text-[var(--text-primary)] tabular-nums">
                {!hasUnpricedItems
                  ? formatInr(grandTotal)
                  : "Confirm on WhatsApp"}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
