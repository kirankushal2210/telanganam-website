"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { EVENT_PAGES, SHOP_SECTIONS } from "@/data/sections";

const LINK =
  "control-transition text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)]";

// Grouped columns, like most calm D2C sites: Shop · Events · Help · About
const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Shop",
    links: [
      ...SHOP_SECTIONS.map((s) => ({ href: s.href, label: s.label })),
      { href: "/shop", label: "All products" },
    ],
  },
  {
    title: "Events",
    links: EVENT_PAGES.map((p) => ({ href: p.href, label: p.label })),
  },
  {
    title: "Help",
    links: [
      { href: "/track", label: "Track your order" },
      { href: "/faq", label: "Freshness & care FAQ" },
      { href: "/cart", label: "Shopping bag" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
  {
    title: "About",
    links: [{ href: "/about", label: "Our family story" }],
  },
];

export function SiteFooter() {
  const { dispatchWhatsApp } = useCart();

  return (
    <footer className="mt-20 lg:mt-28 border-t border-[var(--border)] bg-[var(--surface-subtle)]">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-12 grid grid-cols-2 md:grid-cols-12 gap-x-6 gap-y-10">
        <div className="col-span-2 md:col-span-4">
          <span aria-hidden="true" className="logo-mark h-10" />
          <p className="mt-4 max-w-xs text-sm text-[var(--text-muted)] leading-relaxed">
            Everything Telangana, in one place. From the makers of Pakka Telangana and Telangana Dhaba.
          </p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">{SITE_CONFIG.location}</p>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title} className="md:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              {col.title}
            </h2>
            <ul className="mt-3 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={LINK}>
                    {l.label}
                  </Link>
                </li>
              ))}
              {col.title === "About" ? (
                <>
                  <li>
                    <button type="button" onClick={() => dispatchWhatsApp("Namaste Telanganam.")} className={`${LINK} cursor-pointer`}>
                      WhatsApp us
                    </button>
                  </li>
                  {SITE_CONFIG.phone ? (
                    <li><a href={`tel:${SITE_CONFIG.phone}`} className={LINK}>Call {SITE_CONFIG.phone}</a></li>
                  ) : null}
                  {SITE_CONFIG.instagram ? (
                    <li><a href={SITE_CONFIG.instagram} target="_blank" rel="noopener noreferrer" className={LINK}>Instagram</a></li>
                  ) : null}
                  <li>
                    <a href="https://www.pakkatelangana.in" target="_blank" rel="noopener noreferrer" className={LINK}>
                      pakkatelangana.in
                    </a>
                  </li>
                </>
              ) : null}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-6 border-t border-[var(--border)] flex flex-col sm:flex-row sm:justify-between gap-1 text-xs text-[var(--text-muted)]">
        <p>© 2026 {SITE_CONFIG.brandName}, a Pakka Telangana family company</p>
        {SITE_CONFIG.illustrativePhotos ? <p>Photos are illustrative until studio photography is ready</p> : null}
      </div>
    </footer>
  );
}
