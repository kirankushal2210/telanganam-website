"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store/store";
import {
  applyOrderNews,
  canCancel,
  canRequestReturn,
  cancelOrder,
  findOrderForCustomer,
  keepLinkedOrder,
  requestReturn,
} from "@/lib/store/orders";
import { CollectionHeader } from "@/components/shop/CollectionHeader";
import { OrderView } from "@/components/order/OrderView";
import { normalisePhone } from "@/lib/validate";
import { SITE_CONFIG } from "@/data/config";
import { useOrderNews } from "@/lib/store/useOrderNews";
import { openReceipt, orderFromReceipt, sendOrderRequest, withNews } from "@/lib/receipt";
import { formatDateTime } from "@/lib/store/dates";
import type { Order } from "@/lib/store/types";
import { Button, buttonClasses } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { LoadingLine, Notice } from "@/components/ui/Notice";

type LinkState =
  | { status: "none" }
  | { status: "loading" }
  // upToDate: the shop's server said what has happened since it was placed
  | { status: "ok"; order: Order; upToDate: boolean }
  | { status: "error"; error: string };

// Fields: 48px, 16px text (.ui-field in globals.css)
const INPUT = "ui-field";
const LABEL = "grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]";
const HINT = "text-sm font-normal text-[var(--text-muted)]";

export function TrackOrderClient() {
  const params = useSearchParams();
  const state = useStore();
  const [number, setNumber] = useState(params.get("no") ?? "");
  const [phone, setPhone] = useState("");
  const [looked, setLooked] = useState<{ number: string; phone: string } | null>(null);
  // Per-field errors (TR-2, TR-3) and the not-on-this-device alert (TR-4)
  const [fieldErrors, setFieldErrors] = useState<{ number: string; phone: string }>({ number: "", phone: "" });
  const [error, setError] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelledNo, setCancelledNo] = useState("");
  // A cancel or return goes to the shop's server first; the page says it is
  // done only after the server has it (sending, then done or the reason not)
  const [sending, setSending] = useState<"" | "cancel" | "return">("");
  const [cancelFail, setCancelFail] = useState("");
  const [returnFail, setReturnFail] = useState("");
  const [returnReason, setReturnReason] = useState("");
  const [returnError, setReturnError] = useState("");
  const [showReturn, setShowReturn] = useState(false);
  const [returnSentNo, setReturnSentNo] = useState("");
  // The parcel had already left when the customer tried to cancel
  const [tooLate, setTooLate] = useState<{ number: string; error: string } | null>(null);
  const numberRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const returnRef = useRef<HTMLTextAreaElement>(null);
  // After a cancel or a return request the success box takes focus
  const doneRef = useRef<HTMLDivElement>(null);
  const focusDone = useRef(false);
  useEffect(() => {
    if (!focusDone.current) return;
    focusDone.current = false;
    doneRef.current?.focus();
  });

  // A tracking link (?r=…) opens the order on any device: the server unseals
  // it and adds what has happened since. asked goes up to ask again.
  const token = params.get("r") ?? "";
  const [linked, setLinked] = useState<LinkState>(() => (token ? { status: "loading" } : { status: "none" }));
  const [asked, setAsked] = useState(0);
  useEffect(() => {
    if (!token) return;
    let live = true;
    openReceipt(token).then((res) => {
      if (!live) return;
      if (!res.ok) {
        setLinked({ status: "error", error: res.error });
        return;
      }
      const placed = orderFromReceipt(res.receipt, token);
      // This device's own copy, if it has one, gets the same news
      if (res.news) applyOrderNews(placed.number, res.news);
      setLinked({ status: "ok", order: res.news ? withNews(placed, res.news) : placed, upToDate: Boolean(res.news) });
    });
    return () => {
      live = false;
    };
  }, [token, asked]);
  // The same order on this device has the same news and its own changes, so it wins
  const linkedLocal =
    linked.status === "ok" ? state.orders.find((o) => o.number === linked.order.number) : undefined;

  // Re-read on every change so staff updates show straight away
  const order = looked
    ? findOrderForCustomer(state, looked.number, looked.phone)
    : linkedLocal;
  const linkedOnly = !order && linked.status === "ok" ? linked.order : undefined;
  const upToDate = linked.status === "ok" && linked.upToDate;
  useOrderNews(looked ? [order] : []);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const p = normalisePhone(phone);
    const errs = {
      number: number.trim() ? "" : "Enter your order number, starting with TLG-.",
      phone: p ? "" : "Enter the 10-digit mobile number you ordered with.",
    };
    setFieldErrors(errs);
    if (errs.number || errs.phone) {
      setError("");
      (errs.number ? numberRef : phoneRef).current?.focus();
      return;
    }
    if (!findOrderForCustomer(state, number, p!)) {
      setLooked(null);
      setError(
        "No order with that number and mobile on this device. To see it on any device, open the tracking link from your confirmation page or our WhatsApp message.",
      );
      return;
    }
    setError("");
    setLooked({ number: number.trim(), phone: p! });
  };

  // fromLink: the order is open from its tracking link and is not saved on
  // this device yet
  const sendCancel = async (o: Order, fromLink: boolean) => {
    if (sending) return;
    setSending("cancel");
    setCancelFail("");
    const res = await sendOrderRequest(o, "cancel");
    setSending("");
    if (!res.ok && res.tooLate) {
      setConfirmCancel(false);
      setTooLate({ number: o.number, error: res.error });
      focusDone.current = true;
      // Show where the parcel is now
      if (o.receipt) {
        const latest = await openReceipt(o.receipt);
        if (latest.ok && latest.news) applyOrderNews(o.number, latest.news);
      }
      setAsked((n) => n + 1);
      return;
    }
    if (!res.ok) {
      setCancelFail(res.error);
      return;
    }
    if (fromLink) keepLinkedOrder(o);
    cancelOrder(o.number, "customer", "", !fromLink);
    setConfirmCancel(false);
    setCancelledNo(o.number);
    focusDone.current = true;
  };

  const sendReturn = async (o: Order, fromLink: boolean) => {
    if (!returnReason.trim()) {
      setReturnError("Tell us what's wrong so we can help.");
      returnRef.current?.focus();
      return;
    }
    if (sending) return;
    setSending("return");
    setReturnError("");
    setReturnFail("");
    const res = await sendOrderRequest(o, "return", returnReason);
    setSending("");
    if (!res.ok) {
      setReturnFail(res.error);
      return;
    }
    if (fromLink) keepLinkedOrder(o);
    requestReturn(o.number, returnReason);
    setShowReturn(false);
    setReturnSentNo(o.number);
    focusDone.current = true;
  };

  // The same card on the ordering device and on the tracking link
  const cancelCard = (o: Order, fromLink: boolean) => (
    <div className="rounded-[var(--radius-card)] surface-card p-5 sm:p-6 max-w-[860px]">
      <h2 className="type-panel text-[var(--text-primary)]">Cancel this order</h2>
      <p className="mt-1 text-[15px] text-[var(--text-muted)]">
        You can cancel until it ships. Anything already paid is refunded to the same account.
      </p>
      {cancelFail ? (
        <Notice tone="error" className="mt-4">
          {cancelFail}
        </Notice>
      ) : null}
      {confirmCancel ? (
        // Cancelling can't be undone, so it asks once; the two answers
        // name what they do, and keeping the order is the safe default
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="danger"
            size="md"
            loading={sending === "cancel"}
            loadingLabel="Cancelling…"
            onClick={() => sendCancel(o, fromLink)}
          >
            Yes, cancel order
          </Button>
          <Button
            variant="secondary"
            size="md"
            disabled={sending === "cancel"}
            onClick={() => {
              setConfirmCancel(false);
              setCancelFail("");
            }}
          >
            Keep my order
          </Button>
        </div>
      ) : (
        <Button variant="danger" size="md" onClick={() => setConfirmCancel(true)} className="mt-4">
          Cancel order
        </Button>
      )}
    </div>
  );

  const returnCard = (o: Order, fromLink: boolean) => (
    <div className="rounded-[var(--radius-card)] surface-card p-5 sm:p-6 max-w-[860px]">
      <h2 className="type-panel text-[var(--text-primary)]">Return a handloom item</h2>
      <p className="mt-1 text-[15px] text-[var(--text-muted)]">
        Handlooms can be returned unused, with tags and packing
        {SITE_CONFIG.policies.returnWindowConfirmed ? `, within ${SITE_CONFIG.returnWindowDays} days of delivery` : ""}.
        Food can&apos;t be returned.
      </p>
      {showReturn ? (
        <div className="mt-4 grid gap-3">
          <label className={LABEL}>
            What&apos;s wrong with it? *
            <textarea
              ref={returnRef}
              rows={3}
              required
              value={returnReason}
              onChange={(e) => {
                setReturnReason(e.target.value);
                if (returnError && e.target.value.trim()) setReturnError("");
              }}
              aria-invalid={returnError ? true : undefined}
              aria-describedby={returnError ? "return-err" : undefined}
              className={INPUT}
            />
            <span id="return-hint" className={HINT}>
              For example: a flaw in the weave, or the wrong length.
            </span>
            <FieldError id="return-err">{returnError}</FieldError>
          </label>
          {returnFail ? <Notice tone="error">{returnFail}</Notice> : null}
          <Button
            variant="primary"
            size="md"
            loading={sending === "return"}
            loadingLabel="Sending…"
            onClick={() => sendReturn(o, fromLink)}
            className="w-fit"
          >
            Send return request
          </Button>
        </div>
      ) : (
        <Button variant="secondary" size="md" onClick={() => setShowReturn(true)} className="mt-4">
          Request a return
        </Button>
      )}
    </div>
  );

  const tooLateNotice = (o: Order) =>
    tooLate?.number === o.number ? (
      <div ref={doneRef} tabIndex={-1} className="max-w-[860px] rounded-[var(--radius-card)]">
        <Notice tone="error">
          {tooLate.error} To ask about it, <ContactUs /> with order number <span className="font-mono">{o.number}</span>.
        </Notice>
      </div>
    ) : null;

  // Once an order shows, its own action is the one primary (review D17)
  const showingOrder = Boolean(order || linkedOnly);

  return (
    <>
    <CollectionHeader
      crumbs={[{ href: "/", label: "Home" }, { label: "Track your order" }]}
      title="Track your order"
      description={`Your order number is on the confirmation page${SITE_CONFIG.whatsapp ? " and in our WhatsApp message" : ""}.`}
    />
    <div className="container-page pt-8 pb-[var(--section-y)] lg:pt-10 space-y-8">
      <form onSubmit={handleTrack} noValidate className="rounded-[var(--radius-card)] surface-card p-5 sm:p-6 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start max-w-[860px]">
        <label className={LABEL}>
          Order number
          <input
            ref={numberRef}
            id="track-number"
            value={number}
            onChange={(e) => setNumber(e.target.value.toUpperCase())}
            placeholder="TLG-251127-001ABC"
            aria-invalid={fieldErrors.number || error ? true : undefined}
            aria-describedby={fieldErrors.number ? "track-number-err" : undefined}
            className={`${INPUT} font-mono`}
          />
          <span id="track-number-hint" className={HINT}>
            Starts with TLG-. It&apos;s on your confirmation page.
          </span>
          <FieldError id="track-number-err">{fieldErrors.number}</FieldError>
        </label>
        <label className={LABEL}>
          Mobile number
          <input
            ref={phoneRef}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="98xxxxxxxx"
            aria-invalid={fieldErrors.phone || error ? true : undefined}
            aria-describedby={fieldErrors.phone ? "track-phone-err" : undefined}
            className={INPUT}
          />
          <FieldError id="track-phone-err">{fieldErrors.phone}</FieldError>
        </label>
        <Button type="submit" variant={showingOrder ? "secondary" : "primary"} size="md" className="sm:mt-[1.875rem]">
          Track order
        </Button>
        {error ? (
          <Notice tone="error" className="sm:col-span-3">
            {error}
          </Notice>
        ) : null}
      </form>

      {linked.status === "loading" && !order ? <LoadingLine>Opening your order…</LoadingLine> : null}
      {linked.status === "error" && !order ? (
        <Notice
          tone="error"
          className="max-w-[860px]"
          action={
            <Button variant="quiet" onClick={() => numberRef.current?.focus()}>
              Track with your order number
            </Button>
          }
        >
          {linked.error}
        </Notice>
      ) : null}
      {linkedOnly ? (
        <div className="space-y-6">
          {tooLateNotice(linkedOnly)}
          {linkedOnly.status === "cancelled" ? (
            <Notice tone="info" role="status" className="max-w-[860px]">
              <CancelledNote order={linkedOnly} />
            </Notice>
          ) : upToDate ? (
            <Notice tone="info" role="status" className="max-w-[860px]">
              This is your order, opened from your tracking link.
              {canCancel(linkedOnly) ? " You can cancel it below until it ships." : ""} To ask about it, <ContactUs />{" "}
              with order number <span className="font-mono">{linkedOnly.number}</span>.
            </Notice>
          ) : (
            <Notice tone="info" role="status" className="max-w-[860px]">
              This is your order as it was placed on {formatDateTime(linkedOnly.createdAt)}, opened from your tracking
              link. You can cancel it below until it ships. For the latest status, or to change it, <ContactUs /> with
              order number <span className="font-mono">{linkedOnly.number}</span>.
            </Notice>
          )}
          <OrderView order={linkedOnly} />
          <ReviewLinks order={linkedOnly} token={token} />
          {canCancel(linkedOnly) ? cancelCard(linkedOnly, true) : null}
          {canRequestReturn(linkedOnly) ? returnCard(linkedOnly, true) : null}
        </div>
      ) : null}

      {order ? (
        <div className="space-y-6">
          {tooLateNotice(order)}
          {/* Success boxes (TR-5, TR-10) sit above the order; focus moves to
              them, so they carry no role */}
          {cancelledNo === order.number || returnSentNo === order.number ? (
            <div ref={doneRef} tabIndex={-1} className="max-w-[860px] rounded-[var(--radius-card)]">
              {cancelledNo === order.number ? (
                <Notice tone="success">
                  Order <span className="font-mono">{order.number}</span> is cancelled, and your cancellation has
                  reached us. Anything you paid will be refunded to the same account.
                </Notice>
              ) : (
                <Notice tone="success">
                  Return requested for order <span className="font-mono">{order.number}</span>. Our team will review it
                  and reply on WhatsApp.
                </Notice>
              )}
            </div>
          ) : null}
          <OrderView order={order} />
          {order.receipt ? <ReviewLinks order={order} token={order.receipt} /> : null}

          {canCancel(order) ? cancelCard(order, false) : null}

          {canRequestReturn(order) ? returnCard(order, false) : null}
        </div>
      ) : null}
    </div>
    </>
  );
}

function ContactUs() {
  return SITE_CONFIG.whatsapp ? (
    <>message us on WhatsApp</>
  ) : (
    <Link href="/contact" className="underline underline-offset-4">
      contact us
    </Link>
  );
}

function CancelledNote({ order }: { order: Order }) {
  const cancelled = order.history.find((h) => h.text.startsWith("Cancelled"));
  return (
    <>
      {cancelled?.by === "customer" ? "You cancelled order " : "We cancelled order "}
      <span className="font-mono">{order.number}</span>
      {cancelled ? <> on {formatDateTime(cancelled.at)}</> : null}.{" "}
      {order.payment === "refunded"
        ? "Your refund has been sent to the same account."
        : "Anything you paid will be refunded to the same account."}
    </>
  );
}

// One "Write a review" button per product in the order; the order's sealed
// link travels with it so the server knows the reviewer bought it
function ReviewLinks({ order, token }: { order: Order; token: string }) {
  if (order.status === "cancelled") return null;
  const seen = new Set<string>();
  const products = order.items.filter((i) => (seen.has(i.productId) ? false : (seen.add(i.productId), true)));
  return (
    <div className="rounded-[var(--radius-card)] surface-card p-5 sm:p-6 max-w-[860px]">
      <h2 className="type-panel text-[var(--text-primary)]">Review what you bought</h2>
      <p className="mt-1 text-[15px] text-[var(--text-muted)]">
        Your review helps other families choose. It appears on the product page, marked Verified buyer, once our team
        has checked it.
      </p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {products.map((i) => (
          <li key={i.productId}>
            <a
              href={`/review?r=${token}&p=${encodeURIComponent(i.productId)}`}
              className={buttonClasses({ variant: "secondary", size: "sm" })}
            >
              Review {i.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
