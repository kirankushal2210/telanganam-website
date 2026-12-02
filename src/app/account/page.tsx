import React, { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { supabasePublicConfig } from "@/lib/supabase/env";
import { currentUser } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/account/SignOutButton";
import { MyOrders } from "@/components/account/MyOrders";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-12 sm:py-16 space-y-8">
      <Suspense fallback={<p className="text-sm text-[var(--text-muted)]">Loading your account…</p>}>
        <Account />
      </Suspense>
    </div>
  );
}

// Reads the session cookie, so it renders per request inside the Suspense
async function Account() {
  const config = supabasePublicConfig();
  const user = await currentUser();
  if (!config || !user) redirect("/account/login");

  const LINK = "font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]";
  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[var(--text-primary)]">Your account</h1>
          <p className="mt-2 text-[var(--text-muted)]">Signed in as {user.email}</p>
        </div>
        <SignOutButton config={config} />
      </header>

      <section className="rounded-xl surface-card p-6 max-w-[860px]">
        <h2 className="font-medium text-[var(--text-primary)]">Your orders</h2>
        <MyOrders email={user.email ?? ""} />
      </section>

      <section className="rounded-xl surface-card p-6 max-w-[860px]">
        <h2 className="font-medium text-[var(--text-primary)]">Help</h2>
        <ul className="mt-1 space-y-1 text-sm text-[var(--text-muted)]">
          <li><Link href="/track" className={LINK}>Track an order</Link></li>
          <li><Link href="/faq" className={LINK}>Freshness and handloom care</Link></li>
          <li><Link href="/contact" className={LINK}>Contact us</Link></li>
        </ul>
      </section>
    </>
  );
}
