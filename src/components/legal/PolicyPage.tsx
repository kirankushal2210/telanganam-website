import React from "react";
import Link from "next/link";
import { CollectionHeader } from "@/components/shop/CollectionHeader";

/* Shared layout for Contact and the policy pages (Terms, Shipping, Refund
   and cancellation, Privacy): a 760px column, text capped at --measure
   (audit #21), h2 in DM Sans 20px. A detail the business hasn't given yet is
   left out of the sentence, never guessed; Admin > Dashboard lists what is
   still missing. */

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
    <>
      <CollectionHeader
        crumbs={[{ href: "/", label: "Home" }, { label: title }]}
        title={title}
        description={lastUpdated ? `Last updated ${lastUpdated}` : undefined}
      />
      <div className="container-page">
      <article className="max-w-[760px] pt-8 pb-[var(--section-y)] lg:pt-10 [&_strong]:text-[var(--text-primary)] [&_b]:text-[var(--text-primary)]">
        <div className={P}>{intro}</div>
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
    </>
  );
}
