import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/data/config";
import { ArrowIcon } from "@/components/brand/Icons";
import { CollectionHeader } from "@/components/shop/CollectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { H2, LINK, P, UL } from "@/components/legal/PolicyPage";
import { ContactWhatsApp } from "@/components/legal/ContactWhatsApp";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact us",
  description:
    "Contact Telangaanam about an order, a catering or festival enquiry, or anything else: WhatsApp, phone, email and our Hyderabad locations.",
};

// The three things people most often come here for
const TASKS = [
  { href: "/track", title: "Track an order", body: "See its status, cancel it before it ships, or request a handloom return.", cta: "Track your order" },
  { href: "/book", title: "Plan an event", body: "Catering, festivals and folk artists. Tell us the date and guest count and our team will call you.", cta: "Send an enquiry" },
  { href: "/faq", title: "Freshness and care", body: "How long masalas and pindi vantalu keep, and how to look after a handloom.", cta: "Read the answers" },
];

export default function ContactPage() {
  const { legal, policies } = SITE_CONFIG;
  const officer = legal.grievanceOfficer;
  return (
    <>
      <CollectionHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "Contact us" }]}
        title="Contact us"
        description={
        SITE_CONFIG.whatsapp ? (
          <>
            The quickest way to reach us is WhatsApp. For an order, keep your order number handy; for catering, festivals
            or artists, <Link href="/book" className={LINK}>send an enquiry</Link> with the date and guest count.
          </>
        ) : (
          // CN-1 while the WhatsApp number is blank: the routes that work today
          <>
            To follow an order, use <Link href="/track" className={LINK}>Track your order</Link> with your order number.
            For events, bulk orders or a price question, <Link href="/book" className={LINK}>send an enquiry</Link> and
            our team will call you on the number you give.
          </>
        )
        }
      >
        <ContactWhatsApp />
      </CollectionHeader>

      <div className="container-page pt-8 pb-[var(--section-y)] lg:pt-12">
        <h2 className="sr-only">What do you need?</h2>
        <Reveal as="ul" className="grid gap-4 md:grid-cols-3 lg:gap-6">
          {TASKS.map((t) => (
            <li key={t.href} className="raise-card surface-card flex">
              <Link href={t.href} className="group flex flex-1 flex-col p-5 focus-visible:outline-offset-[-3px] sm:p-6">
                <h3 className="type-panel">{t.title}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-normal text-[var(--text-muted)]">{t.body}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--accent-text)]">
                  {t.cta}
                  <ArrowIcon className="go-arrow" />
                </span>
              </Link>
            </li>
          ))}
        </Reveal>

        <div className="mt-4 grid gap-x-12 lg:grid-cols-2">
          <section>
      <h2 className={H2}>Reach us</h2>
      <ul className={UL}>
        {SITE_CONFIG.whatsapp ? <li>WhatsApp: {`+${SITE_CONFIG.whatsapp}`}</li> : null}
        {SITE_CONFIG.phone ? (
          <li>Phone: <a href={`tel:${SITE_CONFIG.phone}`} className={LINK}>{SITE_CONFIG.phone}</a></li>
        ) : null}
        {SITE_CONFIG.email ? (
          <li>Email: <a href={`mailto:${SITE_CONFIG.email}`} className={LINK}>{SITE_CONFIG.email}</a></li>
        ) : null}
        {policies.supportHours ? <li>Hours: {policies.supportHours}</li> : null}
        <li>Our kitchens: {SITE_CONFIG.location}</li>
      </ul>

          </section>
          <section>
      <h2 className={H2}>Our policies</h2>
      <ul className={UL}>
        <li><Link href="/shipping-policy" className={LINK}>Shipping and delivery</Link></li>
        <li><Link href="/refund-policy" className={LINK}>Refunds and cancellations</Link></li>
        <li><Link href="/terms" className={LINK}>Terms and conditions</Link></li>
        <li><Link href="/privacy" className={LINK}>Privacy policy</Link></li>
      </ul>
          </section>

          {legal.name || legal.registeredAddress ? (
        <section>
          <h2 className={H2}>Business details</h2>
          <ul className={UL}>
            {legal.name ? <li>Business name: {legal.name}</li> : null}
            {legal.registeredAddress ? <li>Registered address: {legal.registeredAddress}</li> : null}
          </ul>
        </section>
      ) : null}

      {officer.name ? (
        <section>
          <h2 className={H2}>Grievance officer</h2>
          <p className={P}>For complaints about an order or about your personal data:</p>
          <ul className={`${UL} mt-2`}>
            <li>Name: {officer.name}{officer.designation ? `, ${officer.designation}` : null}</li>
            {officer.email ? <li>Email: {officer.email}</li> : null}
            {officer.phone ? <li>Phone: {officer.phone}</li> : null}
          </ul>
        </section>
      ) : null}
        </div>
      </div>
    </>
  );
}
