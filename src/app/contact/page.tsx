import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/data/config";
import { Fill, H2, LINK, P, PolicyPage, UL } from "@/components/legal/PolicyPage";
import { ContactWhatsApp } from "@/components/legal/ContactWhatsApp";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact us",
  description:
    "Contact Telangaanam about an order, a catering or festival enquiry, or anything else: WhatsApp, phone, email and our Hyderabad locations.",
};

export default function ContactPage() {
  const { legal, policies } = SITE_CONFIG;
  const officer = legal.grievanceOfficer;
  return (
    <PolicyPage
      title="Contact us"
      intro={
        SITE_CONFIG.whatsapp ? (
          <p>
            The quickest way to reach us is WhatsApp. For an order, keep your order number handy; for catering, festivals
            or artists, <Link href="/book" className={LINK}>send an enquiry</Link> with the date and guest count.
          </p>
        ) : (
          // CN-1 while the WhatsApp number is blank: the routes that work today
          <p>
            To follow an order, use <Link href="/track" className={LINK}>Track your order</Link> with your order number.
            For events, bulk orders or a price question, <Link href="/book" className={LINK}>send an enquiry</Link> and
            our team will call you on the number you give.
          </p>
        )
      }
    >
      <div className="mt-6">
        <ContactWhatsApp />
      </div>

      <h2 className={H2}>Reach us</h2>
      <ul className={UL}>
        <li>
          {/* CN-4 */}
          WhatsApp: {SITE_CONFIG.whatsapp ? `+${SITE_CONFIG.whatsapp}` : <Fill value="" label="WhatsApp number" />}
        </li>
        <li>
          Phone:{" "}
          {SITE_CONFIG.phone ? (
            <a href={`tel:${SITE_CONFIG.phone}`} className={LINK}>{SITE_CONFIG.phone}</a>
          ) : (
            <Fill value="" label="Phone number" />
          )}
        </li>
        <li>
          Email:{" "}
          {SITE_CONFIG.email ? (
            <a href={`mailto:${SITE_CONFIG.email}`} className={LINK}>{SITE_CONFIG.email}</a>
          ) : (
            <Fill value="" label="Support email" />
          )}
        </li>
        <li>
          Hours: <Fill value={policies.supportHours} label="Support hours" />
        </li>
        <li>Our kitchens: {SITE_CONFIG.location}</li>
      </ul>

      <h2 className={H2}>Your order</h2>
      <ul className={UL}>
        <li><Link href="/track" className={LINK}>Track your order</Link>, cancel it before it ships, or request a handloom return.</li>
        <li><Link href="/faq" className={LINK}>Freshness and care FAQ</Link></li>
      </ul>

      <h2 className={H2}>Business details</h2>
      <ul className={UL}>
        <li>Business name: <Fill value={legal.name} label="Legal business name" /></li>
        <li>Registered address: <Fill value={legal.registeredAddress} label="Registered address" /></li>
      </ul>

      <h2 className={H2}>Grievance officer</h2>
      <p className={P}>For complaints about an order or about your personal data:</p>
      <ul className={`${UL} mt-2`}>
        <li>Name: <Fill value={officer.name} label="Name" />{officer.designation ? `, ${officer.designation}` : null}</li>
        <li>Email: <Fill value={officer.email} label="Email" /></li>
        <li>Phone: <Fill value={officer.phone} label="Phone" /></li>
      </ul>
    </PolicyPage>
  );
}
