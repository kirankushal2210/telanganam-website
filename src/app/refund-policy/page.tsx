import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/data/config";
import { internationalEnabled } from "@/lib/international";
import { H2, LINK, P, PolicyPage, UL } from "@/components/legal/PolicyPage";

export const metadata: Metadata = {
  alternates: { canonical: "/refund-policy" },
  title: "Refund and cancellation policy",
  description:
    "How to cancel a Telangaanam order, which items can be returned, and how refunds are paid.",
};

export default function RefundPolicyPage() {
  const { policies, returnWindowDays, paymentWindowHours } = SITE_CONFIG;
  // Not stated until the owner confirms the number of days
  const returnWindow = policies.returnWindowConfirmed ? `, within ${returnWindowDays} days of delivery` : "";
  return (
    <PolicyPage
      title="Refunds and cancellations"
      lastUpdated={policies.lastUpdated}
      intro={<p>How to cancel an order, what can be returned, and how refunds work.</p>}
    >
      <h2 className={H2}>Cancelling an order</h2>
      <ul className={UL}>
        <li>
          You can cancel any time before your order ships, on <Link href="/track" className={LINK}>Track your order</Link>{" "}
          (order number and mobile number) or by messaging us.
        </li>
        <li>Once an order has shipped it can&apos;t be cancelled; handlooms can still be returned as below.</li>
        <li>If our team sent you a payment link and it isn&apos;t paid within {paymentWindowHours} hours, the order is cancelled, at no cost to you.</li>
        <li>If we cancel an order (for example, an item is out of stock), anything you paid for it is refunded in full.</li>
      </ul>

      <h2 className={H2}>Returns</h2>
      <ul className={UL}>
        <li>
          <strong className="text-[var(--text-primary)]">Handlooms</strong> (sarees, dupattas, fabric) can be returned
          unused, with their tags and packing{returnWindow}. Request it on{" "}
          <Link href="/track" className={LINK}>Track your order</Link>; our team approves the request and arranges pickup.
        </li>
        <li>
          <strong className="text-[var(--text-primary)]">Food</strong> (masalas, pindi vantalu) and{" "}
          <strong className="text-[var(--text-primary)]">gift boxes</strong> can&apos;t be returned, for hygiene and
          freshness, except when they arrive damaged or wrong (see below).
        </li>
        <li>
          Damaged or wrong items: see{" "}
          <Link href="/shipping-policy" className={LINK}>shipping and delivery</Link> for how to report them.
        </li>
        {internationalEnabled() ? (
          <li>
            <strong className="text-[var(--text-primary)]">Orders outside India:</strong> a handloom can be returned within
            the same window, but the customer arranges and pays for the return shipping to Hyderabad; delivery charges,
            import duties and customs fees are not refunded. Food can&apos;t be returned.
          </li>
        ) : null}
      </ul>

      <h2 className={H2}>Refunds</h2>
      <ul className={UL}>
        <li>Refunds go back to the account you paid from.</li>
        <li>A cancelled paid order is refunded after cancellation; a returned handloom is refunded once we receive and check it.</li>
        {policies.refundTime ? <li>Refund time: {policies.refundTime}.</li> : null}
      </ul>

      <h2 className={H2}>Catering, festivals and artists</h2>
      <p className={P}>
        {policies.eventCancellation
          ? `Cancellation terms for confirmed event bookings: ${policies.eventCancellation}.`
          : "Please ask us for the cancellation terms before you confirm a booking."}
      </p>
    </PolicyPage>
  );
}
