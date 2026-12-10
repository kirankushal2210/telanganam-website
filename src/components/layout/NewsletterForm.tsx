"use client";

import React, { useState } from "react";
import Link from "next/link";
import { isEmail } from "@/lib/validate";
import { Button } from "@/components/ui/Button";

/* Footer newsletter sign-up: festival boxes, new batches and offers. One
   field, a hidden "website" field that only bots fill in, and a clear
   note on what the address is used for. */

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const address = email.trim();
    if (!isEmail(address)) {
      setMessage({ kind: "error", text: "Enter a valid email address." });
      return;
    }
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
    <form onSubmit={submit} noValidate aria-labelledby="newsletter-heading" className="max-w-md">
      <h2 id="newsletter-heading" className="font-sans text-base font-semibold text-[var(--on-forest)]">
        Festival post
      </h2>
      <p className="mt-2 text-[15px] text-[var(--on-forest-muted)] leading-relaxed">
        Festival boxes, fresh batches and the odd offer. A few emails a year, no more.
      </p>
      {/* Field and button stack on phones (the field keeps its 48px height:
          a flex-1 field in a column collapsed to 20px) and sit side by side
          from 640px */}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="h-12 w-full min-w-0 shrink-0 sm:shrink sm:flex-1 rounded-[var(--radius-button)] border border-[rgba(252,250,248,0.4)] bg-[rgba(252,250,248,0.08)] px-3.5 text-base text-[var(--on-forest)] placeholder:text-[var(--on-forest-muted)] focus:border-[var(--on-forest)]"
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
        <Button type="submit" variant="inverse" size="md" loading={busy} loadingLabel="Adding…" className="shrink-0">
          Sign up
        </Button>
      </div>
      <p role={message ? "status" : undefined} aria-live="polite" className={`mt-2 text-sm ${message?.kind === "error" ? "font-medium text-[var(--on-forest)]" : "text-[var(--on-forest-muted)]"}`}>
        {message
          ? message.text
          : <>Unsubscribe any time from the link in every email. See our <Link href="/privacy" className="underline underline-offset-2 hover:text-[var(--on-forest)]">privacy policy</Link>.</>}
      </p>
    </form>
  );
}
