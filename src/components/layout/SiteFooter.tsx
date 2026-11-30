"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { MAIN_NAV } from "@/data/sections";

const LINK =
  "control-transition text-[var(--text-primary)] hover:text-[var(--accent-text)]";

// Sections in the agreed order, then the pages that left the top menu
const SITE_LINKS = [
  ...MAIN_NAV.map((l) => ({ href: l.href, label: l.label })),
  { href: "/shop", label: "All products" },
  { href: "/about", label: "Our family story" },
  { href: "/faq", label: "Freshness & care FAQ" },
  { href: "/cart", label: "Shopping bag" },
  { href: "/track", label: "Track your order" },
  { href: "/privacy", label: "Privacy policy" },
];

export function SiteFooter() {
  const { dispatchWhatsApp } = useCart();

  return (
    // Same white page as everything above it: no dark band, no seam
    <footer className="mt-16 lg:mt-24 overflow-hidden">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12">
        <div className="lg:col-span-4 text-sm text-[var(--text-muted)] leading-relaxed">
          <p>
            Everything Telangana, in one place. From the makers of Pakka
            Telangana and Telangana Dhaba.
          </p>
          <p className="mt-2">{SITE_CONFIG.location}</p>
        </div>

        <nav
          aria-label="Footer"
          className="lg:col-span-8 lg:col-start-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium content-start"
        >
          {SITE_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={LINK}>
              {l.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => dispatchWhatsApp("Namaste Telanganam.")}
            className={`${LINK} cursor-pointer`}
          >
            WhatsApp desk
          </button>
          {SITE_CONFIG.phone ? (
            <a href={`tel:${SITE_CONFIG.phone}`} className={LINK}>
              Call {SITE_CONFIG.phone}
            </a>
          ) : null}
          {SITE_CONFIG.instagram ? (
            <a
              href={SITE_CONFIG.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              Instagram
            </a>
          ) : null}
          <a
            href="https://www.pakkatelangana.in"
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            pakkatelangana.in
          </a>
        </nav>
      </div>

      {/* Oversized logo, nearly edge to edge */}
      <span
        aria-hidden="true"
        className="logo-mark w-[min(92%,960px)] mx-auto select-none"
      />

      <div className="mx-auto max-w-[1180px] px-4 sm:px-8 py-6 flex flex-col sm:flex-row sm:justify-between gap-1 text-xs text-[var(--text-muted)]">
        <p>© 2026 {SITE_CONFIG.brandName}, a Pakka Telangana family company</p>
        {SITE_CONFIG.illustrativePhotos ? (
          <p>
            Product and event photographs are illustrative placeholders until
            studio photography is ready
          </p>
        ) : null}
      </div>
    </footer>
  );
}
