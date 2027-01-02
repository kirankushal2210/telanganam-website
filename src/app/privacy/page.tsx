import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/data/config";
import { H2, LINK, P, PolicyPage, UL } from "@/components/legal/PolicyPage";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy policy",
  description:
    "How Telangaanam collects, uses, stores and protects your personal data, and the rights you have under India's Digital Personal Data Protection Act, 2023.",
};

export default function PrivacyPage() {
  const { legal, privacy } = SITE_CONFIG;
  const officer = legal.grievanceOfficer;
  return (
    <PolicyPage
      title="Privacy policy"
      lastUpdated={privacy.lastUpdated}
      intro={
        <p>
          This policy explains what personal data Telangaanam collects when you shop with us or send an enquiry, why we
          collect it, who we share it with, how long we keep it and the rights you have. It follows India&apos;s Digital
          Personal Data Protection Act, 2023 and the Digital Personal Data Protection Rules, 2025.
        </p>
      }
    >
      <h2 className={H2}>Who we are</h2>
      <p className={P}>
        {legal.name && legal.registeredAddress
          ? `Telangaanam is run by ${legal.name}${legal.type ? `, a ${legal.type}` : ""}, registered at ${legal.registeredAddress}.`
          : "Telangaanam is a Pakka Telangana family company."}{" "}
        We sell Telangana masalas, pindi vantalu,
        handlooms and gift boxes, and arrange catering, festivals and folk artists, from {SITE_CONFIG.location}. For
        this data we are the &ldquo;data fiduciary&rdquo;: we decide how it is used.
      </p>

      <h2 className={H2}>What we collect</h2>
      <ul className={UL}>
        <li><b>When you order:</b> your name, mobile number, email (optional), delivery address, area, city, state and PIN code, gift or packing notes, and what you ordered.</li>
        <li><b>When you send an enquiry:</b> your name, phone number, the service, date and time, number of guests (veg and non-veg), area, serving style, dishes you picked and any notes.</li>
        <li><b>Payments:</b> when you pay online, your card and UPI details go straight to our payment provider; we never see or store them. If you start an online payment and don&apos;t finish it, we keep the delivery details you entered so that a late payment can be matched to your order.</li>
        <li><b>Your bag:</b> the items in your bag are saved in your own browser so they are still there when you come back.</li>
        <li><b>Visits:</b> our hosting provider keeps basic technical logs (such as IP address and browser type) to run and protect the site. When we switch on Google Analytics, it counts visits and pages viewed.</li>
      </ul>
      <p className={`${P} mt-3`}>We do not collect more than we need. Fields marked optional can be left blank.</p>

      <h2 className={H2}>Why we use it</h2>
      <ul className={UL}>
        <li>To take, pack, deliver and track your order, and to contact you about it on WhatsApp, phone or email.</li>
        <li>To reply to your catering, festival or artist enquiry and send you a quote.</li>
        <li>To handle cancellations, returns, refunds and complaints.</li>
        <li>To keep the tax and accounting records the law requires, including GST records.</li>
        <li>To keep the site working and secure, and to understand which pages are useful.</li>
        <li>
          <b>Offers, only if you ask for them.</b> We send offers and new-product messages only if you tick &ldquo;Send me offers&rdquo; at
          checkout or on the enquiry form, or give us your email address to join our list or get a welcome offer. The box is never ticked for you, and order updates are sent whether or not you tick it.
        </li>
      </ul>

      <h2 className={H2}>Who we share it with</h2>
      <p className={P}>
        We never sell your data, and we do not share it with our sister brands Pakka Telangana or Telangana Dhaba. We share
        only what each service needs to do its job for us:
      </p>
      <ul className={`${UL} mt-3`}>
        <li><b>India Post&apos;s PIN code directory:</b> only the 6-digit PIN you type, to fill in your city and state.</li>
        <li><b>Couriers and delivery partners:</b> name, phone and address, to deliver your order. For an order outside India, the international courier and the customs authorities of both countries also receive the parcel&apos;s declared contents and value.</li>
        <li><b>Payment provider:</b> what is needed to take a payment or send a refund, once online payment starts.</li>
        <li><b>Website hosting and database:</b> the services that run this site and store orders and enquiries.</li>
        <li><b>Email service:</b> your email address, to send order and enquiry emails, once these start. When you order, cancel, ask for a return or send an enquiry, it also carries an alert to our own team with your name, mobile number, area and what you asked for.</li>
        <li><b>Google Analytics:</b> visit statistics, once switched on. We do not use advertising trackers.</li>
        <li><b>Government and courts:</b> when the law requires it, for example tax authorities.</li>
      </ul>
      <p className={`${P} mt-3`}>
        Some of these providers may process data on servers outside India. We use only providers that protect it, and
        we will not send it to any country the Government of India restricts.
      </p>

      <h2 className={H2}>How long we keep it</h2>
      <ul className={UL}>
        <li><b>Orders:</b> {privacy.orderRecordYears} years after the order, because GST and accounting law require us to keep invoices and records.</li>
        <li><b>Enquiries that did not become a booking:</b> {privacy.enquiryYears} year{privacy.enquiryYears === 1 ? "" : "s"}, then deleted.</li>
        <li><b>Offers:</b> until you ask us to stop.</li>
        <li><b>Your bag:</b> in your browser until you place the order or clear it.</li>
      </ul>

      <h2 className={H2}>Cookies and your browser</h2>
      <p className={P}>
        We save your bag in your browser&apos;s local storage so it is not lost. We do not use advertising cookies or
        trackers. When Google Analytics is switched on, we ask first: a notice offers Accept or Decline, nothing from Google loads
        until you accept, and you can change your choice any time from &ldquo;Cookie settings&rdquo; in the footer. When
        accepted, Google Analytics sets cookies and sends anonymised usage data (pages visited, device type, rough
        location) to Google.
      </p>

      <h2 className={H2}>Your rights</h2>
      <p className={P}>Under the Digital Personal Data Protection Act, 2023 you can:</p>
      <ul className={`${UL} mt-3`}>
        <li>Ask what personal data we hold about you and who we have shared it with.</li>
        <li>Ask us to correct, complete or update it.</li>
        <li>Ask us to delete it, unless the law requires us to keep it (for example GST records).</li>
        <li>Withdraw your consent to offers at any time, as easily as you gave it: reply STOP on WhatsApp or write to us.</li>
        <li>Name another person to use these rights for you if you die or cannot act.</li>
        <li>Raise a complaint with us, and then with the Data Protection Board of India if you are not satisfied.</li>
      </ul>

      <h2 className={H2}>Keeping it safe</h2>
      <p className={P}>
        The site uses an encrypted connection (HTTPS), only our team can open the order and enquiry records, and payment
        details never reach us. If a breach affects your data, we will tell you and the Data Protection Board of India as the
        law requires.
      </p>

      <h2 className={H2}>Children</h2>
      <p className={P}>
        You must be {privacy.minimumAge} or older to order or send an enquiry. We do not knowingly collect data from
        anyone younger; if you think we have, contact us and we will delete it.
      </p>

      <h2 className={H2}>Contact and grievance officer</h2>
      <p className={P}>
        For any privacy question, request or complaint, write to us through{" "}
        <Link href="/contact" className={LINK}>Contact us</Link>
        {officer.name ? " or contact our grievance officer" : ""}. We acknowledge every complaint within 48 hours and
        resolve it within one month.
      </p>
      {officer.name ? (
        <ul className={`${UL} mt-3`}>
          <li>Name: {officer.name}{officer.designation ? `, ${officer.designation}` : null}</li>
          {officer.email ? <li>Email: <a className={LINK} href={`mailto:${officer.email}`}>{officer.email}</a></li> : null}
          {officer.phone ? <li>Phone: {officer.phone}</li> : null}
          {legal.registeredAddress ? <li>Address: {legal.registeredAddress}</li> : null}
        </ul>
      ) : null}

      <h2 className={H2}>Changes to this policy</h2>
      <p className={P}>
        We will update this page when our practices change, for example when online payment or customer accounts start,
        and change the date at the top. Big changes will also be shown on the site.
      </p>
    </PolicyPage>
  );
}
