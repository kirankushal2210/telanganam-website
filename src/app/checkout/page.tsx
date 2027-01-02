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
import { BankFields, CardFields, UpiNote } from "@/components/shop/PaymentFields";
import { payOptions, type PayMethod } from "@/lib/payments/methods";
import { PaymentChoice } from "@/components/shop/PaymentChoice";
import type { PriceCheck } from "@/lib/store/types";
import { computeTax } from "@/lib/store/tax";
import { Button, ButtonLink } from "@/components/ui/Button";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { FieldError } from "@/components/ui/FieldError";
import { ErrorSummary, type ErrorSummaryItem } from "@/components/ui/ErrorSummary";
import { LoadingLine, Notice } from "@/components/ui/Notice";
import { ChevronDownIcon } from "@/components/brand/Icons";
import { CheckoutSteps } from "@/components/shop/CheckoutSteps";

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
// Every label is a grid item: min-w-0 lets it (and its select) shrink to the
// column instead of pushing the page sideways on phones
const LABEL = "grid min-w-0 content-start gap-2 text-[15px] font-medium text-[var(--text-primary)]";
// The hint under a field (CO-7)
const HINT = "text-sm font-normal text-[var(--text-muted)]";

// The longest text the server keeps (lib/receipt-server.ts): the fields stop
// there, so nothing a customer types is cut off without them seeing it. The
// address is sent as "house and street, area", together within 300.
const MAX = { name: 80, email: 120, city: 80, address: 220, area: 70, giftNote: 500 };

// The fields that can fail, in form order (CO-23)
const FIELD_ORDER = ["name", "phone", "email", "pincode", "city", "region", "address"] as const;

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
  // A server or bag problem after submit (form alert). `kind` adds its way
  // out: "bag" an Edit bag link (CO-16)
  const [submitError, setSubmitErrorState] = useState<{ text: string; kind?: "bag" } | null>(null);
  const setSubmitError = (text: string, kind?: "bag") => setSubmitErrorState(text ? { text, kind } : null);
  const [placing, setPlacing] = useState(false);
  // Delivery details, then the payment page. The browser's Back button goes
  // from the payment page to the details, which are all still there.
  const [step, setStep] = useState<"details" | "payment">("details");
  const [picked, setPicked] = useState<PayMethod | null>(null);
  // Kept in memory only, for as long as this page is open
  const [card, setCard] = useState<CardInput>(EMPTY_CARD);
  const [bank, setBank] = useState("");
  const [banks, setBanks] = useState<Record<string, string> | null>(null);
  const [triedPay, setTriedPay] = useState(false);
  const [bankStep, setBankStep] = useState<BankStep>(null);
  const bankOpen = useRef<BankStep>(null);
  const [payNote, setPayNote] = useState<{ title: string; text: string } | null>(null);
  useEffect(() => {
    const back = () => {
      bankOpen.current?.cancel();
      setStep("details");
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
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
  const options = online ? payOptions({ online: online.enabled, abroad, total }) : null;
  // The first way to pay is picked until the customer picks another
  const method = options?.find((o) => o.id === picked)?.id ?? options?.[0]?.id ?? null;
  const asksCard = SITE_CONFIG.cardFieldsOnPage && (method === "debit" || method === "credit");
  const asksBank = SITE_CONFIG.cardFieldsOnPage && method === "netbanking";
  const payKey = step === "payment" && (asksCard || asksBank) ? online?.keyId : undefined;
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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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
    if (Object.values(errors).some(Boolean)) {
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
    setPayNote(null);
    window.history.pushState(null, "", "/checkout#payment");
    setStep("payment");
  };

  // Pays, or confirms cash on delivery; only then is the order placed
  const finish = async () => {
    if (submitting.current || !method) return;
    if (bag.hasProblems) {
      setSubmitError("Some items in your bag have changed. Check the notes beside them, or edit your bag.", "bag");
      return;
    }
    setSubmitError("");
    setPayNote(null);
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
      <div className="container-page py-12 sm:py-16">
        <h1 className="type-commerce-h1 text-[var(--text-primary)]">Checkout</h1>
        <div className="mt-8 min-h-[70vh]">
          <LoadingLine>Loading your bag…</LoadingLine>
        </div>
      </div>
    );
  }

  if (closed && !placing) {
    return (
      <div className="container-page min-h-[calc(70vh+11rem)] py-12 sm:py-16">
        <h1 className="type-commerce-h1 text-[var(--text-primary)]">Checkout</h1>
        <div className="mt-8 grid max-w-[720px] justify-items-start gap-4">
          <OpeningSoon />
          <ButtonLink href="/food" variant="primary" size="md">
            See Telangaanam Kitchen
          </ButtonLink>
        </div>
      </div>
    );
  }

  if (items.length === 0 && !placing) {
    return (
      // As tall as the loading state before it, so the footer does not jump up
      <div className="container-page min-h-[calc(70vh+11rem)] py-12 sm:py-16">
        <div className="empty-panel mx-auto max-w-[720px]">
          <h1 className="type-panel text-[var(--text-primary)] mb-2">Nothing to check out yet</h1>
          <p className="text-base text-[var(--text-muted)] mb-6">
            Add something to your bag first: masalas, pindi vantalu, sarees or gift boxes.
          </p>
          <ButtonLink href="/food" variant="primary" size="md">
            Shop Telangaanam Kitchen
          </ButtonLink>
        </div>
      </div>
    );
  }

  // Props for a field: the class, aria-invalid and a link to its message
  const field = (k: keyof typeof errors) => ({
    id: `f-${k}`,
    className: INPUT,
    "aria-invalid": show(k) ? true : undefined,
    "aria-describedby": show(k) ? `err-${k}` : undefined,
  });
  const errorText = (k: keyof typeof errors) => <FieldError id={`err-${k}`}>{show(k)}</FieldError>;

  // Error summary links: "{label}: {the field's own error}" (CO-22, CO-23)
  const SUMMARY_LABEL: Record<keyof typeof errors, string> = {
    name: "Full name",
    phone: abroad ? "Mobile with country code" : "Mobile number",
    email: "Email",
    pincode: abroad ? "Postcode or ZIP" : "PIN code",
    city: "City or town",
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

  return (
    // One centred column with lines instead of boxes (.checkout-plain), as on the
    // owner's reference, Flamingo Estate's sign-in page
    <div className="checkout-plain pb-16 sm:pb-24">
      <div className="border-y border-[var(--border-strong)] px-4 py-4">
        <CheckoutSteps current={step} />
      </div>
      <div className="mx-auto w-full max-w-[36rem] px-4 pt-10 sm:pt-16">
      <div className="mb-10 grid gap-8">
        <h1 className="type-commerce-h1 text-center text-[var(--text-primary)]">
          Checkout
        </h1>
        {/* What is being bought and the total, before the form (the full
            summary with the coupon follows it) */}
        <details className="ui-details">
          <summary>
            <span>
              Order summary ({totalCount} {totalCount === 1 ? "item" : "items"})
            </span>
            <span className="ml-auto tabular-nums">{formatInr(total)}</span>
            <ChevronDownIcon className="ui-disclosure-chevron w-5 h-5 shrink-0" />
          </summary>
          <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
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
          <div className="border-t border-[var(--border)] pt-1 pb-0">
            <ButtonLink href="/cart" variant="quiet">
              Edit bag
            </ButtonLink>
          </div>
        </details>
      </div>

      <div className="grid grid-cols-1 gap-14">
        {step === "payment" ? (
          <PaymentChoice
            options={options}
            method={method}
            onMethod={(m) => {
              setPicked(m);
              setTriedPay(false);
              setPayNote(null);
            }}
            abroad={abroad}
            details={
              asksCard ? (
                <CardFields card={card} onCard={setCard} tried={triedPay} />
              ) : asksBank ? (
                <BankFields bank={bank} onBank={setBank} banks={banks} tried={triedPay} />
              ) : method === "upi" ? (
                <UpiNote />
              ) : null
            }
            onSubmit={() => void finish()}
            busy={placing}
            deliverTo={[name.trim(), address.trim(), area.trim(), city.trim(), pincode.trim(), abroad ? countryName(country) : ""].filter(Boolean).join(", ")}
            onBack={() => window.history.back()}
          >
            {options?.length === 0 ? (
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
            ) : null}
            {payNote ? (
              <Notice tone="error">
                <p className="font-medium">{payNote.title}</p>
                <p className="mt-0.5">{payNote.text}</p>
              </Notice>
            ) : null}
            {errorNotice}
            {method ? (
              <div className="grid gap-3">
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
                    {method === "cod" ? `Place order · ${formatInr(total)}` : `Pay ${formatInr(total)}`}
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
                <p className="text-sm text-[var(--text-muted)]">
                  {method === "cod"
                    ? `Keep ${formatInr(total)} ready for the person who delivers your parcel.`
                    : asksCard
                      ? "Your card details go straight to Razorpay, our payment partner. We don't store them."
                      : asksBank
                        ? "Your bank's own page opens for you to sign in and approve."
                        : "A secure Razorpay window opens. Your UPI PIN stays in your app."}
                  {shippingLater ? " The delivery charge is not included; our team confirms it with you on WhatsApp." : ""}
                </p>
              </div>
            ) : null}
          </PaymentChoice>
        ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid min-w-0 gap-6"
        >
          <div className="text-center">
            <h2 className="type-panel text-[var(--text-primary)]">Delivery details</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">Fields marked * are needed to deliver your order.</p>
          </div>
          <p className="text-center text-sm text-[var(--text-muted)]">
            Sending a gift? Enter the receiver&apos;s name and address. The mobile number below gets the courier&apos;s call, so add
            any second number in the gift message.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className={LABEL}>
              Full name *
              <input
                type="text"
                autoComplete="name"
                maxLength={MAX.name}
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
                : "Mobile number (WhatsApp) *"}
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
              <span id="hint-phone" className={HINT}>
                We send order updates here. The courier may call it.
              </span>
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
            Email (optional)
            <input
              type="email"
              autoComplete="email"
              maxLength={MAX.email}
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
                <label className={LABEL}>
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
                <label className={LABEL}>
                  City or town *
                  <input
                    type="text"
                    autoComplete="address-level2"
                    maxLength={MAX.city}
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
              <div data-international-note>
                <Notice tone="info">
                  Delivery to {countryName(country)}:{" "}
                  {shippingLater
                    ? "the charge depends on the parcel's weight, so our team confirms it with you on WhatsApp before dispatch. It is not in the total below."
                    : `${formatInr(shipping)}, included in the total below.`}{" "}
                  Import duties or taxes in {countryName(country)}, if any, are
                  paid by the receiver. Prices are in Indian rupees; your bank
                  converts them.
                </Notice>
              </div>
            </>
          ) : null}

          {!abroad ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={LABEL}>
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
                  <span aria-live="polite" className={HINT}>
                    {pinStatus}
                  </span>
                </label>
                <label className={LABEL}>
                  City or town *
                  <input
                    type="text"
                    autoComplete="address-level2"
                    list="city-options"
                    maxLength={MAX.city}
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
                <Notice tone="info" className="tabular-nums">
                  {shipping === 0
                    ? "Delivery to this PIN code: free."
                    : `Delivery to this PIN code: ${formatInr(shipping)}, free over ${formatInr(freeAt)}.`}
                </Notice>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={LABEL}>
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
                <label className={LABEL}>
                  Area or locality
                  <input
                    type="text"
                    autoComplete="address-level3"
                    list="area-options"
                    maxLength={MAX.area}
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
            <div className="grid gap-2">
              <p id="area-chips-label" className="text-[15px] font-medium text-[var(--text-primary)]">
                Your area (from India Post)
              </p>
              {/* aria-labelledby names the group by the visible label; the
                  aria-label stays as a stable hook for the tests */}
              <div
                role="group"
                className="flex flex-wrap gap-2"
                aria-labelledby="area-chips-label"
                aria-label="Areas for this PIN code"
              >
                {pinKnown.areas.slice(0, 6).map((a) => (
                  <Button key={a} variant="chip" aria-pressed={area === a} onClick={() => setArea(a)}>
                    {a}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}

          <label className={LABEL}>
            House or flat number, building, street, landmark *
            <textarea
              rows={2}
              autoComplete="street-address"
              maxLength={MAX.address}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onBlur={touch("address")}
              {...field("address")}
            />
            {errorText("address")}
          </label>

          <label className={LABEL}>
            Gift message or packing note (optional)
            <input
              type="text"
              maxLength={MAX.giftNote}
              value={giftNote}
              onChange={(e) => setGiftNote(e.target.value)}
              placeholder="e.g. Happy Sankranti! With love, Asha"
              className={INPUT}
            />
          </label>

          {/* The whole row is the tap target (at least 44px), not just the box */}
          <label className="check-row text-[var(--text-primary)]">
            <input
              type="checkbox"
              name="offers"
              checked={offers}
              onChange={(e) => setOffers(e.target.checked)}
            />
            <span>
              Send me offers and new products on WhatsApp or email. You can stop
              any time.
            </span>
          </label>
          <p className="-mt-2 text-sm text-[var(--text-muted)]">
            We use your details to deliver this order and keep in touch about
            it. See our{" "}
            <Link href="/privacy" className="text-link">
              privacy policy
            </Link>
            .
          </p>

          {/* Directly above Continue to payment: focus moves to its heading on a
              failed submit; no role="alert" so it is read once (audit #3) */}
          <ErrorSummary heading={summaryHeading} items={summaryItems} headingRef={summaryHeadingRef} />

          {errorNotice}

          <Button type="submit" variant="primary" size="lg" full>
            Continue to payment
          </Button>
        </form>
        )}

        <aside
          aria-labelledby="checkout-summary-heading"
          className="min-w-0 space-y-4 border-t border-[var(--border-strong)] pt-8"
        >
          <div className="flex items-center justify-between">
            <h2 id="checkout-summary-heading" className="type-panel text-[var(--text-primary)] tabular-nums">
              Your order ({totalCount} {totalCount === 1 ? "item" : "items"})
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
                  <div className="relative w-14 h-14 rounded-[var(--radius-card)] overflow-hidden bg-[var(--surface-subtle)] shrink-0">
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
                    <p className="text-sm text-[var(--text-muted)] tabular-nums">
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
                placeholder="e.g. WELCOME10"
                className={`${INPUT} flex-1 uppercase`}
                aria-invalid={couponError ? true : undefined}
                aria-describedby={couponMessage ? "coupon-message" : undefined}
              />
              <Button variant="secondary" size="md" onClick={applyCoupon} className="shrink-0">
                Apply
              </Button>
            </div>
            {/* Not recognised: the field's error; applied: a plain status line */}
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

          <div className="space-y-2 border-t border-[var(--border)] pt-4 text-sm">
            <div className="flex justify-between text-[var(--text-muted)]">
              <span>Subtotal</span>
              <span className="font-medium text-[var(--text-primary)] tabular-nums">
                {formatInr(bag.subtotal)}
              </span>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between text-[var(--text-muted)]">
                <span>Coupon {appliedCoupon}</span>
                <span className="font-medium text-[var(--semantic-positive)] tabular-nums">
                  −{formatInr(discount)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between text-[var(--text-muted)]">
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
              <span className="font-sans text-[1.75rem] leading-tight font-medium text-[var(--text-primary)] tabular-nums">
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
    </div>
  );
}
