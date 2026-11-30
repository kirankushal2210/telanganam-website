import React from "react";
import Link from "next/link";

/* Shared layout for the shop policy pages (Terms, Shipping, Refund and
   cancellation, Contact). A detail the business hasn't given yet shows as a
   visible gap, never a guess. */

export function Fill({ value, label }: { value: string; label: string }) {
  return value ? (
    <>{value}</>
  ) : (
    <span className="rounded bg-[var(--accent-tint)] px-1.5 text-[var(--accent-text)]">[{label} to be confirmed]</span>
  );
}

export const H2 = "font-display text-2xl sm:text-3xl text-[var(--text-primary)] mt-10 mb-3";
export const P = "text-[var(--text-secondary)] leading-relaxed";
export const UL = "list-disc pl-5 space-y-1.5 text-[var(--text-secondary)] leading-relaxed";
export const LINK = "font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]";

export function PolicyPage({
  title,
  lastUpdated,
  intro,
  children,
}: {
  title: string;
  lastUpdated?: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto max-w-[760px] px-4 sm:px-8 pt-6 sm:pt-8 pb-12 sm:pb-16">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--text-muted)]">
          <li>
            <Link href="/" className="hover:text-[var(--text-primary)] hover:underline underline-offset-4">
              Home
            </Link>
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-[var(--text-primary)]">
              {title}
            </span>
          </li>
        </ol>
      </nav>
      <h1 className="mt-4 font-display text-4xl sm:text-5xl text-[var(--text-primary)]">{title}</h1>
      {lastUpdated ? <p className="mt-3 text-sm text-[var(--text-muted)]">Last updated {lastUpdated}</p> : null}
      <div className={`${P} mt-6`}>{intro}</div>
      {children}
      <p className={`${P} mt-12 text-sm`}>
        See also: <Link href="/terms" className={LINK}>Terms and conditions</Link> ·{" "}
        <Link href="/shipping-policy" className={LINK}>Shipping and delivery</Link> ·{" "}
        <Link href="/refund-policy" className={LINK}>Refunds and cancellations</Link> ·{" "}
        <Link href="/privacy" className={LINK}>Privacy policy</Link> ·{" "}
        <Link href="/contact" className={LINK}>Contact us</Link>
      </p>
    </article>
  );
}
