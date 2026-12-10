"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { formatInr, formatInrPaise } from "@/lib/format";
import { useStore } from "@/lib/store/store";
import {
  checkCoupon,
  deliveryFee,
  placeOrder,
  priceBag,
  setOrderReceipt,
} from "@/lib/store/orders";
import { requestReceipt } from "@/lib/receipt";
import type { DeliveryZone } from "@/lib/store/types";
import { findVariant } from "@/data/skus";
import { isExportable } from "@/data/catalog";

const findVariantRate = (variantId: string) =>
  findVariant(variantId)?.meta.gstRate ?? 0;
import {
  isEmail,
  isHyderabadPin,
  isPin,
  isPostcode,
  normaliseIntlPhone,
  normalisePhone,
} from "@/lib/validate";
import {
  INDIAN_STATES,
  lookupPincode,
  stateFromPin,
  type PincodeResult,
} from "@/lib/pincode";
import {
  fetchServerQuote,
  isServerCoupon,
  shippingToBeConfirmed,
} from "@/lib/pricing";
import {
  COUNTRIES,
  INDIA,
  countryByCode,
  countryName,
  internationalEnabled,
} from "@/lib/international";
import { setCurrency } from "@/lib/currency";
import { ApproxPrice, CurrencyPicker } from "@/components/shop/ApproxPrice";
import { useOnlinePayment } from "@/lib/payments/client";
import type { PriceCheck } from "@/lib/store/types";
import { computeTax } from "@/lib/store/tax";
import { Button, ButtonLink } from "@/components/ui/Button";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { FieldError } from "@/components/ui/FieldError";
import { AlertIcon } from "@/components/brand/Icons";
import { CheckoutSteps } from "@/components/shop/CheckoutSteps";

const CHECKOUT_KEY = "telanganam_checkout_key";

// One key per checkout: kept for the browser tab, so a double tap or a
// refresh sends the same key and gets the same order back
function checkoutKey() {
  try {
    const saved = window.sessionStorage.getItem(CHECKOUT_KEY);
    if (saved) return saved;
    const key = `ck-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(CHECKOUT_KEY, key);
    return key;
  } catch {
    return `ck-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

type Lookup = { pin: string; result: PincodeResult | "loading" } | null;

// Fields: 48px, 16px text, the focus ring and a red border when invalid
// (.ui-field in globals.css)
const INPUT = "ui-field";
// Every label is a grid item: min-w-0 lets it (and its select) shrink to the
// column instead of pushing the page sideways on phones
const LABEL = "grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalCount, clearCart } = useCart();
  const state = useStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [pincode, setPincode] = useState("");
  // ISO country code; India unless the customer picks another served country
  const [country, setCountry] = useState(INDIA);
  const [lookup, setLookup] = useState<Lookup>(null);
  const lookupAbort = useRef<AbortController | null>(null);
  const [giftNote, setGiftNote] = useState("");
  // Marketing is opt-in only: unticked until the customer ticks it
  const [offers, setOffers] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitError, setSubmitError] = useState("");
  const [placing, setPlacing] = useState(false);
  const online = useOnlinePayment();
  // Signed-in customers get their email filled in, so the order shows in
  // their account
  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/me", { signal: ctrl.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((d: { email?: string | null }) => {
        if (d?.email) setEmail((e) => e || d.email!);
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  // Prices come from the catalogue and staff price list, not from the bag
  const bag = useMemo(
    () =>
      priceBag(
        state,
        items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
      ),
    [state, items],
  );
  // Outside India: postcode instead of PIN, phone with country code, no
  // state list, delivery charge confirmed on WhatsApp, GST zero-rated
  const abroad =
    internationalEnabled() &&
    country !== INDIA &&
    countryByCode(country) !== null;
  // Delivery zone follows the country and PIN code: no need to ask
  const zone: DeliveryZone = abroad
    ? "international"
    : isHyderabadPin(pincode)
      ? "hyderabad"
      : "india";
  const found =
    !abroad && lookup?.pin === pincode && lookup.result !== "loading"
      ? lookup.result
      : null;
  const pinKnown = found?.status === "found" ? found : null;
  const phoneOk = abroad ? normaliseIntlPhone(phone) : normalisePhone(phone);
  // Items that stay in India when the order goes abroad
  const staysInIndia = abroad
    ? items.filter((i) => {
        const ref = findVariant(i.variantId);
        return ref ? !isExportable(ref.product) : false;
      })
    : [];

  const changeCountry = (code: string) => {
    setCountry(code);
    lookupAbort.current?.abort();
    setLookup(null);
    setPincode("");
    setCity("");
    setRegion("");
    setArea("");
    setTouched((t) => ({
      ...t,
      phone: false,
      pincode: false,
      city: false,
      region: false,
    }));
    // The "≈" amounts follow the delivery country
    setCurrency(
      code === INDIA ? "INR" : (countryByCode(code)?.currency ?? "INR"),
    );
  };

  // Look the PIN up as soon as it has 6 digits, like most Indian checkouts:
  // city and state fill in, and the area list offers the localities
  const changePincode = (raw: string) => {
    if (abroad) {
      setPincode(raw.slice(0, 10));
      return;
    }
    const pin = raw.replace(/\D/g, "").slice(0, 6);
    setPincode(pin);
    lookupAbort.current?.abort();
    if (!isPin(pin)) {
      setLookup(null);
      return;
    }
    const ctrl = new AbortController();
    lookupAbort.current = ctrl;
    setLookup({ pin, result: "loading" });
    lookupPincode(pin, ctrl.signal)
      .then((result) => {
        setLookup({ pin, result });
        if (result.status === "found") {
          setCity(result.city);
          setRegion(result.state);
          setArea((a) =>
            a && result.areas.includes(a)
              ? a
              : result.areas.length === 1
                ? result.areas[0]
                : "",
          );
        } else if (result.status === "unavailable") {
          // India Post didn't answer: fill what the PIN itself tells us
          const guess = stateFromPin(pin);
          if (guess) setRegion((r) => r || guess);
          if (isHyderabadPin(pin)) setCity((c) => c || "Hyderabad");
        }
      })
      .catch(() => {});
  };
  const stateOptions =
    region && !(INDIAN_STATES as readonly string[]).includes(region)
      ? [region, ...INDIAN_STATES]
      : INDIAN_STATES;

  const coupon = appliedCoupon
    ? checkCoupon(state, appliedCoupon, bag.subtotal, phoneOk)
    : null;
  const discount = coupon && coupon.ok ? coupon.discount : 0;
  const shipping = deliveryFee(bag.subtotal - discount, zone);
  const shippingLater = shippingToBeConfirmed(zone);
  const total = bag.subtotal - discount + shipping;
  // GST already inside the total, split by where it is delivered (none on
  // an export)
  const gst = useMemo(() => {
    const t = computeTax(
      bag.lines.map((l) => ({
        amount: l.unitPrice * l.qty,
        gstRate: findVariantRate(l.variantId),
      })),
      discount,
      shipping,
      abroad ? undefined : region || undefined,
      abroad,
    ).order;
    return {
      total: Math.round((t.cgst + t.sgst + t.igst) * 100) / 100,
      kind: t.kind,
    };
  }, [bag.lines, discount, shipping, region, abroad]);
  const freeAt =
    zone === "hyderabad"
      ? SITE_CONFIG.freeDeliveryThresholdHyderabad
      : SITE_CONFIG.freeDeliveryThresholdIndia;

  const errors = {
    name: !name.trim() ? "Enter your name." : "",
    phone: phoneOk
      ? ""
      : abroad
        ? "Enter your number with the country code, e.g. +971 50 123 4567."
        : "Enter a 10-digit mobile number.",
    email: email.trim() && !isEmail(email) ? "Check the email address." : "",
    address:
      address.trim().length < 5
        ? "Enter your house or flat number and street."
        : "",
    city: !city.trim() ? "Enter your city or town." : "",
    region: !abroad && !region ? "Choose your state." : "",
    pincode: abroad
      ? !isPostcode(pincode)
        ? "Enter your postcode or ZIP code."
        : ""
      : !isPin(pincode)
        ? "Enter a 6-digit PIN code."
        : found?.status === "not-found"
          ? "We couldn't find this PIN code. Please check it."
          : "",
  };
  const show = (k: keyof typeof errors) => (touched[k] ? errors[k] : "");
  const touch = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }));

  const applyCoupon = () => {
    const code = couponInput.trim();
    if (!code) return;
    const check = checkCoupon(state, code, bag.subtotal, phoneOk);
    if (check.ok) {
      setAppliedCoupon(check.coupon.code);
      setCouponMessage(
        `${check.coupon.code} applied: you save ${formatInr(check.discount)}.`,
      );
    } else {
      setAppliedCoupon("");
      setCouponMessage(check.reason);
    }
  };

  // A second tap while the first is still being checked is ignored
  const submitting = useRef(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting.current) return;
    setSubmitError("");
    setTouched({
      name: true,
      phone: true,
      email: true,
      address: true,
      city: true,
      region: true,
      pincode: true,
    });
    if (Object.values(errors).some(Boolean)) return;
    if (bag.hasProblems) {
      setSubmitError(
        "Some items in your bag need changing first (see the notes beside them).",
      );
      return;
    }
    if (staysInIndia.length > 0) {
      setSubmitError(
        `${staysInIndia.map((i) => i.name).join(", ")} can't be sent to ${countryName(country)}: fresh sweets are delivered within India only. Please remove ${staysInIndia.length === 1 ? "it" : "them"} from your bag or choose India.`,
      );
      return;
    }
    setPlacing(true);
    submitting.current = true;
    const lines = items.map((i) => ({ variantId: i.variantId, qty: i.qty }));
    const usedCoupon = coupon && coupon.ok ? appliedCoupon : "";

    // Server price check: the server re-prices the bag from the catalogue.
    // Staff price changes and Admin-made coupons exist only in the staff
    // member's own browser until the database is connected, so a bag using
    // them is recorded as "staff prices" rather than refused.
    const usesStaffPrices =
      lines.some((l) => state.priceOverrides[l.variantId] !== undefined) ||
      (usedCoupon !== "" && !isServerCoupon(usedCoupon));
    const server = await fetchServerQuote({
      lines,
      pincode: pincode.trim(),
      state: region,
      country: abroad ? country : undefined,
      couponCode: usedCoupon,
    });
    let priceCheck: PriceCheck;
    if (!server) {
      priceCheck = { status: "offline" };
    } else if (usesStaffPrices) {
      priceCheck = {
        status: "staff-prices",
        ...(server.ok ? { serverTotal: server.total } : {}),
      };
    } else if (!server.ok || Math.abs(server.total - total) >= 0.01) {
      setPlacing(false);
      submitting.current = false;
      setSubmitError(
        server.ok
          ? `Prices have changed since this page opened: the total is now ${formatInr(server.total)}. Please refresh the page and check your bag.`
          : server.error,
      );
      return;
    } else {
      priceCheck = { status: "verified", serverTotal: server.total };
    }

    const result = placeOrder({
      lines,
      customer: {
        name: name.trim(),
        phone: phoneOk!,
        email: email.trim(),
        address: [address.trim(), area.trim()].filter(Boolean).join(", "),
        city: city.trim(),
        state: region.trim(),
        pincode: pincode.trim(),
        zone,
        ...(abroad ? { country } : {}),
        marketingOptIn: offers,
      },
      giftNote,
      couponCode: usedCoupon,
      checkoutKey: checkoutKey(),
      priceCheck,
    });
    if (!result.ok) {
      setPlacing(false);
      submitting.current = false;
      setSubmitError(result.error);
      return;
    }
    // The server seals the order into a tracking link that opens on any
    // device; the order is placed either way
    if (!result.order.receipt) {
      const token = await requestReceipt(result.order);
      if (token) setOrderReceipt(result.order.number, token);
    }
    try {
      window.sessionStorage.removeItem(CHECKOUT_KEY);
    } catch {}
    clearCart();
    // With online payment on, the order page opens the payment window
    router.push(
      `/order?no=${encodeURIComponent(result.order.number)}&new=1${online?.enabled ? "&pay=1" : ""}`,
    );
  };

  if (items.length === 0 && !placing) {
    return (
      <div className="mx-auto max-w-[900px] px-4 sm:px-8 py-16 text-center">
        <h1 className="font-display text-3xl font-medium text-[var(--text-primary)] mb-3">
          Nothing to check out yet
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mb-6">
          Add Telanganam masalas, pindi vantalu, or handlooms to your bag first.
        </p>
        <ButtonLink href="/food" variant="primary" size="md">
          Shop Telanganam Kitchen
        </ButtonLink>
      </div>
    );
  }

  // Props for a field: the class, aria-invalid and a link to its message
  const field = (k: keyof typeof errors) => ({
    className: INPUT,
    "aria-invalid": show(k) ? true : undefined,
    "aria-describedby": show(k) ? `err-${k}` : undefined,
  });
  const errorText = (k: keyof typeof errors) => <FieldError id={`err-${k}`}>{show(k)}</FieldError>;

  return (
    <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-12 sm:py-16">
      <div className="mb-6 sm:mb-8 grid gap-4">
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">
          Checkout
        </h1>
        <CheckoutSteps current="details" />
        {/* Phones: what is being bought and the total, before the form
            (the full summary with the coupon follows the form) */}
        <details className="lg:hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)]">
          <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4 text-[15px] font-semibold text-[var(--text-primary)]">
            <span>
              Order summary ({totalCount} {totalCount === 1 ? "item" : "items"})
            </span>
            <span className="tabular-nums">{formatInr(total)}</span>
          </summary>
          <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)] px-4">
            {items.map((item) => {
              const line = bag.lines.find((l) => l.variantId === item.variantId);
              return (
                <li key={item.variantId} className="flex items-baseline justify-between gap-3 py-2.5 text-[15px]">
                  <span className="min-w-0">
                    {item.name}{" "}
                    <span className="text-[var(--text-muted)] tabular-nums">
                      · {item.variantLabel} × {item.qty}
                    </span>
                  </span>
                  <span className="shrink-0 tabular-nums">{line ? formatInr(line.unitPrice * line.qty) : ""}</span>
                </li>
              );
            })}
          </ul>
          <div className="border-t border-[var(--border)] px-3 py-1">
            <ButtonLink href="/cart" variant="quiet">
              Edit bag
            </ButtonLink>
          </div>
        </details>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 rounded-[var(--radius-card)] surface-card p-5 sm:p-8 grid gap-4"
        >
          <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
            Delivery
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className={LABEL}>
              Full name *
              <input
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={touch("name")}
                {...field("name")}
              />
              {errorText("name")}
            </label>
            <label className={LABEL}>
              {abroad
                ? "Mobile with country code (WhatsApp) *"
                : "Mobile (WhatsApp) *"}
              <input
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onBlur={touch("phone")}
                placeholder={abroad ? "+971 50 123 4567" : "98xxxxxxxx"}
                {...field("phone")}
              />
              {errorText("phone")}
            </label>
          </div>

          {internationalEnabled() ? (
            <label className={LABEL}>
              Country *
              <select
                autoComplete="country"
                value={country}
                onChange={(e) => changeCountry(e.target.value)}
                className={INPUT}
              >
                <option value={INDIA}>India</option>
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <label className={LABEL}>
            Email (optional, for the order receipt)
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={touch("email")}
              {...field("email")}
            />
            {errorText("email")}
          </label>

          {abroad ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={`${LABEL} content-start`}>
                  Postcode or ZIP *
                  <input
                    type="text"
                    autoComplete="postal-code"
                    maxLength={10}
                    value={pincode}
                    onChange={(e) => changePincode(e.target.value)}
                    onBlur={touch("pincode")}
                    placeholder="e.g. 00000 or SW1A 1AA"
                    {...field("pincode")}
                  />
                  {errorText("pincode")}
                </label>
                <label className={`${LABEL} content-start`}>
                  City or town *
                  <input
                    type="text"
                    autoComplete="address-level2"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    onBlur={touch("city")}
                    {...field("city")}
                  />
                  {errorText("city")}
                </label>
              </div>
              <label className={LABEL}>
                State, province or emirate (optional)
                <input
                  type="text"
                  autoComplete="address-level1"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className={INPUT}
                />
              </label>
              <p
                className="rounded-[var(--radius-card)] bg-[var(--surface)] px-4 py-3 text-[15px] text-[var(--text-primary)] leading-relaxed"
                data-international-note
              >
                Delivery to {countryName(country)}:{" "}
                {shippingLater
                  ? "the charge depends on the parcel's weight, so our team confirms it with you on WhatsApp before dispatch. It is not in the total below."
                  : `${formatInr(shipping)}, included in the total below.`}{" "}
                Import duties or taxes in {countryName(country)}, if any, are
                paid by the receiver. Prices are in Indian rupees; your bank
                converts them.
              </p>
            </>
          ) : null}

          {!abroad ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={`${LABEL} content-start`}>
                  PIN code *
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => changePincode(e.target.value)}
                    onBlur={touch("pincode")}
                    placeholder="6-digit PIN"
                    {...field("pincode")}
                  />
                  {found?.status === "not-found" ? (
                    <FieldError id="err-pincode">{errors.pincode}</FieldError>
                  ) : (
                    errorText("pincode")
                  )}
                  <span
                    aria-live="polite"
                    className="text-sm font-normal text-[var(--text-muted)]"
                  >
                    {lookup?.pin === pincode && lookup.result === "loading"
                      ? "Finding your area…"
                      : found?.status === "unavailable"
                        ? stateFromPin(pincode)
                          ? "We couldn't reach India Post, so we filled in the state from your PIN. Please check your city."
                          : "We couldn't check this PIN right now. Type your city and choose your state."
                        : ""}
                  </span>
                </label>
                <label className={`${LABEL} content-start`}>
                  City or town *
                  <input
                    type="text"
                    autoComplete="address-level2"
                    list="city-options"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    onBlur={touch("city")}
                    placeholder="Fills in from your PIN"
                    {...field("city")}
                  />
                  <datalist id="city-options">
                    {(pinKnown?.cities ?? []).map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                  {errorText("city")}
                </label>
              </div>

              {!abroad && isPin(pincode) && found?.status !== "not-found" ? (
                <p className="rounded-[var(--radius-card)] bg-[var(--surface)] px-4 py-3 text-[15px] text-[var(--text-primary)] tabular-nums">
                  {shipping === 0
                    ? "Delivery to this PIN code: free."
                    : `Delivery to this PIN code: ${formatInr(shipping)}, free over ${formatInr(freeAt)}.`}
                </p>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={`${LABEL} content-start`}>
                  State *
                  <select
                    autoComplete="address-level1"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    onBlur={touch("region")}
                    {...field("region")}
                  >
                    <option value="">Choose state</option>
                    {stateOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {errorText("region")}
                </label>
                <label className={`${LABEL} content-start`}>
                  Area or locality
                  <input
                    type="text"
                    autoComplete="address-level3"
                    list="area-options"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder={
                      pinKnown?.areas.length
                        ? "Pick from the list or type"
                        : "e.g. SR Nagar"
                    }
                    className={INPUT}
                  />
                  <datalist id="area-options">
                    {(pinKnown?.areas ?? []).map((a) => (
                      <option key={a} value={a} />
                    ))}
                  </datalist>
                </label>
              </div>
            </>
          ) : null}

          {!abroad && pinKnown && pinKnown.areas.length > 1 ? (
            <div
              className="flex flex-wrap gap-2"
              aria-label="Areas for this PIN code"
            >
              {pinKnown.areas.slice(0, 6).map((a) => (
                <Button key={a} variant="chip" aria-pressed={area === a} onClick={() => setArea(a)}>
                  {a}
                </Button>
              ))}
            </div>
          ) : null}

          <label className={LABEL}>
            House or flat number, building, street, landmark *
            <textarea
              rows={2}
              autoComplete="street-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onBlur={touch("address")}
              {...field("address")}
            />
            {errorText("address")}
          </label>

          <label className={LABEL}>
            Gift or packing note (optional)
            <input
              type="text"
              value={giftNote}
              onChange={(e) => setGiftNote(e.target.value)}
              placeholder="Greeting card note or spice preference"
              className={INPUT}
            />
          </label>

          {/* The whole row is the tap target (at least 44px), not just the box */}
          <label className="flex min-h-11 items-center gap-3 text-[15px] text-[var(--text-primary)] cursor-pointer">
            <input
              type="checkbox"
              name="offers"
              checked={offers}
              onChange={(e) => setOffers(e.target.checked)}
              className="h-5 w-5 shrink-0 accent-[var(--ink)]"
            />
            <span>
              Send me offers and new products on WhatsApp or email. You can stop
              any time.
            </span>
          </label>
          <p className="-mt-2 text-sm text-[var(--text-muted)]">
            We use your details to deliver this order and keep in touch about
            it. See our{" "}
            <Link
              href="/privacy"
              className="underline underline-offset-2 hover:text-[var(--accent-text)]"
            >
              privacy policy
            </Link>
            .
          </p>

          <div className="rounded-[var(--radius-card)] bg-[var(--surface)] px-4 py-3 text-[15px] text-[var(--text-primary)]">
            <p className="font-medium">Payment</p>
            <p className="mt-1 text-[var(--text-muted)] leading-relaxed">
              {abroad
                ? online?.enabled
                  ? "Pay on the next step by international card in a secure Razorpay window, in Indian rupees. Nothing is charged until then."
                  : "Nothing is charged now. After you place the order, our team confirms it and the delivery charge on WhatsApp and sends a payment link."
                : online?.enabled
                  ? "Pay on the next step by UPI, card or net banking, in a secure Razorpay window. Nothing is charged until then."
                  : "Nothing is charged now. After you place the order, our team confirms it on WhatsApp or a call and sends a UPI payment link."}
            </p>
          </div>

          {submitError ? (
            <p
              role="alert"
              className="flex items-start gap-2 text-[15px] font-medium text-[var(--semantic-error)] bg-[var(--semantic-error-tint)] rounded-[var(--radius-card)] px-4 py-3"
            >
              <AlertIcon className="mt-0.5 w-5 h-5 shrink-0" />
              <span>{submitError}</span>
            </p>
          ) : null}

          {/* Says what happens and what it costs: "Pay ₹489" when online
              payment is on, "Place order · ₹489" when the team sends a UPI link */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            full
            loading={placing}
            loadingLabel="Placing order…"
          >
            {online?.enabled ? `Pay ${formatInr(total)}` : `Place order · ${formatInr(total)}`}
          </Button>
        </form>

        <aside className="lg:col-span-5 rounded-[var(--radius-card)] surface-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-medium text-[var(--text-primary)] tabular-nums">
              Items ({totalCount})
            </h2>
            <ButtonLink href="/cart" variant="quiet" className="-mr-1">
              Edit bag
            </ButtonLink>
          </div>

          <ul className="divide-y divide-[var(--border)] max-h-80 overflow-y-auto pr-1">
            {items.map((item) => {
              const line = bag.lines.find(
                (l) => l.variantId === item.variantId,
              );
              return (
                <li
                  key={item.variantId}
                  className="py-3 flex gap-3 items-center"
                >
                  <div className="relative w-14 h-14 rounded-[var(--radius-button)] overflow-hidden bg-[var(--surface)] shrink-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-medium text-[var(--text-primary)] truncate">
                      {item.name}
                    </p>
                    <p className="text-sm text-[var(--text-secondary)] tabular-nums">
                      {item.variantLabel} × {item.qty}
                    </p>
                    {line?.problem ? (
                      <p className="text-sm font-medium text-[var(--semantic-error)]">
                        {line.problem}
                      </p>
                    ) : staysInIndia.some(
                        (s) => s.variantId === item.variantId,
                      ) ? (
                      <p className="text-sm font-medium text-[var(--semantic-error)]">
                        Delivered within India only
                      </p>
                    ) : null}
                  </div>
                  <span className="text-sm font-medium text-[var(--text-primary)] tabular-nums">
                    {line ? formatInr(line.unitPrice * line.qty) : ""}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="border-t border-[var(--border)] pt-4">
            <label
              className="text-[15px] font-medium text-[var(--text-primary)]"
              htmlFor="coupon"
            >
              Coupon code
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="coupon"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyCoupon();
                  }
                }}
                placeholder="e.g. WELCOME10"
                className={`${INPUT} flex-1 uppercase`}
              />
              <Button variant="secondary" size="md" onClick={applyCoupon} className="shrink-0">
                Apply
              </Button>
            </div>
            {couponMessage ? (
              <p
                role="status"
                className={`mt-2 text-sm font-medium ${coupon && coupon.ok ? "text-[var(--semantic-positive)]" : "text-[var(--semantic-error)]"}`}
              >
                {coupon && !coupon.ok ? coupon.reason : couponMessage}
              </p>
            ) : null}
          </div>

          <div className="space-y-2 border-t border-[var(--border)] pt-4 text-sm">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Subtotal</span>
              <span className="font-medium text-[var(--text-primary)] tabular-nums">
                {formatInr(bag.subtotal)}
              </span>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Coupon {appliedCoupon}</span>
                <span className="font-medium text-[var(--semantic-positive)] tabular-nums">
                  −{formatInr(discount)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Delivery</span>
              <span className="font-medium text-[var(--text-primary)] tabular-nums">
                {shippingLater
                  ? "Confirmed on WhatsApp"
                  : shipping === 0
                    ? "Free"
                    : formatInr(shipping)}
              </span>
            </div>
            {!abroad && shipping > 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                Add {formatInr(freeAt - (bag.subtotal - discount))} more for
                free delivery.
              </p>
            ) : null}
            <div className="flex justify-between items-baseline pt-2 border-t border-[var(--border)]">
              <span className="font-medium text-[var(--text-primary)]">
                Total
              </span>
              <span className="font-display text-[1.75rem] leading-tight font-semibold text-[var(--text-primary)] tabular-nums">
                <RollingNumber value={formatInr(total)} />{" "}
                <ApproxPrice
                  amount={total}
                  className="font-sans text-sm font-normal text-[var(--text-muted)]"
                />
              </span>
            </div>
            {abroad ? (
              <p className="text-sm text-[var(--text-muted)]">
                No GST: export of goods (zero-rated).
                {shippingLater ? " Delivery charge not included." : ""}
              </p>
            ) : (
              <p className="text-sm text-[var(--text-muted)] tabular-nums">
                Includes GST of {formatInrPaise(gst.total)}
                {region
                  ? gst.kind === "intra"
                    ? " (CGST + SGST)"
                    : " (IGST)"
                  : ""}
                .
              </p>
            )}
            <CurrencyPicker className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-xs text-[var(--text-muted)]" />
          </div>
        </aside>
      </div>
    </div>
  );
}
