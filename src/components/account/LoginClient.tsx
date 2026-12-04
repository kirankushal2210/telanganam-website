"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { safeNext } from "@/lib/safe-next";
import { browserSupabase } from "@/lib/supabase/browser";
import type { SupabasePublicConfig } from "@/lib/supabase/env";
import { isEmail } from "@/lib/validate";

/* Sign in with a 6-digit code sent by email (Supabase Auth). No password to
   remember and nothing to set up on the customer's phone. A first sign-in
   creates the account. */

const INPUT =
  "h-11 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]";
const PRIMARY =
  "control-transition inline-flex h-11 items-center justify-center rounded-lg bg-[var(--accent)] px-6 text-sm font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer";
const SECONDARY =
  "control-transition inline-flex h-11 items-center justify-center rounded-lg border border-[var(--border-strong)] px-5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] disabled:opacity-60 cursor-pointer";

// Supabase's messages in plain words
function explain(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("rate limit") || m.includes("too many")) return "Too many codes were sent to this address recently. Please wait a few minutes and try again.";
  if (m.includes("expired")) return "That code has expired. Send a new one.";
  if (m.includes("invalid") || m.includes("token")) return "That code is not right. Check the email and try again.";
  if (m.includes("signups not allowed")) return "New accounts are not open yet. Please message us on WhatsApp.";
  if (m.includes("fetch") || m.includes("network")) return "Our sign-in service could not be reached. Please try again in a moment.";
  return "Something went wrong. Please try again.";
}

export function LoginClient({ config }: { config: SupabasePublicConfig }) {
  const router = useRouter();
  const params = useSearchParams();
  // Only a page on this site (see src/lib/safe-next.ts)
  const next = safeNext(params.get("next"));
  const linkError = params.get("error") === "link";

  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(linkError ? "That sign-in link has expired or was already used. Ask for a new code below." : "");
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const sendCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const address = email.trim().toLowerCase();
    if (!isEmail(address)) {
      setError("Enter the email address you want to sign in with.");
      return;
    }
    setBusy(true);
    setError("");
    const { error: err } = await browserSupabase(config).auth.signInWithOtp({
      email: address,
      options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(next)}` },
    });
    setBusy(false);
    if (err) {
      setError(explain(err.message));
      return;
    }
    setSentTo(address);
    setCode("");
    setResendIn(30);
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = code.replace(/\D/g, "");
    if (token.length !== 6) {
      setError("Enter the 6-digit code from the email.");
      return;
    }
    setBusy(true);
    setError("");
    const { error: err } = await browserSupabase(config).auth.verifyOtp({ email: sentTo, token, type: "email" });
    setBusy(false);
    if (err) {
      setError(explain(err.message));
      return;
    }
    router.push(next);
    router.refresh();
  };

  if (!sentTo) {
    return (
      <form onSubmit={sendCode} noValidate className="grid gap-4">
        <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
          Email address
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={INPUT}
          />
        </label>
        {error ? <p role="alert" className="text-sm font-medium text-[var(--accent-text)]">{error}</p> : null}
        <button type="submit" disabled={busy} className={PRIMARY}>
          {busy ? "Sending…" : "Send me a code"}
        </button>
        <p className="text-sm text-[var(--text-muted)]">
          We email you a 6-digit code. No password needed; your first sign-in creates your account.
        </p>
      </form>
    );
  }

  return (
    <form onSubmit={verify} noValidate className="grid gap-4">
      <p role="status" className="text-sm text-[var(--text-secondary)]">
        We sent a code to <b className="text-[var(--text-primary)]">{sentTo}</b>. It works for a few minutes.
      </p>
      <label className="grid gap-2 text-sm font-medium text-[var(--text-primary)]">
        6-digit code
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="123456"
          className={`${INPUT} font-mono tracking-[0.3em]`}
        />
      </label>
      {error ? <p role="alert" className="text-sm font-medium text-[var(--accent-text)]">{error}</p> : null}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className={PRIMARY}>
          {busy ? "Checking…" : "Sign in"}
        </button>
        <button type="button" disabled={busy || resendIn > 0} onClick={() => sendCode()} className={SECONDARY}>
          {resendIn > 0 ? `Send again in ${resendIn}s` : "Send a new code"}
        </button>
        <button type="button" onClick={() => { setSentTo(""); setError(""); }} className="text-sm font-medium text-[var(--text-primary)] underline underline-offset-4 cursor-pointer">
          Use another email
        </button>
      </div>
    </form>
  );
}
