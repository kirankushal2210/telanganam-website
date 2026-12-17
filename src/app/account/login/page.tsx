import React, { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { supabasePublicConfig } from "@/lib/supabase/env";
import { LoginClient } from "@/components/account/LoginClient";
import { ContactWhatsApp } from "@/components/legal/ContactWhatsApp";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Telangaanam with a code sent to your email to see your orders.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-12 sm:py-16">
      <header className="max-w-[60ch]">
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">Sign in</h1>
        <p className="mt-3 text-[var(--text-muted)] leading-relaxed">
          See your orders in one place, download invoices and track deliveries.
        </p>
      </header>

      <div className="mt-8 max-w-[480px] rounded-xl surface-card p-6">
        <Suspense fallback={<p className="text-sm text-[var(--text-muted)]">Loading…</p>}>
          <SignIn />
        </Suspense>
      </div>
    </div>
  );
}

// Reads the Supabase settings when the page is requested, not when the
// site was built, so adding the keys on the server switches sign-in on
async function SignIn() {
  await connection();
  const config = supabasePublicConfig();
  if (config) return <LoginClient config={config} />;
  return (
    <div className="space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed">
      <p className="font-medium text-[var(--text-primary)]">Customer accounts are not switched on yet.</p>
      <p>
        You don&apos;t need an account to order: you can{" "}
        <Link href="/track" className="font-medium text-[var(--text-primary)] underline underline-offset-4">
          track an order
        </Link>{" "}
        with its number and your mobile number, or message us on WhatsApp.
      </p>
      <ContactWhatsApp />
    </div>
  );
}
