"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import { CookieSettingsLink } from "@/components/layout/ConsentBanner";
import { FAMILY_BRANDS } from "@/data/services";
import { CATEGORY_GROUPS } from "@/data/sections";
import { ChatBubbleIcon, FacebookIcon, InstagramIcon, PinterestIcon, SpotifyIcon } from "@/components/brand/Icons";

// 44px tall on touch screens, 27px from 1024px where a pointer is used
const LINK =
  "inline-flex items-center min-h-11 lg:min-h-[27px] text-sm xl:text-[15px] leading-snug capitalize tracking-[0.05em] text-[var(--on-forest)] underline-offset-4 hover:underline";

// Deep maroon footer (.site-footer in globals.css) with cream words, laid
// out like flamingoestate.com's (owner, 23 December 2026): link columns and
// the sign-up in one row, the logo centred below, one legal line at the end.
// The root layout draws it, so it is the same on every page. Real links only.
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
    title: "Our family",
    links: [
      { href: "/about", label: "Our story" },
      ...FAMILY_BRANDS.flatMap((b) => (b.href ? [{ href: b.href, label: b.name }] : [])),
      // Telangana Dhaba has no website: it links to Book an artist (FT-9)
      { href: "/events/artists", label: "Telangana Dhaba" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/track", label: "Track your order" },
      { href: "/refund-policy", label: "Refunds & returns" },
      { href: "/shipping-policy", label: "Shipping policy" },
      { href: "/contact", label: "Contact us" },
      { href: "/faq", label: "FAQs" },
      { href: "/cart", label: "Your bag" },
      { href: "/wishlist", label: "Wishlist" },
    ],
  },
];

const SOCIAL = [
  { name: "Instagram", href: SITE_CONFIG.instagram, Icon: InstagramIcon },
  { name: "Facebook", href: SITE_CONFIG.facebook, Icon: FacebookIcon },
  { name: "Pinterest", href: SITE_CONFIG.pinterest, Icon: PinterestIcon },
  { name: "Spotify", href: SITE_CONFIG.spotify, Icon: SpotifyIcon },
];
// Links in the last line, with a thin upright line between them
const LEGAL =
  "inline-flex min-h-11 items-center underline-offset-4 hover:underline lg:min-h-6 [&:not(:first-child)]:before:mr-[15px] [&:not(:first-child)]:before:h-4 [&:not(:first-child)]:before:w-px [&:not(:first-child)]:before:bg-current [&:not(:first-child)]:before:content-['']";
const SOCIAL_BOX = "inline-flex size-11 items-center justify-center";

export function SiteFooter() {
  const { dispatchWhatsApp } = useCart();

  return (
    <footer className="site-footer relative bg-[var(--forest)] text-[var(--on-forest)]">
      <div className="container-page pb-10 pt-12 lg:pb-12 lg:pt-[92px]">
        {/* Two link columns side by side on phones, so the footer is about
            one screen of links rather than four */}
        <div className="mx-auto grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 lg:grid-cols-[repeat(4,max-content)_minmax(0,1fr)] lg:gap-x-8 xl:min-h-[270px] xl:grid-cols-[repeat(4,minmax(0,206px))_minmax(0,406px)] xl:justify-center xl:gap-x-0">
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={`Footer: ${col.title}`}>
              <h2 className="type-name capitalize">{col.title}</h2>
              <ul className="mt-2 lg:mt-[19px]">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    {l.href.startsWith("http") ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className={LINK}>{l.label}</a>
                    ) : (
                      <Link href={l.href} className={LINK}>{l.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="col-span-full max-w-md lg:col-span-1 lg:max-w-none">
            <NewsletterForm />
            <ul className="-ml-[7px] mt-[18px] flex gap-2">
              {SOCIAL.map(({ name, href, Icon }) => (
                <li key={name}>
                  {href ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className={`${SOCIAL_BOX} transition-opacity hover:opacity-75`}>
                      <Icon className="size-[30px]" />
                    </a>
                  ) : (
                    // No page address yet (src/data/config.ts): the mark
                    // alone, never a link that goes nowhere
                    <span className={SOCIAL_BOX}>
                      <Icon className="size-[30px]" />
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative mt-14 lg:static lg:mt-[72px]">
          <span aria-hidden="true" className="logo-mark mx-auto h-16 lg:h-[88px]" />
          {/* Beside the logo on phones; in the corner from 1024px */}
          <button
            type="button"
            aria-label="Chat with us on WhatsApp"
            onClick={() => dispatchWhatsApp("Namaste Telangaanam.")}
            className="absolute right-0 top-1/2 flex size-14 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[var(--on-forest)] text-[var(--forest)] transition-transform hover:scale-105 lg:bottom-16 lg:right-14 lg:top-auto lg:size-[75px] lg:translate-y-0"
          >
            <ChatBubbleIcon className="size-7 lg:size-9" />
          </button>
        </div>

        <div className="mt-12 flex flex-col items-center gap-x-[105px] gap-y-2 text-center text-sm tracking-[0.05em] lg:mt-[68px] lg:flex-row lg:justify-center">
          <p>
            © 2026 {SITE_CONFIG.brandName} - All Rights Reserved
            {SITE_CONFIG.fssai ? ` · FSSAI Lic. No. ${SITE_CONFIG.fssai}` : null}
          </p>
          <nav aria-label="Policies" className="flex items-center gap-x-[15px]">
            <Link href="/privacy" className={LEGAL}>Privacy</Link>
            <Link href="/terms" className={LEGAL}>Terms of Service</Link>
            <CookieSettingsLink className={LEGAL} />
          </nav>
        </div>
      </div>
    </footer>
  );
}
