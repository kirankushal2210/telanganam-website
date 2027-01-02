"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CloseIcon } from "@/components/brand/Icons";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { SITE_CONFIG } from "@/data/config";
import { formatInr } from "@/lib/format";
import { joinNewsletter, noteClosed, offerShownOn, welcomeDue } from "@/lib/newsletter";
import { SERVER_COUPONS } from "@/lib/pricing";
import { isEmail } from "@/lib/validate";

/* "Get 10% off": asks for an email address once, a few seconds into a visit,
   and gives the first-order code straight away. */

const offer = SITE_CONFIG.welcomeOffer;
const coupon = SERVER_COUPONS.find((c) => c.code === offer.code && c.kind === "percent" && c.active);

export function WelcomeOffer() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!offer.enabled || !coupon || open || !offerShownOn(path) || !welcomeDue()) return;
    const timer = setInterval(() => {
      // Not over the bag, menu, search or cookie notice, and not mid-typing
      const busy = document.hidden || document.querySelector('[role="dialog"], dialog[open]') || document.activeElement?.matches("input, textarea, select");
      if (busy) return;
      if (welcomeDue()) setOpen(true);
      clearInterval(timer);
    }, offer.delaySeconds * 1000);
    return () => clearInterval(timer);
  }, [path, open]);

  return open && coupon ? <OfferDialog percent={coupon.value} code={coupon.code} minOrder={coupon.minOrder} onClose={() => setOpen(false)} /> : null;
}

function OfferDialog({ percent, code, minOrder, onClose }: { percent: number; code: string; minOrder: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [joined, setJoined] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    if (!d || d.open) return;
    d.showModal();
    // The heading, not the field: on a phone the field would bring up the keyboard
    heading.current?.focus();
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, []);
  useEffect(() => {
    if (joined) heading.current?.focus();
  }, [joined]);

  const close = () => dialog.current?.close();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const address = email.trim();
    if (!isEmail(address)) {
      setError("Enter an email address like name@example.com.");
      input.current?.focus();
      return;
    }
    setError("");
    setBusy(true);
    const result = await joinNewsletter(address, website);
    setBusy(false);
    if (result.ok) setJoined(true);
    else setError(result.error);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {}
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="welcome-heading"
      data-page-theme="light"
      className="welcome-offer"
      onClose={() => {
        noteClosed();
        onClose();
      }}
      // A click on the dark area around it
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="grid sm:grid-cols-2">
        <div className="relative h-44 sm:h-auto sm:min-h-[30rem]">
          <Image src="/images/mutton-masala-pack.jpg" alt="A pack of Telangaanam Mutton Masala" fill sizes="(min-width: 640px) 380px, 100vw" className="object-cover object-[50%_58%] sm:object-center" />
        </div>
        <div className="grid content-center gap-5 p-6 sm:p-9">
          <h2 id="welcome-heading" ref={heading} tabIndex={-1} style={{ outline: "none" }} className="type-commerce-h1 text-[var(--text-primary)]">
            {joined ? `Here's your ${percent}% off` : `Get ${percent}% off`}
          </h2>
          {joined ? (
            <>
              <p className="text-[var(--text-primary)]">Enter this code at checkout on your first order.</p>
              <div className="flex items-center justify-between gap-3 border-y border-[var(--border-strong)] py-3">
                <span className="text-xl font-semibold tracking-[0.06em] text-[var(--text-primary)]">{code}</span>
                <button type="button" onClick={() => void copy()} className="text-link min-h-11 cursor-pointer px-1">
                  <span role="status">{copied ? "Copied" : "Copy code"}</span>
                </button>
              </div>
              <Button variant="primary" size="lg" full onClick={close}>
                Keep shopping
              </Button>
              <p className="text-sm text-[var(--text-muted)]">For orders of {formatInr(minOrder)} or more.</p>
            </>
          ) : (
            <>
              <p className="text-[var(--text-primary)]">Save on your first order of stone-ground masalas, pindi vantalu and handlooms from Telangana.</p>
              <form onSubmit={submit} noValidate className="grid gap-3">
                <label htmlFor="welcome-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="welcome-email"
                  ref={input}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="Email"
                  maxLength={120}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "welcome-error" : "welcome-note"}
                  className="ui-field"
                />
                {/* Only bots fill this in */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" />
                <div role="alert" className="empty:hidden">
                  {error ? <FieldError id="welcome-error">{error}</FieldError> : null}
                </div>
                <Button type="submit" variant="primary" size="lg" full loading={busy} loadingLabel="One moment…">
                  Continue
                </Button>
              </form>
              <p id="welcome-note" className="text-sm text-[var(--text-muted)]">
                For orders of {formatInr(minOrder)} or more. You&apos;ll get a few emails a year and can unsubscribe any time.{" "}
                <Link href="/privacy" onClick={close} className="text-link">
                  Privacy policy
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
      {/* Last in the page, first to see: the heading gets the focus */}
      <button type="button" onClick={close} aria-label="Close" className="absolute left-3 top-3 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white text-black">
        <CloseIcon className="h-5 w-5" />
      </button>
    </dialog>
  );
}
