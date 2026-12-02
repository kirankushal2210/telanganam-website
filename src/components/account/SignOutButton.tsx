"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { browserSupabase } from "@/lib/supabase/browser";
import type { SupabasePublicConfig } from "@/lib/supabase/env";

export function SignOutButton({ config }: { config: SupabasePublicConfig }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const signOut = async () => {
    setBusy(true);
    await browserSupabase(config).auth.signOut();
    router.push("/");
    router.refresh();
  };
  return (
    <button
      type="button"
      onClick={signOut}
      disabled={busy}
      className="control-transition inline-flex h-11 items-center rounded-lg border border-[var(--border-strong)] px-5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] disabled:opacity-60 cursor-pointer"
    >
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}
