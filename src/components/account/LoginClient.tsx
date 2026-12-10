"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { safeNext } from "@/lib/safe-next";
import { browserSupabase } from "@/lib/supabase/browser";
import type { SupabasePublicConfig } from "@/lib/supabase/env";
import { isEmail } from "@/lib/validate";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";

/* Sign in with a 6-digit code sent by email (Supabase Auth). No password to
   remember and nothing to set up on the customer's phone. A first sign-in
   creates the account. */

const INPUT = "ui-field";
const LABEL = "grid min-w-0 gap-2 text-[15px] font-medium text-[var(--text-primary)]";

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
        <label className={LABEL}>
          Email address
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-invalid={error ? true : undefined}
            className={INPUT}
          />
        </label>
        {error ? <p role="alert"><FieldError>{error}</FieldError></p> : null}
        <Button type="submit" variant="primary" size="md" loading={busy} loadingLabel="Sending…">
          Send me a code
        </Button>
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
      <label className={LABEL}>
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
          aria-invalid={error ? true : undefined}
          className={`${INPUT} font-mono tracking-[0.3em]`}
        />
      </label>
      {error ? <p role="alert"><FieldError>{error}</FieldError></p> : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" size="md" loading={busy} loadingLabel="Checking…">
          Sign in
        </Button>
        <Button variant="quiet" disabled={busy || resendIn > 0} onClick={() => sendCode()}>
          {resendIn > 0 ? `Send again in ${resendIn}s` : "Send a new code"}
        </Button>
        <Button variant="quiet" onClick={() => { setSentTo(""); setError(""); }}>
          Use a different email
        </Button>
      </div>
    </form>
  );
}
