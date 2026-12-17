import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/data/config";
import { formatInr } from "@/lib/format";
import { COUNTRIES, internationalEnabled } from "@/lib/international";
import { Fill, H2, LINK, P, PolicyPage, UL } from "@/components/legal/PolicyPage";

export const metadata: Metadata = {
  alternates: { canonical: "/shipping-policy" },
  title: "Shipping and delivery policy",
  description:
    "Where Telangaanam delivers, delivery charges for Hyderabad, the rest of India and selected countries, dispatch, tracking and what to do if a parcel arrives damaged.",
};

export default function ShippingPolicyPage() {
  const c = SITE_CONFIG;
  const { policies } = c;
  const intl = c.international;
  return (
    <PolicyPage
      title="Shipping and delivery"
      lastUpdated={policies.lastUpdated}
      intro={
        <p>
          We deliver masalas, pindi vantalu, handlooms and gift boxes across India from Hyderabad
          {internationalEnabled() ? ", and masalas, savoury pindi vantalu and handlooms to selected countries" : ""}.
        </p>
      }
    >
      <h2 className={H2}>Delivery charges</h2>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[15px]">
          <thead>
            <tr className="border-b border-[var(--border-strong)] text-left">
              <th scope="col" className="py-2 pr-4 font-semibold text-[var(--text-primary)]">Where</th>
              <th scope="col" className="py-2 pr-4 font-semibold text-[var(--text-primary)]">Charge</th>
              <th scope="col" className="py-2 font-semibold text-[var(--text-primary)]">Free delivery</th>
            </tr>
          </thead>
          <tbody className="text-[var(--text-muted)]">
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

      {internationalEnabled() ? (
        <>
          <h2 className={H2}>Outside India</h2>
          <ul className={UL}>
            <li>
              We currently take orders from {COUNTRIES.map((x) => x.name).join(", ")}. Choose your country at checkout. For
              another country, message us on WhatsApp first.
            </li>
            <li>
              Delivery charge:{" "}
              {intl.shipping === null
                ? "it depends on the parcel's weight and destination, so our team confirms it with you on WhatsApp before dispatch. It is not part of the checkout total, and nothing is dispatched until you agree to it."
                : `${formatInr(intl.shipping)} per order, shown at checkout.`}
            </li>
            <li>
              Masalas, savoury pindi vantalu (sakinalu, chekkalu, murukulu) and handlooms travel well and can be sent abroad.
              Fresh sweets, and gift boxes that hold them, are delivered within India only.
            </li>
            <li>
              Prices are in Indian rupees and are charged in rupees; the amounts shown in other currencies are a guide
              only, and your bank sets the rate. Exports carry no GST.
            </li>
            <li>
              Import duties, customs charges or taxes in the destination country, if any, are paid by the receiver. The
              parcel carries a customs declaration of its contents and value.
            </li>
            <li>
              Please check that food items may be imported into your country; some countries restrict spices or
              home-made foods, and a parcel held or returned by customs is not refunded for its delivery charge.
            </li>
          </ul>
        </>
      ) : null}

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
