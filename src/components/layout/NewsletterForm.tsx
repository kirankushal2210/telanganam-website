"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { isEmail } from "@/lib/validate";
import { FieldError } from "@/components/ui/FieldError";

/* Footer newsletter sign-up: one line with the button at its end, a hidden
   "website" field that only bots fill in, and the note on what the address
   is used for as soon as someone starts typing. */

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  // Invalid address: shown as a field error (FT-4), not a status line
  const [invalid, setInvalid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const address = email.trim();
    if (!isEmail(address)) {
      setInvalid(true);
      setMessage(null);
      inputRef.current?.focus();
      return;
    }
    setInvalid(false);
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address, website }),
        signal: AbortSignal.timeout(8000),
      });
      const data = (await res.json()) as { ok: boolean; status?: string; error?: string };
      if (data.ok) {
        setMessage({
          kind: "ok",
          text: data.status === "already" ? "You're already on the list. Thank you!" : "You're on the list. See you at the next festival!",
        });
        setEmail("");
      } else {
        setMessage({ kind: "error", text: data.error ?? "Something went wrong. Please try again." });
      }
    } catch {
      setMessage({ kind: "error", text: "We couldn't reach the server. Please try again in a moment." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate aria-labelledby="newsletter-heading">
      <h2 id="newsletter-heading" className="type-name capitalize">
        Festival post
      </h2>
      <div className="relative mt-2 lg:mt-2.5">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          ref={inputRef}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (invalid) setInvalid(false);
          }}
          aria-invalid={invalid ? true : undefined}
          aria-describedby="newsletter-note"
          placeholder="Email"
          className="ui-field ui-field--inverse pr-32 placeholder:!text-[var(--on-forest)]"
        />
        {/* Only bots fill this in */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
        />
        <button
          type="submit"
          disabled={busy}
          className="absolute inset-y-0 right-0 min-w-11 cursor-pointer text-[15px] font-medium uppercase tracking-[0.03em] underline-offset-4 hover:underline disabled:cursor-default disabled:opacity-70"
        >
          {busy ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      <div id="newsletter-note" className="text-sm leading-relaxed">
        {invalid ? (
          <div className="mt-2">
            <FieldError tone="inverse">Enter an email address like name@example.com.</FieldError>
          </div>
        ) : message ? (
          <p role="status" className={`mt-2 ${message.kind === "error" ? "font-medium" : ""}`}>{message.text}</p>
        ) : email ? (
          <p className="mt-2 text-[var(--on-forest-muted)]">
            A few emails a year. Unsubscribe any time from the link in every email. See our{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-[var(--on-forest)]">privacy policy</Link>.
          </p>
        ) : null}
      </div>
    </form>
  );
}
