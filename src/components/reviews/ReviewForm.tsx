"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { PRODUCTS } from "@/data/catalog";
import { findVariant } from "@/data/skus";
import { ASPECTS, REVIEW_LIMITS, checkReview, type AspectKey, type ReviewField } from "@/lib/reviews";
import { openReceipt } from "@/lib/receipt";
import { StarInput } from "@/components/reviews/Stars";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { ErrorSummary, type ErrorSummaryItem } from "@/components/ui/ErrorSummary";
import { LoadingLine, Notice } from "@/components/ui/Notice";

// Fields: 48px, 16px text, red border when invalid (.ui-field in globals.css)
const INPUT = "ui-field";
const LABEL = "grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]";

// Error summary order and link labels (RV-7); ids of the fields they focus
const FIELD_ORDER: ReviewField[] = ["rating", "aspects", "title", "body", "recommend", "name", "city"];
const FIELD_LABEL: Record<Exclude<ReviewField, "aspects">, string> = {
  rating: "Overall rating",
  title: "Title",
  body: "Your review",
  recommend: "Recommend",
  name: "Your name",
  city: "City",
};

type Gate =
  | { status: "checking" }
  | { status: "ok"; productIds: string[]; customerName: string; city: string }
  | { status: "error"; error: string };

/* Writing a review: opened from an order's tracking link (?r=…&p=product).
   The server unseals the link to confirm the order includes the product,
   and checks the review again when it is sent. */
export function ReviewForm() {
  const params = useSearchParams();
  const token = params.get("r") ?? "";
  const productId = params.get("p") ?? "";
  const product = PRODUCTS.find((p) => p.id === productId);

  const [gate, setGate] = useState<Gate>(() =>
    token && product ? { status: "checking" } : { status: "error", error: "Open this page from your order's tracking link." },
  );
  useEffect(() => {
    if (!token || !product) return;
    let live = true;
    openReceipt(token).then((res) => {
      if (!live) return;
      if (!res.ok) return setGate({ status: "error", error: res.error });
      const ids = [...new Set(res.receipt.items.map((i) => findVariant(i.variantId)?.product.id).filter(Boolean))] as string[];
      if (!ids.includes(product.id)) return setGate({ status: "error", error: "This product is not in that order." });
      setGate({ status: "ok", productIds: ids, customerName: res.receipt.customer.name, city: res.receipt.customer.city });
    });
    return () => {
      live = false;
    };
  }, [token, product]);

  const [rating, setRating] = useState(0);
  const [aspects, setAspects] = useState<Partial<Record<AspectKey, number>>>({});
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [recommend, setRecommend] = useState<boolean | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<ReviewField, string>>>({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  const [done, setDone] = useState<"" | "pending" | "received">("");
  // Focus the error summary's heading once it renders (P17)
  const summaryHeadingRef = useRef<HTMLHeadingElement>(null);
  const focusSummary = useRef(false);
  useEffect(() => {
    if (!focusSummary.current) return;
    focusSummary.current = false;
    summaryHeadingRef.current?.focus();
  });

  // Dead ends get a form alert and one way on (RV-2, RV-3; review D18)
  if (!product) {
    return (
      <Shell>
        <Notice tone="error">We couldn&apos;t find this product.</Notice>
        <ButtonLink href="/shop" variant="primary" size="md" className="mt-6">
          Browse the shop
        </ButtonLink>
      </Shell>
    );
  }
  if (gate.status === "checking") {
    return (
      <Shell>
        <div className="min-h-[50vh]">
          <LoadingLine>Checking your order…</LoadingLine>
        </div>
      </Shell>
    );
  }
  if (gate.status === "error") {
    return (
      <Shell>
        <Notice tone="error">{gate.error}</Notice>
        <p className="mt-3 measure text-[15px] text-[var(--text-muted)]">
          Only people who bought a product can review it. Your tracking link is on your order confirmation page and in our
          WhatsApp message.
        </p>
        <ButtonLink href="/track" variant="primary" size="md" className="mt-6">
          Track an order
        </ButtonLink>
      </Shell>
    );
  }

  // Name and city start from the order; the buyer can change them
  const shownName = name ?? gate.customerName;
  const shownCity = city ?? gate.city;
  const others = gate.productIds.filter((id) => id !== product.id);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingRef.current) return;
    setFormError("");
    const draft = { rating, aspects, title, body, recommend, name: shownName, city: shownCity };
    const local = checkReview(draft, product.category);
    if (!local.ok) {
      setErrors(local.errors);
      focusSummary.current = true;
      return;
    }
    sendingRef.current = true;
    setSending(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, token, productId: product.id }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; status?: "pending" | "received"; errors?: Partial<Record<ReviewField, string>>; error?: string }
        | null;
      if (data?.ok) {
        setDone(data.status ?? "pending");
        return;
      }
      if (data?.errors && Object.values(data.errors).some(Boolean)) {
        setErrors(data.errors);
        focusSummary.current = true;
      } else {
        setFormError(data?.error ?? "Your review could not be sent. Check your connection and try again.");
      }
    } catch {
      setFormError("Your review could not be sent. Check your connection and try again.");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  if (done) {
    return (
      <Shell>
        <Notice tone="success" role="status">
          <p className="font-medium">Thank you for reviewing {product.name}.</p>
          <p className="mt-1">
            {done === "pending"
              ? "It will appear on the product page once our team has checked it."
              : "We have received it. Reviews will appear on the site once our review system is switched on."}
          </p>
        </Notice>
        {others.length > 0 ? (
          <div className="mt-6">
            <p className="text-[15px] font-medium text-[var(--text-primary)]">Review the other items in this order</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {others.map((id) => {
                const p = PRODUCTS.find((x) => x.id === id);
                return p ? (
                  <li key={id}>
                    <ButtonLink href={`/review?r=${token}&p=${id}`} variant="secondary" size="sm">
                      Review {p.name}
                    </ButtonLink>
                  </li>
                ) : null;
              })}
            </ul>
          </div>
        ) : null}
        <ButtonLink href={`/shop/${product.slug}`} variant="quiet" className="mt-4 -ml-1">
          Back to {product.name}
        </ButtonLink>
      </Shell>
    );
  }

  const err = (k: ReviewField) =>
    errors[k] ? <FieldError id={`rv-${k}-err`}>{errors[k]}</FieldError> : null;
  const described = (k: ReviewField) => (errors[k] ? `rv-${k}-err` : undefined);

  // Error summary (RV-4, RV-7): "{label}: {error}", in form order
  const productAspects = ASPECTS[product.category];
  const badAspect = productAspects.find((a) => aspects[a.key] !== undefined && !(Number(aspects[a.key]) >= 1)) ?? productAspects[0];
  const summaryItems: ErrorSummaryItem[] = FIELD_ORDER.filter((k) => errors[k]).map((k) => ({
    fieldId: `rv-${k}`,
    label: k === "aspects" ? `${badAspect?.label ?? "Part"} rating` : FIELD_LABEL[k],
    message: errors[k]!,
  }));
  const summaryHeading =
    summaryItems.length === 1 ? "1 thing to fix: see the note below it." : `${summaryItems.length} things to fix: see the notes below each one.`;
  // A field that needs fixing gets aria-invalid; .ui-field turns it red
  const invalid = (k: ReviewField) => (errors[k] ? true : undefined);
  const clear = (k: ReviewField) => setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));

  return (
    <Shell>
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[var(--radius-card)] bg-[var(--surface-subtle)]">
          <Image src={product.image} alt="" fill sizes="80px" className="object-cover" />
        </div>
        <div>
          <p className="text-sm text-[var(--text-muted)]">Your review of</p>
          <p className="type-panel text-[var(--text-primary)]">{product.name}</p>
          <p className="text-sm font-medium text-[var(--forest)]">Verified buyer</p>
        </div>
      </div>

      <form onSubmit={submit} noValidate className="mt-8 grid gap-6 rounded-[var(--radius-card)] surface-card p-5 sm:p-8">
        <ErrorSummary heading={summaryHeading} items={summaryItems} headingRef={summaryHeadingRef} />
        {/* tabIndex -1: the summary's link can focus the group */}
        <div id="rv-rating" tabIndex={-1}>
          <StarInput
            name="rating"
            legend="Overall rating *"
            value={rating}
            invalid={Boolean(errors.rating)}
            onChange={(n) => {
              setRating(n);
              clear("rating");
            }}
          />
          {err("rating")}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {ASPECTS[product.category].map((a) => (
            <StarInput
              key={a.key}
              name={`aspect-${a.key}`}
              legend={a.label}
              size={24}
              value={aspects[a.key] ?? 0}
              onChange={(n) => {
                setAspects((x) => ({ ...x, [a.key]: n }));
                clear("aspects");
              }}
            />
          ))}
          <div id="rv-aspects" tabIndex={-1} className="sm:col-span-3 -mt-2">{err("aspects")}</div>
        </div>

        <label className={LABEL}>
          Title *
          <input
            id="rv-title"
            aria-describedby={described("title")}
            name="title"
            value={title}
            maxLength={REVIEW_LIMITS.title}
            placeholder="Sum it up in a few words"
            onChange={(e) => {
              setTitle(e.target.value);
              clear("title");
            }}
            className={INPUT} aria-invalid={invalid("title")}
          />
          {err("title")}
        </label>

        <label className={LABEL}>
          Your review *
          <textarea
            id="rv-body"
            aria-describedby={described("body")}
            name="body"
            rows={6}
            value={body}
            maxLength={REVIEW_LIMITS.body}
            placeholder={
              product.category === "handlooms"
                ? "How is the weave, the colour and the drape? How was it packed?"
                : product.category === "combos"
                  ? "How was the box presented? What did you like inside?"
                  : "How did it taste? How fresh was it? What did you cook with it?"
            }
            onChange={(e) => {
              setBody(e.target.value);
              clear("body");
            }}
            className={INPUT} aria-invalid={invalid("body")}
          />
          <span className="text-sm font-normal text-[var(--text-muted)] tabular-nums">
            {body.trim().length} / {REVIEW_LIMITS.body} characters (at least {REVIEW_LIMITS.bodyMin})
          </span>
          {err("body")}
        </label>

        <fieldset id="rv-recommend" tabIndex={-1} aria-describedby={described("recommend")}>
          <legend className="text-[15px] font-medium text-[var(--text-primary)]">Would you recommend it? *</legend>
          <div className="mt-2 flex gap-3">
            {[
              { v: true, label: "Yes" },
              { v: false, label: "No" },
            ].map((o) => (
              <label
                key={o.label}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-button)] border px-4 text-[15px] font-semibold ${
                  recommend === o.v
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--on-ink)]"
                    : errors.recommend
                      ? "border-[var(--semantic-error)]"
                      : "border-[var(--border-strong)] hover:border-[var(--ink)]"
                }`}
              >
                <input
                  type="radio"
                  name="recommend"
                  checked={recommend === o.v}
                  onChange={() => {
                    setRecommend(o.v);
                    clear("recommend");
                  }}
                  className="w-5 h-5 accent-[var(--surface)]"
                />
                {o.label}
              </label>
            ))}
          </div>
          {err("recommend")}
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className={LABEL}>
            Your name *
            <input
              id="rv-name"
              aria-describedby={described("name")}
              name="name"
              value={shownName}
              autoComplete="name"
              onChange={(e) => {
                setName(e.target.value);
                clear("name");
              }}
              className={INPUT} aria-invalid={invalid("name")}
            />
            <span className="text-sm font-normal text-[var(--text-muted)]">
              Shown as your first name and last initial.
            </span>
            {err("name")}
          </label>
          <label className={LABEL}>
            City
            <input
              id="rv-city"
              aria-describedby={described("city")}
              name="city"
              value={shownCity}
              onChange={(e) => {
                setCity(e.target.value);
                clear("city");
              }}
              className={INPUT} aria-invalid={invalid("city")}
            />
            {err("city")}
          </label>
        </div>

        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          Our team reads every review before it appears and may reply. We don&apos;t edit what you write; reviews with
          personal details, links or abuse are not published. See our{" "}
          <a href="/privacy" className="text-link">privacy policy</a>.
        </p>

        {/* Server or connection errors: a form alert; the text is kept */}
        {formError ? <Notice tone="error">{formError}</Notice> : null}

        <Button type="submit" variant="primary" size="md" loading={sending} loadingLabel="Sending your review…" className="justify-self-start">
          Send review
        </Button>
      </form>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-page max-w-[856px] py-12 sm:py-16">
      <h1 className="type-commerce-h1 text-[var(--text-primary)]">Write a review</h1>
      <div className="mt-6">{children}</div>
    </div>
  );
}
