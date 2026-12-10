"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { browserSupabase } from "@/lib/supabase/browser";
import type { SupabasePublicConfig } from "@/lib/supabase/env";
import { Button } from "@/components/ui/Button";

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
    <Button variant="secondary" size="md" onClick={signOut} loading={busy} loadingLabel="Signing out…">
      Sign out
    </Button>
  );
}
