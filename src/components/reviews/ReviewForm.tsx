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

// Fields: 48px, 16px text, red border when invalid (.ui-field in globals.css)
const INPUT = "ui-field";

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

  if (!product) {
    return <Shell><p className="text-[var(--text-secondary)]">This product could not be found.</p></Shell>;
  }
  if (gate.status === "checking") {
    return <Shell><p role="status" className="text-sm text-[var(--text-muted)]">Checking your order…</p></Shell>;
  }
  if (gate.status === "error") {
    return (
      <Shell>
        <p role="alert" className="font-medium text-[var(--accent-text)]">{gate.error}</p>
        <p className="mt-3 text-sm text-[var(--text-muted)]">
          Only people who bought a product can review it. Your tracking link is on your order confirmation page and in our
          WhatsApp message.
        </p>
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
      setFormError("Please check the highlighted parts.");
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
      setErrors(data?.errors ?? {});
      setFormError(data?.error ?? "Please check the highlighted parts.");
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
        <div role="status" className="rounded-xl bg-[var(--semantic-positive-tint)] px-5 py-4 text-[var(--semantic-positive)]">
          <p className="font-medium">Thank you for reviewing {product.name}.</p>
          <p className="mt-1 text-sm">
            {done === "pending"
              ? "It will appear on the product page once our team has checked it."
              : "We have received it. Reviews will appear on the site once our review system is switched on."}
          </p>
        </div>
        {others.length > 0 ? (
          <div className="mt-6">
            <p className="text-sm font-medium text-[var(--text-primary)]">Review the other items in this order</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {others.map((id) => {
                const p = PRODUCTS.find((x) => x.id === id);
                return p ? (
                  <li key={id}>
                    <a href={`/review?r=${token}&p=${id}`} className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-strong)] px-4 text-sm font-medium hover:bg-[var(--surface-subtle)]">
                      {p.name}
                    </a>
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
    errors[k] ? <FieldError>{errors[k]}</FieldError> : null;
  // A field that needs fixing gets aria-invalid; .ui-field turns it red
  const invalid = (k: ReviewField) => (errors[k] ? true : undefined);
  const clear = (k: ReviewField) => setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));

  return (
    <Shell>
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[var(--surface-subtle)]">
          <Image src={product.image} alt="" fill sizes="80px" className="object-cover" />
        </div>
        <div>
          <p className="text-sm text-[var(--text-muted)]">Your review of</p>
          <p className="font-display text-2xl text-[var(--text-primary)]">{product.name}</p>
          <p className="text-xs font-medium text-[var(--forest)]">Verified buyer</p>
        </div>
      </div>

      <form onSubmit={submit} noValidate className="mt-8 grid gap-6 rounded-xl surface-card p-6 sm:p-8">
        <div>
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
          <div className="sm:col-span-3 -mt-2">{err("aspects")}</div>
        </div>

        <label className="grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]">
          Title *
          <input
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

        <label className="grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]">
          Your review *
          <textarea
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

        <fieldset>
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
          <label className="grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]">
            Your name *
            <input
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
          <label className="grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]">
            City
            <input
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
          <a href="/privacy" className="underline underline-offset-2">privacy policy</a>.
        </p>

        {formError ? (
          <p role="alert"><FieldError>{formError}</FieldError></p>
        ) : null}

        <Button type="submit" variant="primary" size="md" loading={sending} loadingLabel="Sending your review…" className="justify-self-start">
          Send review
        </Button>
      </form>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[760px] px-4 sm:px-8 py-12 sm:py-16">
      <h1 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">Write a review</h1>
      <div className="mt-6">{children}</div>
    </div>
  );
}
