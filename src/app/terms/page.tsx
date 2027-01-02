import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/data/config";
import { H2, LINK, P, PolicyPage, UL } from "@/components/legal/PolicyPage";

export const metadata: Metadata = {
  alternates: { canonical: "/terms" },
  title: "Terms and conditions",
  description:
    "The terms for buying from Telangaanam: orders, prices, payment, delivery, cancellations, returns and event enquiries.",
};

export default function TermsPage() {
  const { legal, policies, maxQtyPerLine, paymentWindowHours, privacy } = SITE_CONFIG;
  return (
    <PolicyPage
      title="Terms and conditions"
      lastUpdated={policies.lastUpdated}
      intro={
        <p>
          These terms apply when you use this website or buy from Telangaanam.{" "}
          {legal.name && legal.registeredAddress
            ? `Telangaanam is run by ${legal.name}${legal.type ? `, a ${legal.type}` : ""}, registered at ${legal.registeredAddress}.`
            : `Telangaanam is a Pakka Telangana family company, based at ${SITE_CONFIG.location}.`}{" "}
          By placing an order or sending an
          enquiry you agree to these terms.
        </p>
      }
    >
      <h2 className={H2}>Using this website</h2>
      <ul className={UL}>
        <li>You must be at least {privacy.minimumAge} years old to place an order or send an enquiry.</li>
        <li>Please give correct contact and delivery details; we use them only as our <Link href="/privacy" className={LINK}>privacy policy</Link> describes.</li>
        <li>
          {SITE_CONFIG.illustrativePhotos
            ? "Some product and event photographs are illustrative and will be replaced with our own photography. The product description, size and price are what you are buying."
            : "Photographs show the product; handwoven and handmade items vary slightly from piece to piece."}
        </li>
      </ul>

      <h2 className={H2}>Prices</h2>
      <ul className={UL}>
        <li>Prices are in Indian rupees and include GST. The delivery charge for your PIN code is shown at checkout before you order.</li>
        <li>The price you pay is the one shown at checkout. If a price changes while your bag is open, checkout shows the new price before you can order.</li>
      </ul>

      <h2 className={H2}>Orders and payment</h2>
      <ul className={UL}>
        <li>An order is placed once your online payment is received, or once you choose cash on delivery and confirm it.</li>
        <li>
          Checkout shows the ways you can pay: online by UPI, debit card, credit card or net banking when online payment
          is switched on, and cash on delivery within India. With cash on delivery, please have the order total ready
          when the parcel arrives. If our team sends you a payment link instead, please pay within {paymentWindowHours} hours
          or the order is cancelled.
        </li>
        <li>
          One order can include up to {maxQtyPerLine} of each size. For larger quantities, weddings or corporate gifting,
          please <Link href="/book" className={LINK}>send an enquiry</Link> for a bulk quote.
        </li>
        <li>
          One coupon can be used per order. First-order codes can be used once per mobile number. Coupons have no cash
          value, and a coupon&apos;s minimum order is counted on the items, before delivery.
        </li>
        <li>We may decline or cancel an order, for example if an item is out of stock or a price was shown in error; anything you have paid for it is refunded in full.</li>
      </ul>

      <h2 className={H2}>Delivery, cancellations and returns</h2>
      <p className={P}>
        Delivery is covered in our <Link href="/shipping-policy" className={LINK}>shipping and delivery policy</Link>,
        and cancellations, returns and refunds in our{" "}
        <Link href="/refund-policy" className={LINK}>refund and cancellation policy</Link>.
      </p>

      <h2 className={H2}>Catering, festivals and artists</h2>
      <p className={P}>
        An event enquiry is a request for a quote, not a booking. A booking is confirmed only when our team agrees the
        date, menu or programme, guest count and price with you in writing.{" "}
        {policies.eventCancellation
          ? `Cancellation terms for confirmed bookings: ${policies.eventCancellation}.`
          : "Please ask us for the cancellation terms before you confirm."}
      </p>

      <h2 className={H2}>Our responsibility</h2>
      <p className={P}>
        We take care to describe our products accurately and pack them well. If something goes wrong with an order, our
        responsibility is limited to the value of that order. Nothing in these terms limits your rights under India&apos;s
        Consumer Protection Act, 2019.
      </p>

      <h2 className={H2}>Disputes</h2>
      <p className={P}>
        Please contact us first so we can put things right. These terms are governed by the laws of
        India{legal.jurisdiction ? `, and disputes are subject to ${legal.jurisdiction}` : ""}.
      </p>

      <h2 className={H2}>Questions</h2>
      <p className={P}>
        <Link href="/contact" className={LINK}>Contact us</Link> with any question about these terms.
      </p>
    </PolicyPage>
  );
}
