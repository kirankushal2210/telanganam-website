"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { isEmail } from "@/lib/validate";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";

/* Footer newsletter sign-up: festival boxes, new batches and offers. One
   field, a hidden "website" field that only bots fill in, and a clear
   note on what the address is used for. */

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
    <form onSubmit={submit} noValidate aria-labelledby="newsletter-heading" className="grid gap-x-12 gap-y-4 lg:grid-cols-2 lg:items-center">
      <div>
      <h2 id="newsletter-heading" className="font-sans text-xl font-semibold text-[var(--on-forest)]">
        Festival post
      </h2>
      <p className="mt-2 text-[15px] text-[var(--on-forest-muted)] leading-relaxed">
        Festival boxes, fresh batches and the odd offer. A few emails a year, no more.
      </p>
      </div>
      <div className="w-full max-w-lg lg:justify-self-end">
      {/* Field and button stack on phones (the field keeps its 48px height:
          a flex-1 field in a column collapsed to 20px) and sit side by side
          from 640px */}
      <div className="flex flex-col gap-2 sm:flex-row">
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
          placeholder="you@example.com"
          className="ui-field ui-field--inverse shrink-0 sm:shrink sm:flex-1"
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
        <Button type="submit" variant="inverse" size="md" loading={busy} loadingLabel="Signing up…" className="shrink-0">
          Sign up
        </Button>
      </div>
      <div id="newsletter-note" className="mt-2 text-sm">
        {invalid ? (
          <FieldError tone="inverse">Enter an email address like name@example.com.</FieldError>
        ) : message ? (
          <p role="status" className={message.kind === "error" ? "font-medium text-[var(--on-forest)]" : "text-[var(--on-forest-muted)]"}>
            {message.text}
          </p>
        ) : (
          <p className="text-[var(--on-forest-muted)]">
            Unsubscribe any time from the link in every email. See our <Link href="/privacy" className="underline underline-offset-2 hover:text-[var(--on-forest)]">privacy policy</Link>.
          </p>
        )}
      </div>
      </div>
    </form>
  );
}
