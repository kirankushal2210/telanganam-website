import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { IkatBand } from "@/components/brand/IkatBand";
import { FAMILY_BRANDS, PROOF_STATS } from "@/data/services";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "Our family: Pakka Telangana, Telangana Dhaba and Telanganam",
  description:
    "The story behind Telanganam — Pakka Telangana in SR Nagar and Kompally (opened 31 Oct 2025), Telangana Dhaba's ~300 folk artists, stone-ground masalas and Pochampally handlooms.",
};

export default function AboutPage() {
  return (
    <>
      <IkatBand />
      <section>
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8 pt-12 sm:pt-16 sm:py-16">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)] max-w-3xl">
            One Telangana family of kitchens, folk stages &amp; craft looms
          </h1>
            <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
              మా కుటుంబం, మా కథ
            </span>
          </div>
          <p className="mt-4 text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            Telanganam brings what we serve at our restaurant tables and dhaba
            nights directly to your pantry, wardrobe, and family celebrations,
            without middlemen.
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8 grid grid-cols-2 lg:grid-cols-4 gap-x-6 lg:gap-x-0 lg:divide-x divide-[var(--border)]">
          {PROOF_STATS.map((stat) => (
            <div key={stat.value} className="py-5 lg:px-6 lg:first:pl-0">
              <strong className="block font-display text-xl font-medium text-[var(--text-primary)] tabular-nums">
                {stat.value}
              </strong>
              <span className="block text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {FAMILY_BRANDS.map((brand) => (
            <article
              key={brand.id}
              className="border-t border-[var(--border-strong)] pt-6 flex flex-col"
            >
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                {brand.name}
              </h2>
                <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
                  {brand.te}
                </span>
              </div>
              <p className="text-xs font-medium text-[var(--text-muted)] mt-1 mb-3">
                {brand.role}
              </p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {brand.description}
              </p>
              <ul className="mt-5 space-y-2 text-sm text-[var(--text-secondary)] list-disc pl-4 flex-1">
                {brand.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              {brand.href && brand.linkLabel ? (
                <a
                  href={brand.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="control-transition mt-6 inline-flex text-sm font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]"
                >
                  {brand.linkLabel}
                </a>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 relative aspect-[16/10] rounded-xl overflow-hidden bg-[var(--surface)]">
            <Image
              src="/images/talakaya-masala.jpg"
              alt="Stone-ground Telangana masala in mortar and pestle"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
              Kitchen &amp; weaver standards
            </h2>
              <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
                మా వంటగది నియమాలు
              </span>
            </div>
            <ul className="space-y-3 text-sm sm:text-base text-[var(--text-secondary)] list-disc pl-5">
              <li>
                <strong className="font-medium text-[var(--text-primary)]">
                  Stone-ground in small batches:
                </strong>{" "}
                Mutton, Chicken, Boti, and Talakaya masalas roasted and blended
                in our own kitchen with zero fillers.
              </li>
              <li>
                <strong className="font-medium text-[var(--text-primary)]">
                  Small-batch pindi vantalu:
                </strong>{" "}
                Sakinalu, Ariselu, Chekkalu, and Sunnundalu made fresh with
                jaggery, sesame, and pure ghee.
              </li>
              <li>
                <strong className="font-medium text-[var(--text-primary)]">
                  Bhoodan Pochampally handlooms:
                </strong>{" "}
                Named one of the UNWTO&apos;s Best Tourism Villages in 2021. Sourced directly from weaving households.
              </li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="control-transition rounded-lg bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                Visit shop
              </Link>
              <Link
                href="/book"
                className="control-transition rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-6 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg)]"
              >
                Plan an event
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
