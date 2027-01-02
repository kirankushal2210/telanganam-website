"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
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
  keepOrder,
  markPaid,
  prepareOrder,
  priceBag,
} from "@/lib/store/orders";
import { requestReceipt } from "@/lib/receipt";
import { OpeningSoon } from "@/components/shop/OpeningSoon";
import { useShopClosed } from "@/lib/store/hooks";
import { noteClosed, noteShort, refreshStock } from "@/lib/store/stock";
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
import { payOrder, prepareFields, useOnlinePayment, type BankStep } from "@/lib/payments/client";
import { EMPTY_CARD, cardErrors, type CardInput } from "@/lib/payments/card";
import { BankFields, CardFields } from "@/components/shop/PaymentFields";
import { payOptions, type PayMethod } from "@/lib/payments/methods";
import { PaymentTiles, UpiButtons } from "@/components/shop/PaymentChoice";
import type { PriceCheck } from "@/lib/store/types";
import { computeTax } from "@/lib/store/tax";
import { Button, ButtonLink } from "@/components/ui/Button";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { FieldError } from "@/components/ui/FieldError";
import { ErrorSummary, type ErrorSummaryItem } from "@/components/ui/ErrorSummary";
import { LoadingLine, Notice } from "@/components/ui/Notice";
import { BagIcon, ChevronDownIcon } from "@/components/brand/Icons";
import { FloatField } from "@/components/shop/FloatField";

const noop = () => () => {};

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

// The longest text the server keeps (lib/receipt-server.ts): the fields stop
// there, so nothing a customer types is cut off without them seeing it. The
// address is sent as "house and street, area", together within 300.
const MAX = { name: 40, lastName: 39, email: 120, city: 80, address: 220, area: 70, giftNote: 500 };

// The fields that can fail, in form order (CO-23)
const FIELD_ORDER = ["email", "name", "address", "city", "region", "pincode", "phone"] as const;

const needsCard = (m: PayMethod | null) => SITE_CONFIG.cardFieldsOnPage && (m === "debit" || m === "credit");
const needsBank = (m: PayMethod | null) => SITE_CONFIG.cardFieldsOnPage && m === "netbanking";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalCount, clearCart } = useCart();
  const state = useStore();

  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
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
  const [withNote, setWithNote] = useState(false);
  const [giftNote, setGiftNote] = useState("");
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [canSignIn, setCanSignIn] = useState(false);
  // Marketing is opt-in only: unticked until the customer ticks it
  const [offers, setOffers] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  // A server or bag problem after submit (form alert). `kind` adds its way
  // out: "bag" an Edit bag link (CO-16)
  const [submitError, setSubmitErrorState] = useState<{ text: string; kind?: "bag" } | null>(null);
  const setSubmitError = (text: string, kind?: "bag") => setSubmitErrorState(text ? { text, kind } : null);
  const [placing, setPlacing] = useState(false);
  const [picked, setPicked] = useState<PayMethod | null>(null);
  // Kept in memory only, for as long as this page is open
  const [card, setCard] = useState<CardInput>(EMPTY_CARD);
  const [bank, setBank] = useState("");
  const [banks, setBanks] = useState<Record<string, string> | null>(null);
  const [triedPay, setTriedPay] = useState(false);
  const [bankStep, setBankStep] = useState<BankStep>(null);
  const bankOpen = useRef<BankStep>(null);
  const [payNote, setPayNote] = useState<{ title: string; text: string } | null>(null);
  // Leaving the page gives up a payment still waiting for the bank
  useEffect(() => () => bankOpen.current?.cancel(), []);
  const closed = useShopClosed();
  // The error summary shows after a failed Place order and updates as fields
  // are fixed (CO-15, CO-22; audit #3)
  const [triedSubmit, setTriedSubmit] = useState(false);
  const summaryHeadingRef = useRef<HTMLHeadingElement>(null);
  const focusSummary = useRef(false);
  useEffect(() => {
    if (!focusSummary.current) return;
    focusSummary.current = false;
    summaryHeadingRef.current?.focus();
  });
  const online = useOnlinePayment();
  // The bag lives in this browser: until the page runs there, say it is
  // loading instead of flashing the empty state (CO-1)
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);
  // Signed-in customers get their email filled in, so the order shows in
  // their account
  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/me", { signal: ctrl.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((d: { email?: string | null; accounts?: boolean }) => {
        setCanSignIn(Boolean(d?.accounts && !d.email));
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
  // No charge is shown until the PIN code says where the parcel goes
  const zoneKnown = abroad || isPin(pincode);
  const shipping = zoneKnown ? deliveryFee(bag.subtotal - discount, zone) : 0;
  const shippingLater = shippingToBeConfirmed(zone);
  const total = bag.subtotal - discount + shipping;
  // GST already inside the total, split by where it is delivered (none on
  // an export)
  const tax = computeTax(
    bag.lines.map((l) => ({ amount: l.unitPrice * l.qty, gstRate: findVariantRate(l.variantId) })),
    discount,
    shipping,
    abroad ? undefined : region || undefined,
    abroad,
  ).order;
  const gst = { total: Math.round((tax.cgst + tax.sgst + tax.igst) * 100) / 100, kind: tax.kind };
  const options = online ? payOptions({ online: online.enabled, abroad, total }) : null;
  // The first way to pay is picked until the customer picks another
  const method = options?.find((o) => o.id === picked)?.id ?? options?.[0]?.id ?? null;
  const asksCard = needsCard(method);
  const asksBank = needsBank(method);
  const payKey = asksCard || asksBank ? online?.keyId : undefined;
  useEffect(() => {
    if (!payKey) return;
    let live = true;
    void prepareFields(payKey).then((b) => {
      if (live && b) setBanks(b);
    });
    return () => {
      live = false;
    };
  }, [payKey]);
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
    email: email.trim() && !isEmail(email) ? "Enter an email like name@example.com, or leave it empty." : "",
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
          ? "We couldn't find this PIN code. Check the 6 digits."
          : "",
  };
  const show = (k: keyof typeof errors) => (touched[k] ? errors[k] : "");
  const touch = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }));

  const applyCoupon = () => {
    const code = couponInput.trim();
    if (!code) {
      setAppliedCoupon("");
      setCouponMessage("Enter a coupon code first.");
      return;
    }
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
  const couponError = coupon ? (coupon.ok ? "" : coupon.reason) : couponMessage;

  // A second tap while the first is still being checked is ignored
  const submitting = useRef(false);
  // The last try the server didn't confirm. The same details sent again keep
  // its number, so a try that did get through is not recorded twice.
  const unsent = useRef<{ details: string; number: string } | null>(null);

  const submit = (method: PayMethod) => {
    if (submitting.current) return;
    setSubmitError("");
    setTriedSubmit(true);
    setTouched({
      name: true,
      phone: true,
      email: true,
      address: true,
      city: true,
      region: true,
      pincode: true,
    });
    setPayNote(null);
    if (Object.values(errors).some(Boolean)) {
      // What the way to pay still needs shows too
      setTriedPay(true);
      // Focus the summary's heading once it renders, so it is read once
      focusSummary.current = true;
      return;
    }
    if (bag.hasProblems) {
      setSubmitError(
        "Some items in your bag have changed. Check the notes beside them, or edit your bag.",
        "bag",
      );
      return;
    }
    if (staysInIndia.length > 0) {
      setSubmitError(
        `${staysInIndia.map((i) => i.name).join(", ")} can't be sent to ${countryName(country)}: fresh sweets are delivered within India only. Please remove ${staysInIndia.length === 1 ? "it" : "them"} from your bag or choose India.`,
      );
      return;
    }
    void finish(method);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (method) submit(method);
  };

  // The UPI buttons at the top: straight to paying once the details are in,
  // else to the first one that is missing
  const payWithUpi = () => {
    setPicked("upi");
    setTriedPay(false);
    const missing = FIELD_ORDER.find((k) => errors[k]);
    if (missing) document.getElementById(`f-${missing}`)?.focus();
    else submit("upi");
  };

  // Pays, or confirms cash on delivery; only then is the order placed
  const finish = async (method: PayMethod) => {
    if (submitting.current) return;
    const asksCard = needsCard(method);
    const asksBank = needsBank(method);
    const wrong = asksCard ? Object.keys(cardErrors(card)) : [];
    if (wrong.length || (asksBank && !bank)) {
      setTriedPay(true);
      // Top to bottom, as they are on the page
      const first = ["number", "expiry", "cvv", "name"].find((k) => wrong.includes(k));
      const el = document.querySelector<HTMLElement>(first ? `#card-${first}` : 'input[name="pay-bank"]');
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "center" });
      return;
    }
    setTriedPay(false);
    setPlacing(true);
    submitting.current = true;
    const lines = items.map((i) => ({ variantId: i.variantId, qty: i.qty }));
    const usedCoupon = coupon && coupon.ok ? appliedCoupon : "";

    // Server price check: the server re-prices the bag from the catalogue and
    // staff's price changes. Coupons made in Admin exist only in the staff
    // member's own browser, so a bag using one is recorded as "staff prices"
    // rather than refused.
    const usesStaffPrices = usedCoupon !== "" && !isServerCoupon(usedCoupon);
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
      // This page's prices were old: the bag shows today's straight away
      void refreshStock(true);
      setPlacing(false);
      submitting.current = false;
      setSubmitError(
        server.ok
          ? `Prices have changed since this page opened: the total is now ${formatInr(server.total)}. Check your bag, then try again.`
          : server.error,
        "bag",
      );
      return;
    } else {
      priceCheck = { status: "verified", serverTotal: server.total };
    }

    const details = {
      lines,
      customer: {
        name: [name.trim(), lastName.trim()].filter(Boolean).join(" "),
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
      giftNote: withNote ? giftNote : "",
      couponCode: usedCoupon,
    };
    const sameAsUnsent = unsent.current?.details === JSON.stringify(details);
    const result = prepareOrder({
      ...details,
      checkoutKey: checkoutKey(),
      priceCheck,
      payBy: method === "cod" ? "cod" : "online",
      number: sameAsUnsent ? unsent.current?.number : undefined,
    });
    if (!result.ok) {
      setPlacing(false);
      submitting.current = false;
      setSubmitError(result.error);
      return;
    }
    // The server records the order and seals it into a tracking link that
    // opens on any device. Without its answer the shop has no order, so the
    // customer is told and keeps the bag. One to be paid online is only held
    // there until the money arrives.
    let order = result.order;
    if (!order.receipt) {
      unsent.current = { details: JSON.stringify(details), number: order.number };
      const sent = await requestReceipt(order);
      if (!sent.ok) {
        setPlacing(false);
        submitting.current = false;
        if (sent.closed) noteClosed();
        if (sent.short) noteShort(sent.short);
        setSubmitError(sent.error, sent.short ? "bag" : undefined);
        return;
      }
      order = { ...order, receipt: sent.token };
      let paidWith = "";
      if (method !== "cod" && !sent.paid) {
        const paid = await payOrder(order, method, { ...(asksCard ? { card } : {}), ...(asksBank ? { bank } : {}) }, (s) => {
          bankOpen.current = s;
          setBankStep(s);
        });
        if (paid.status === "paid") paidWith = `Razorpay ${paid.paymentId}`;
        else if (paid.status !== "unconfirmed") {
          setPlacing(false);
          submitting.current = false;
          setPayNote(
            paid.status === "dismissed"
              ? { title: "Payment not completed.", text: "Your order isn't placed and your bag is safe. Try again or choose another way to pay." }
              : paid.status === "failed"
                ? { title: "Your payment didn't go through.", text: `${paid.reason} Your order isn't placed and your bag is safe. Try again or choose another way to pay.` }
                : { title: "Online payment couldn't be opened.", text: `${paid.reason} Your order isn't placed and your bag is safe.` },
          );
          return;
        }
      }
      keepOrder(order);
      if (paidWith) markPaid(order.number, paidWith);
      void refreshStock();
    }
    try {
      window.sessionStorage.removeItem(CHECKOUT_KEY);
    } catch {}
    clearCart();
    router.push(`/order?no=${encodeURIComponent(order.number)}&new=1`);
  };

  if (!inBrowser) {
    return (
      <Plain>
        <h1 className="sr-only">Checkout</h1>
        <LoadingLine>Loading your bag…</LoadingLine>
      </Plain>
    );
  }

  if (closed && !placing) {
    return (
      <Plain>
        <h1 className="type-commerce-h1 text-[var(--text-primary)]">Checkout</h1>
        <div className="mt-8 grid justify-items-start gap-4">
          <OpeningSoon />
          <ButtonLink href="/food" variant="primary" size="md">
            See Telangaanam Kitchen
          </ButtonLink>
        </div>
      </Plain>
    );
  }

  if (items.length === 0 && !placing) {
    return (
      <Plain>
        <div className="empty-panel">
          <h1 className="type-panel text-[var(--text-primary)] mb-2">Nothing to check out yet</h1>
          <p className="text-base text-[var(--text-muted)] mb-6">
            Add something to your bag first: masalas, pindi vantalu, sarees or gift boxes.
          </p>
          <ButtonLink href="/food" variant="primary" size="md">
            Shop Telangaanam Kitchen
          </ButtonLink>
        </div>
      </Plain>
    );
  }

  // Props for a field: the class, aria-invalid and a link to its message
  const field = (k: keyof typeof errors) => ({
    id: `f-${k}`,
    className: INPUT,
    // Blank, so the label inside the field knows when it is empty
    placeholder: " ",
    "aria-invalid": show(k) ? true : undefined,
    "aria-describedby": show(k) ? `err-${k}` : undefined,
  });
  const errorText = (k: keyof typeof errors) => <FieldError id={`err-${k}`}>{show(k)}</FieldError>;

  // Error summary links: "{label}: {the field's own error}" (CO-22, CO-23)
  const SUMMARY_LABEL: Record<keyof typeof errors, string> = {
    name: "First name",
    phone: abroad ? "Phone with country code" : "Phone",
    email: "Email",
    pincode: abroad ? "Postcode or ZIP" : "PIN code",
    city: "City",
    region: "State",
    address: "House or flat and street",
  };
  const summaryItems: ErrorSummaryItem[] = triedSubmit
    ? FIELD_ORDER.filter((k) => show(k)).map((k) => ({ fieldId: `f-${k}`, label: SUMMARY_LABEL[k], message: show(k) }))
    : [];
  const summaryHeading =
    summaryItems.length === 1
      ? "1 thing to fix before you pay."
      : `${summaryItems.length} things to fix before you pay.`;

  const errorNotice = submitError ? (
    <Notice
      tone="error"
      action={
        submitError.kind === "bag" ? (
          <ButtonLink href="/cart" variant="quiet">
            Edit bag
          </ButtonLink>
        ) : undefined
      }
    >
      {submitError.text}
    </Notice>
  ) : null;

  // PIN lookup status, read out in the field's live region (CO-11, CO-12, CO-24)
  const pinStatus =
    lookup?.pin === pincode && lookup.result === "loading"
      ? "Finding your area…"
      : found?.status === "unavailable"
        ? stateFromPin(pincode)
          ? "India Post isn't answering, so we filled in the state from your PIN. Check your city."
          : "We couldn't check this PIN right now. Type your city and choose your state."
        : pinKnown
          ? `Found ${pinKnown.city}, ${pinKnown.state}. ${pinKnown.areas.length > 1 ? "Check the city and pick your area." : "Check the city."}`
          : "";

  const offersBox = (
    <label className="check-row text-[var(--text-primary)]">
      <input type="checkbox" name="offers" checked={offers} onChange={(e) => setOffers(e.target.checked)} />
      <span>Send me offers and news by email or WhatsApp</span>
    </label>
  );
  const H2 = "font-display text-[1.625rem] leading-tight text-[var(--text-primary)]";
  const itemCount = `${totalCount} ${totalCount === 1 ? "item" : "items"}`;
  const needsLook = bag.hasProblems || staysInIndia.length > 0;
  const showItems = summaryOpen || needsLook;

  return (
    // The form on the left, the order on the right, as on the owner's
    // reference (Flamingo Estate's checkout)
    <div className="checkout-page lg:grid lg:min-h-dvh lg:grid-cols-[52.5fr_47.5fr]">
      <h1 className="sr-only">Checkout</h1>

      <aside aria-labelledby="checkout-summary-heading" className="checkout-side lg:order-2">
        <div className="px-4 py-4 sm:px-8 lg:sticky lg:top-0 lg:max-h-dvh lg:max-w-[35.5rem] lg:overflow-y-auto lg:px-[3.25rem] lg:py-10">
          <CheckoutLogo count={totalCount} />
          <h2 id="checkout-summary-heading" className="sr-only">
            Your order ({itemCount})
          </h2>
          {/* Phones: closed until asked for, so the form comes first */}
          <button
            type="button"
            aria-expanded={showItems}
            aria-controls="checkout-items"
            onClick={() => setSummaryOpen((o) => !o)}
            className="mt-3 flex min-h-12 w-full cursor-pointer items-center gap-1.5 border-t border-[var(--border)] pt-3 text-[15px] lg:hidden"
          >
            Order summary and coupon
            <ChevronDownIcon className={`h-5 w-5 shrink-0 transition-transform ${showItems ? "rotate-180" : ""}`} />
            <span className="ml-auto text-lg font-medium tabular-nums">{formatInr(total)}</span>
          </button>

          <div id="checkout-items" className={`${showItems ? "grid" : "hidden"} gap-6 pb-4 pt-4 lg:grid lg:pb-0 lg:pt-8`}>
            <ul className="grid gap-5">
              {items.map((item) => {
                const line = bag.lines.find((l) => l.variantId === item.variantId);
                const problem = line?.problem ?? (staysInIndia.some((s) => s.variantId === item.variantId) ? "Delivered within India only" : "");
                return (
                  <li key={item.variantId} className="flex items-center gap-4">
                    <div className="relative shrink-0">
                      <div className="relative h-[72px] w-[72px] overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--surface-subtle)]">
                        <Image src={item.image} alt="" fill sizes="72px" className="object-cover" />
                      </div>
                      <span className="absolute -right-2 -top-2 grid h-6 min-w-6 place-items-center rounded-[8px] bg-[var(--ink)] px-1.5 text-[13px] font-medium tabular-nums text-[var(--on-ink)]">
                        <span className="sr-only">Quantity </span>
                        {item.qty}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-base text-[var(--text-primary)]">{item.name}</p>
                      <p className="text-sm text-[var(--text-muted)]">{item.variantLabel}</p>
                      {problem ? <p className="text-sm font-medium text-[var(--semantic-error)]">{problem}</p> : null}
                    </div>
                    <span className="text-base tabular-nums text-[var(--text-primary)]">{line ? formatInr(line.unitPrice * line.qty) : ""}</span>
                  </li>
                );
              })}
            </ul>

            <div>
              <FloatField id="coupon" label="Discount code">
                <input
                  id="coupon"
                  type="text"
                  autoComplete="off"
                  disabled={placing}
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value.toUpperCase());
                    // A message about the last try goes once a new code is typed
                    if (!appliedCoupon) setCouponMessage("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      applyCoupon();
                    }
                  }}
                  placeholder=" "
                  className="ui-field !pr-24 uppercase"
                  aria-invalid={couponError ? true : undefined}
                  aria-describedby={couponMessage ? "coupon-message" : undefined}
                />
                <button
                  type="button"
                  disabled={placing}
                  onClick={applyCoupon}
                  className="absolute inset-y-2 right-2 min-w-[4.75rem] cursor-pointer rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-[15px] uppercase tracking-[0.02em] hover:border-[var(--ink)]"
                >
                  Apply
                </button>
              </FloatField>
              <div role="status" id="coupon-message" className="mt-2 empty:mt-0">
                {couponMessage ? (
                  couponError ? (
                    <FieldError>{couponError}</FieldError>
                  ) : (
                    <p className="text-sm font-medium text-[var(--text-primary)]">{couponMessage}</p>
                  )
                ) : null}
              </div>
            </div>

            <dl className="grid gap-2 text-base text-[var(--text-primary)]">
              <div className="flex justify-between gap-4">
                <dt>Subtotal · {itemCount}</dt>
                <dd className="tabular-nums">{formatInr(bag.subtotal)}</dd>
              </div>
              {discount > 0 ? (
                <div className="flex justify-between gap-4">
                  <dt>Discount {appliedCoupon}</dt>
                  <dd className="tabular-nums text-[var(--semantic-positive)]">−{formatInr(discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4">
                <dt>Shipping</dt>
                <dd className={zoneKnown && !shippingLater ? "tabular-nums" : "text-[var(--text-muted)]"}>
                  {shippingLater ? "Confirmed on WhatsApp" : !zoneKnown ? "Enter your PIN code" : shipping === 0 ? "Free" : formatInr(shipping)}
                </dd>
              </div>
              {!abroad && zoneKnown && shipping > 0 ? (
                <p className="text-sm text-[var(--text-muted)]">Add {formatInr(freeAt - (bag.subtotal - discount))} more for free delivery.</p>
              ) : null}
              <div className="mt-3 flex items-baseline justify-between gap-4">
                <dt className="text-xl">Total</dt>
                <dd className="text-right">
                  <span className="mr-2 text-sm text-[var(--text-muted)]">INR</span>
                  <span className="text-[1.375rem] font-medium tabular-nums">
                    <RollingNumber value={formatInr(total)} />
                  </span>{" "}
                  <ApproxPrice amount={total} className="block text-sm text-[var(--text-muted)]" />
                </dd>
              </div>
              <p className="text-sm tabular-nums text-[var(--text-muted)]">
                {abroad
                  ? `No GST: export of goods (zero-rated).${shippingLater ? " Delivery charge not included." : ""}`
                  : `Includes GST of ${formatInrPaise(gst.total)}${region ? (gst.kind === "intra" ? " (CGST + SGST)" : " (IGST)") : ""}.`}
              </p>
              <CurrencyPicker className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]" />
            </dl>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col lg:order-1">
        <form
          onSubmit={handleSubmit}
          noValidate
          aria-label="Checkout"
          className="mx-auto grid w-full min-w-0 max-w-[43rem] gap-9 px-4 pb-14 pt-8 sm:px-6 lg:mr-0 lg:px-[3.25rem] lg:pt-16"
        >
          {online?.enabled && !abroad ? <UpiButtons onPick={payWithUpi} disabled={placing} /> : null}

          <fieldset disabled={placing} className="grid min-w-0 gap-9">
            <section aria-labelledby="contact-heading" className="grid gap-3">
              <div className="flex items-baseline justify-between">
                <h2 id="contact-heading" className={H2}>
                  Contact
                </h2>
                {canSignIn ? (
                  <Link href="/account/login" className="inline-flex min-h-11 items-center text-[15px] underline-offset-4 hover:underline">
                    Sign in
                  </Link>
                ) : null}
              </div>
              <FloatField id="f-email" label="Email (optional)" help="For your order confirmation and bill." error={errorText("email")}>
                <input type="email" autoComplete="email" maxLength={MAX.email} value={email} onChange={(e) => setEmail(e.target.value)} onBlur={touch("email")} {...field("email")} />
              </FloatField>
              {offersBox}
            </section>

            <section aria-labelledby="gift-heading" className="grid gap-2">
              <h2 id="gift-heading" className={H2}>
                Add a gift note
              </h2>
              <label className="check-row text-[var(--text-primary)]">
                <input type="checkbox" checked={withNote} onChange={(e) => setWithNote(e.target.checked)} />
                <span>Include message</span>
              </label>
              {withNote ? (
                <FloatField id="f-gift" label="Your message" help="It goes in with the parcel. For a gift, enter the receiver's name and address below.">
                  <input id="f-gift" type="text" maxLength={MAX.giftNote} value={giftNote} onChange={(e) => setGiftNote(e.target.value)} placeholder=" " className={INPUT} />
                </FloatField>
              ) : null}
            </section>

            <section aria-labelledby="delivery-heading" className="grid gap-3">
              <h2 id="delivery-heading" className={`${H2} mb-1`}>
                Delivery
              </h2>
              {internationalEnabled() ? (
                <FloatField id="f-country" label="Country/Region (required)">
                  <select id="f-country" autoComplete="country" value={country} onChange={(e) => changeCountry(e.target.value)} className={INPUT}>
                    <option value={INDIA}>India</option>
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </FloatField>
              ) : null}
              <div className="grid grid-cols-2 gap-3">
                <FloatField id="f-name" label="First name (required)" error={errorText("name")}>
                  <input type="text" autoComplete="given-name" maxLength={MAX.name} value={name} onChange={(e) => setName(e.target.value)} onBlur={touch("name")} {...field("name")} />
                </FloatField>
                <FloatField id="f-last" label="Last name">
                  <input id="f-last" type="text" autoComplete="family-name" maxLength={MAX.lastName} value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder=" " className={INPUT} />
                </FloatField>
              </div>
              <FloatField id="f-address" label="House or flat, and street (required)" error={errorText("address")}>
                <input type="text" autoComplete="address-line1" maxLength={MAX.address} value={address} onChange={(e) => setAddress(e.target.value)} onBlur={touch("address")} {...field("address")} />
              </FloatField>
              <FloatField id="f-area" label="Area or landmark (optional)">
                <input id="f-area" type="text" autoComplete="address-line2" list="area-options" maxLength={MAX.area} value={area} onChange={(e) => setArea(e.target.value)} placeholder=" " className={INPUT} />
                <datalist id="area-options">
                  {(pinKnown?.areas ?? []).map((a) => (
                    <option key={a} value={a} />
                  ))}
                </datalist>
              </FloatField>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <FloatField id="f-city" label="City (required)" error={errorText("city")} className="col-span-2 sm:col-span-1">
                  <input type="text" autoComplete="address-level2" list="city-options" maxLength={MAX.city} value={city} onChange={(e) => setCity(e.target.value)} onBlur={touch("city")} {...field("city")} />
                  <datalist id="city-options">
                    {(pinKnown?.cities ?? []).map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </FloatField>
                {abroad ? (
                  <FloatField id="f-region" label="State (optional)">
                    <input id="f-region" type="text" autoComplete="address-level1" maxLength={MAX.city} value={region} onChange={(e) => setRegion(e.target.value)} placeholder=" " className={INPUT} />
                  </FloatField>
                ) : (
                  <FloatField id="f-region" label="State (required)" error={errorText("region")}>
                    <select autoComplete="address-level1" value={region} onChange={(e) => setRegion(e.target.value)} onBlur={touch("region")} {...field("region")}>
                      <option value="">Choose state</option>
                      {stateOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </FloatField>
                )}
                <FloatField
                  id="f-pincode"
                  label={abroad ? "Postcode or ZIP" : "PIN code"}
                  error={found?.status === "not-found" ? <FieldError id="err-pincode">{errors.pincode}</FieldError> : errorText("pincode")}
                >
                  <input
                    type="text"
                    inputMode={abroad ? "text" : "numeric"}
                    autoComplete="postal-code"
                    maxLength={abroad ? 10 : 6}
                    value={pincode}
                    onChange={(e) => changePincode(e.target.value)}
                    onBlur={touch("pincode")}
                    {...field("pincode")}
                  />
                </FloatField>
              </div>
              <p aria-live="polite" className="text-sm text-[var(--text-muted)] empty:hidden">
                {abroad ? "" : pinStatus}
              </p>
              {!abroad && pinKnown && pinKnown.areas.length > 1 ? (
                <div role="group" className="flex flex-wrap gap-2" aria-label="Areas for this PIN code">
                  {pinKnown.areas.slice(0, 6).map((a) => (
                    <Button key={a} variant="chip" aria-pressed={area === a} onClick={() => setArea(a)}>
                      {a}
                    </Button>
                  ))}
                </div>
              ) : null}

              <FloatField
                id="f-phone"
                label={abroad ? "Phone with country code (required)" : "Phone (required)"}
                help={`We send order updates here on WhatsApp, and the courier may call it.${abroad ? " Start with the country code, such as +971." : ""}`}
                error={errorText("phone")}
              >
                <input type="tel" autoComplete="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} onBlur={touch("phone")} {...field("phone")} />
              </FloatField>
            </section>

            <section aria-labelledby="shipping-heading" className="grid gap-3" aria-live="polite">
              <h2 id="shipping-heading" className={H2}>
                Shipping method
              </h2>
              {abroad ? (
                <div data-international-note>
                  <Notice tone="info">
                    Delivery to {countryName(country)}:{" "}
                    {shippingLater
                      ? "the charge depends on the parcel's weight, so our team confirms it with you on WhatsApp before dispatch. It is not in the total."
                      : `${formatInr(shipping)}, included in the total.`}{" "}
                    Import duties or taxes in {countryName(country)}, if any, are paid by the receiver. Prices are in Indian rupees; your bank converts them.
                  </Notice>
                </div>
              ) : zoneKnown && found?.status !== "not-found" ? (
                <p className="flex min-h-[60px] items-center rounded-[6px] border border-[var(--ink)] px-4 py-3 text-base tabular-nums text-[var(--text-primary)]">
                  {shipping === 0 ? "Delivery to this PIN code: free" : `Delivery to this PIN code: ${formatInr(shipping)}, free over ${formatInr(freeAt)}`}
                </p>
              ) : (
                <p className="grid min-h-[64px] place-items-center rounded-[6px] bg-[#f5f5f5] px-4 py-3 text-center text-base text-[var(--text-muted)]">
                  Enter your PIN code to see the delivery charge.
                </p>
              )}
            </section>

            <section aria-labelledby="payment-heading" className="grid gap-4">
              <div>
                <h2 id="payment-heading" className={H2}>
                  Payment
                </h2>
                <p className="mt-1 text-[15px] text-[var(--text-muted)]">All transactions are secure and encrypted.</p>
              </div>
              {options === null ? (
                <p role="status" className="min-h-24 text-[15px] text-[var(--text-muted)]">
                  Loading ways to pay…
                </p>
              ) : options.length === 0 ? (
                <Notice tone="info">
                  <p className="font-medium">Online payment isn&apos;t open yet.</p>
                  <p className="mt-1">
                    {abroad
                      ? "Orders from outside India are paid by card, so we can't take yours on the website just now. Your bag is safe."
                      : "We can't take your order on the website just now. Your bag is safe."}{" "}
                    <Link href="/contact" className="text-link">
                      Contact us
                    </Link>
                  </p>
                </Notice>
              ) : (
                <PaymentTiles
                  options={options}
                  method={method}
                  onMethod={(m) => {
                    setPicked(m);
                    setTriedPay(false);
                    setPayNote(null);
                  }}
                />
              )}
              {asksCard ? (
                <CardFields card={card} onCard={setCard} tried={triedPay} abroad={abroad} />
              ) : asksBank ? (
                <BankFields bank={bank} onBank={setBank} banks={banks} tried={triedPay} />
              ) : null}
              {method ? (
                <p className="text-sm text-[var(--text-muted)]">
                  {method === "cod"
                    ? "Pay in cash when your parcel arrives."
                    : asksCard
                      ? "Your card details go straight to Razorpay, our payment partner. We don't store them."
                      : asksBank
                        ? "Your bank's own page opens for you to sign in and approve."
                        : method === "upi"
                          ? "On your phone, your UPI app opens. On a computer, you scan a QR code with your phone."
                          : "A secure Razorpay window opens."}
                </p>
              ) : null}
            </section>
          </fieldset>

          <div className="grid gap-4">
            {/* Directly above the button: focus moves to its heading on a
                failed submit; no role="alert" so it is read once (audit #3) */}
            <ErrorSummary heading={summaryHeading} items={summaryItems} headingRef={summaryHeadingRef} />
            {payNote ? (
              <Notice tone="error">
                <p className="font-medium">{payNote.title}</p>
                <p className="mt-0.5">{payNote.text}</p>
              </Notice>
            ) : null}
            {errorNotice}
            {method ? (
              <>
                <p className="flex items-baseline justify-between text-lg lg:hidden">
                  Total <span className="font-medium tabular-nums">{formatInr(total)}</span>
                </p>
                {bankStep?.needs === "tap" ? (
                  <Button variant="primary" size="lg" full onClick={bankStep.go}>
                    Continue to your bank
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    full
                    loading={placing}
                    loadingLabel={method === "cod" ? "Placing order…" : bankStep ? "Waiting for your bank…" : "Opening secure payment…"}
                  >
                    {method === "cod" ? "Place order" : "Pay now"}
                  </Button>
                )}
                {bankStep ? (
                  <p role="status" className="text-[15px]">
                    {bankStep.needs === "tap" ? "Your bank will ask you to approve the payment." : "Finish the payment on your bank's page, which opened in a new window."}{" "}
                    <button type="button" onClick={bankStep.cancel} className="text-link min-h-11 cursor-pointer">
                      Cancel payment
                    </button>
                  </p>
                ) : null}
              </>
            ) : null}
          </div>
        </form>

        <footer className="mt-auto border-t border-[var(--border)]">
          <nav aria-label="Terms and policies" className="mx-auto flex max-w-[43rem] flex-wrap gap-x-5 px-4 py-4 text-[15px] sm:px-6 lg:mr-0 lg:px-[3.25rem]">
            {[
              ["/terms", "Terms"],
              ["/privacy", "Privacy policy"],
              ["/refund-policy", "Refunds"],
              ["/shipping-policy", "Shipping"],
              ["/contact", "Contact"],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                {label}
              </Link>
            ))}
          </nav>
        </footer>
      </div>
    </div>
  );
}

// The shop's own logo, and the way back to the bag
function CheckoutLogo({ count }: { count: number }) {
  return (
    <div className="flex items-center justify-between">
      <Link href="/" className="flex min-h-11 items-center" aria-label={`${SITE_CONFIG.brandName} home`}>
        <span aria-hidden="true" className="logo-mark h-11 lg:h-[3.75rem]" />
      </Link>
      <Link href="/cart" aria-label={`Back to your bag, ${count} ${count === 1 ? "item" : "items"}`} className="-mr-2 grid h-11 w-11 place-items-center">
        <BagIcon className="h-[26px] w-[26px]" />
      </Link>
    </div>
  );
}

// Loading, closed or an empty bag: the logo and one message
function Plain({ children }: { children: React.ReactNode }) {
  const { totalCount } = useCart();
  return (
    <div className="checkout-page min-h-dvh">
      <div className="mx-auto max-w-[47rem] px-4 py-4 sm:px-8 lg:py-10">
        <CheckoutLogo count={totalCount} />
        <div className="pt-10 sm:pt-14">{children}</div>
      </div>
    </div>
  );
}
