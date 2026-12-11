import React from "react";
import Link from "next/link";

/* Shared layout for Contact and the policy pages (Terms, Shipping, Refund
   and cancellation, Privacy): a 760px column, text capped at --measure
   (audit #21), h2 in DM Sans 20px. A detail the business hasn't given yet
   shows as a visible gap (CN-2), never a guess. */

export function Fill({ value, label }: { value: string; label: string }) {
  return value ? (
    <>{value}</>
  ) : (
    <span className="rounded-[var(--radius-button)] bg-[var(--accent-tint)] px-1.5 py-px font-medium text-[var(--accent-text)] [box-decoration-break:clone]">
      [{label} to be confirmed]
    </span>
  );
}

export const H2 = "type-panel mt-10 mb-3";
export const P = "max-w-[var(--measure)] text-[17px] leading-[1.65] text-[var(--text-muted)]";
export const UL = "max-w-[var(--measure)] list-disc pl-5 space-y-2 text-[17px] leading-[1.65] text-[var(--text-muted)] marker:text-[var(--text-muted)]";
export const LINK = "text-link font-medium";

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
    <div className="container-page">
      <article className="max-w-[760px] pt-4 pb-[var(--section-y)] sm:pt-6 [&_strong]:text-[var(--text-primary)] [&_b]:text-[var(--text-primary)]">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-1.5 text-sm text-[var(--text-muted)]">
            <li>
              <Link href="/" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-[var(--text-primary)] hover:underline">
                Home
              </Link>
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="inline-flex min-h-11 items-center text-[var(--text-primary)]">
                {title}
              </span>
            </li>
          </ol>
        </nav>
        <h1 className="type-editorial-xl mt-2">{title}</h1>
        {lastUpdated ? <p className="mt-3 text-sm text-[var(--text-muted)]">Last updated {lastUpdated}</p> : null}
        <div className={`${P} mt-6`}>{intro}</div>
        {children}
        <p className="mt-12 max-w-[var(--measure)] text-[15px] leading-[1.8] text-[var(--text-muted)]">
          See also: <Link href="/terms" className={LINK}>Terms and conditions</Link> ·{" "}
          <Link href="/shipping-policy" className={LINK}>Shipping and delivery</Link> ·{" "}
          <Link href="/refund-policy" className={LINK}>Refunds and cancellations</Link> ·{" "}
          <Link href="/privacy" className={LINK}>Privacy policy</Link> ·{" "}
          <Link href="/contact" className={LINK}>Contact us</Link>
        </p>
      </article>
    </div>
  );
}
