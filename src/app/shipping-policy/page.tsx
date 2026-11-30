import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/data/config";
import { formatInr } from "@/lib/format";
import { Fill, H2, LINK, P, PolicyPage, UL } from "@/components/legal/PolicyPage";

export const metadata: Metadata = {
  alternates: { canonical: "/shipping-policy" },
  title: "Shipping and delivery policy",
  description:
    "Where Telanganam delivers, delivery charges for Hyderabad and the rest of India, dispatch, tracking and what to do if a parcel arrives damaged.",
};

export default function ShippingPolicyPage() {
  const c = SITE_CONFIG;
  const { policies } = c;
  return (
    <PolicyPage
      title="Shipping and delivery"
      lastUpdated={policies.lastUpdated}
      intro={<p>We deliver masalas, pindi vantalu, handlooms and gift boxes across India from Hyderabad.</p>}
    >
      <h2 className={H2}>Delivery charges</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-strong)] text-left">
              <th scope="col" className="py-2 pr-4 font-semibold text-[var(--text-primary)]">Where</th>
              <th scope="col" className="py-2 pr-4 font-semibold text-[var(--text-primary)]">Charge</th>
              <th scope="col" className="py-2 font-semibold text-[var(--text-primary)]">Free delivery</th>
            </tr>
          </thead>
          <tbody className="text-[var(--text-secondary)]">
            <tr className="border-b border-[var(--border)]">
              <td className="py-2.5 pr-4">Hyderabad city (PIN codes 500001 to 500100)</td>
              <td className="py-2.5 pr-4 tabular-nums">{formatInr(c.standardDeliveryHyderabad)}</td>
              <td className="py-2.5 tabular-nums">On orders of {formatInr(c.freeDeliveryThresholdHyderabad)} or more</td>
            </tr>
            <tr className="border-b border-[var(--border)]">
              <td className="py-2.5 pr-4">Rest of India (including Hyderabad suburbs)</td>
              <td className="py-2.5 pr-4 tabular-nums">{formatInr(c.standardDeliveryIndia)}</td>
              <td className="py-2.5 tabular-nums">On orders of {formatInr(c.freeDeliveryThresholdIndia)} or more</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className={`${P} mt-3`}>
        The order value for free delivery is counted after any coupon. Checkout shows the exact charge for your PIN code
        before you order.
      </p>

      <h2 className={H2}>Dispatch</h2>
      <ul className={UL}>
        <li>Orders are packed and dispatched after payment is received.</li>
        <li>
          Dispatch time: <Fill value={policies.dispatchTime} label="Dispatch time" />. Delivery time depends on the
          courier and your location; we don&apos;t promise a delivery date.
        </li>
        <li>Food is packed in sealed food-grade packs, with the batch and best-before date on the product page and the order.</li>
      </ul>

      <h2 className={H2}>Tracking</h2>
      <p className={P}>
        Once your order ships, the courier name and tracking (AWB) number appear on{" "}
        <Link href="/track" className={LINK}>Track your order</Link>. You need your order number and the mobile number
        you ordered with.
      </p>

      <h2 className={H2}>Address and delivery attempts</h2>
      <ul className={UL}>
        <li>Please check your address, PIN code and mobile number at checkout; the courier calls this number.</li>
        <li>If a parcel comes back because the address was wrong or nobody could receive it, we will contact you to arrange delivery again.</li>
      </ul>

      <h2 className={H2}>Damaged or wrong items</h2>
      <p className={P}>
        If a parcel arrives damaged or with the wrong item, please send us photos of the parcel and the item{" "}
        <Fill value={policies.damageReportWindow} label="Time limit for reporting damage" /> on WhatsApp or through{" "}
        <Link href="/contact" className={LINK}>Contact us</Link>, so we can look into it. See also our{" "}
        <Link href="/refund-policy" className={LINK}>refund and cancellation policy</Link>.
      </p>
    </PolicyPage>
  );
}
