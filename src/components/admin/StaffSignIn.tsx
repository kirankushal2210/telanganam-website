"use client";

import React, { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { safeNext } from "@/lib/safe-next";

export function StaffSignIn() {
  const next = safeNext(useSearchParams().get("next"), "/admin");
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim()) {
      setError("Enter the staff key.");
      ref.current?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (data.ok) {
        // A full load, so the server checks the new session
        window.location.assign(next);
        return;
      }
      setError(data.error ?? "Could not sign in. Please try again.");
    } catch {
      setError("The server could not be reached. Please try again.");
    }
    setBusy(false);
    ref.current?.focus();
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <label className="grid gap-2 text-[15px] font-medium text-[var(--text-primary)]">
        Staff key
        <input
          ref={ref}
          type="password"
          autoComplete="current-password"
          value={key}
          onChange={(e) => {
            setKey(e.target.value);
            if (error) setError("");
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "staff-err" : undefined}
          className="ui-field"
        />
        <FieldError id="staff-err">{error}</FieldError>
      </label>
      <Button type="submit" variant="primary" size="md" full loading={busy} loadingLabel="Signing in…">
        Sign in
      </Button>
    </form>
  );
}
