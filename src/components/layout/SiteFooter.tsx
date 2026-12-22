"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import { CookieSettingsLink } from "@/components/layout/ConsentBanner";
import { CurrencyPicker } from "@/components/shop/ApproxPrice";
import { FAMILY_BRANDS } from "@/data/services";
import { CATEGORY_GROUPS } from "@/data/sections";
import { MessageIcon } from "@/components/brand/Icons";

// Every footer link is at least 44px tall, at every width (Fitts)
const LINK =
  "inline-flex items-center gap-2 min-h-11 text-[15px] leading-snug text-[var(--on-forest-muted)] hover:text-[var(--on-forest)] underline-offset-4 hover:underline";

// Dark brown footer (.site-footer in globals.css) with warm off-white text;
// real links only.
// Category columns follow CATEGORY_GROUPS: Events, then the shop groups.
const [EVENTS, ...SHOP] = CATEGORY_GROUPS;
const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: EVENTS.label,
    links: [
      { href: EVENTS.href, label: "All events" },
      ...EVENTS.children,
      { href: "/book", label: "Send an enquiry" },
    ],
  },
  {
    title: "Shop",
    links: [
      ...SHOP.flatMap((g) => [{ href: g.href, label: g.label }, ...g.children]),
      { href: "/shop", label: "All products" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/contact", label: "Contact us" },
      { href: "/track", label: "Track your order" },
      { href: "/faq", label: "Questions and answers" },
      { href: "/cart", label: "Your bag" },
      { href: "/wishlist", label: "Wishlist" },
    ],
  },
];

export function SiteFooter() {
  const { dispatchWhatsApp } = useCart();

  return (
    <footer className="site-footer bg-[var(--forest)] text-[var(--on-forest)]">
      {/* Two link columns side by side on phones, so the footer is about
          one screen of links rather than four */}
      <div className="container-page py-12 lg:py-16 grid grid-cols-2 lg:grid-cols-12 gap-x-6 sm:gap-x-8 gap-y-10">
        <div className="col-span-2 lg:col-span-4">
          <span aria-hidden="true" className="logo-mark h-16 [--logo:var(--on-forest)]" />
          <p className="mt-4 max-w-xs text-sm text-[var(--on-forest-muted)] leading-relaxed">
            {SITE_CONFIG.tagline} The original taste and weave of Telangana, from {SITE_CONFIG.location}.
          </p>
          <ul className="mt-5 space-y-1">
            <li>
              <button type="button" onClick={() => dispatchWhatsApp("Namaste Telangaanam.")} className={`${LINK} cursor-pointer`}>
                <MessageIcon className="w-5 h-5" />
                WhatsApp us
              </button>
            </li>
            {SITE_CONFIG.phone ? (
              <li><a href={`tel:${SITE_CONFIG.phone}`} className={LINK}>Call {SITE_CONFIG.phone}</a></li>
            ) : null}
            {SITE_CONFIG.instagram ? (
              <li><a href={SITE_CONFIG.instagram} target="_blank" rel="noopener noreferrer" className={LINK}>Instagram</a></li>
            ) : null}
          </ul>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={`Footer: ${col.title}`} className="lg:col-span-2">
            <h2 className="font-sans text-base font-semibold text-[var(--on-forest)]">
              {col.title}
            </h2>
            <ul className="mt-2">
              {col.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className={LINK}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <nav aria-label="Footer: Our family" className="lg:col-span-2">
          <h2 className="font-sans text-base font-semibold text-[var(--on-forest)]">
            Our family
          </h2>
          <ul className="mt-2">
            <li><Link href="/about" className={LINK}>Our story</Link></li>
            {FAMILY_BRANDS.filter((b) => b.href).map((b) => (
              <li key={b.id}>
                <a href={b.href} target="_blank" rel="noopener noreferrer" className={LINK}>{b.name}</a>
              </li>
            ))}
            {/* Telangana Dhaba has no website: it links to Book an artist, same tab (FT-9) */}
            <li><Link href="/events/artists" className={LINK}>Telangana Dhaba</Link></li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-[rgba(252,250,248,0.16)]">
        <div className="container-page py-8">
          <NewsletterForm />
        </div>
      </div>

      <div className="border-t border-[rgba(252,250,248,0.16)]">
        <div className="container-page py-5 text-sm text-[var(--on-forest-muted)]">
          <div className="flex flex-col gap-x-8 gap-y-2 lg:flex-row lg:items-center lg:justify-between">
            <nav aria-label="Policies" className="flex flex-wrap gap-x-5">
              {[
                ["/terms", "Terms"],
                ["/shipping-policy", "Shipping"],
                ["/refund-policy", "Refunds & cancellations"],
                ["/privacy", "Privacy"],
              ].map(([href, label]) => (
                <Link key={href} href={href} className="inline-flex items-center min-h-11 hover:text-[var(--on-forest)] underline-offset-4 hover:underline">
                  {label}
                </Link>
              ))}
              <CookieSettingsLink className="inline-flex items-center min-h-11 hover:text-[var(--on-forest)] underline-offset-4 hover:underline" />
            </nav>
            <CurrencyPicker className="flex flex-wrap items-center gap-x-3 gap-y-1" />
          </div>
          <div className="mt-3 flex flex-col gap-x-8 gap-y-1 lg:flex-row lg:justify-between">
            <p>
              © 2026 {SITE_CONFIG.brandName}, a Pakka Telangana family company
              {SITE_CONFIG.fssai ? ` · FSSAI Lic. No. ${SITE_CONFIG.fssai}` : null}
            </p>
            {SITE_CONFIG.illustrativePhotos ? (
              <p>Product and event photos are illustrative until our studio photos are ready.</p>
            ) : null}
          </div>
        </div>
      </div>
    </footer>
  );
}
