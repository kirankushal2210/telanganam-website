import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { EVENTS_SECTION, SHOP_SECTIONS } from "@/data/sections";

export const metadata: Metadata = {
  title: "Page not found",
};

// GL-1: the four sections, in the site's fixed order
const SECTIONS = [
  { href: EVENTS_SECTION.href, label: EVENTS_SECTION.label },
  ...SHOP_SECTIONS.map((s) => ({ href: s.href, label: s.label })),
];

// Shown for any address that doesn't exist, and for unknown product links
export default function NotFound() {
  return (
    <section className="container-page section-y">
      <p className="type-eyebrow">404</p>
      <h1 className="type-editorial-xl mt-2 max-w-[18ch] text-balance">We couldn&apos;t find that page</h1>
      <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.6] text-[var(--text-muted)]">
        The link may be old, or the product may have moved. Everything we make is still in the shop.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/shop" variant="primary" size="md">
          Browse the shop
        </ButtonLink>
        <ButtonLink href="/" variant="secondary" size="md">
          Back to home
        </ButtonLink>
      </div>
      <p className="mt-10 text-[15px] text-[var(--text-muted)]">
        Planning an occasion?{" "}
        <Link href="/book" className="text-link">
          Send us an enquiry
        </Link>
      </p>
      <div className="mt-4">
        <p id="nf-more" className="text-[15px] text-[var(--text-muted)]">
          Or go to:
        </p>
        <ul aria-labelledby="nf-more" className="mt-1 flex flex-wrap gap-x-2 gap-y-1">
          {SECTIONS.map((s) => (
            <li key={s.href}>
              <ButtonLink href={s.href} variant="quiet" className="-ml-1">
                {s.label}
              </ButtonLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
