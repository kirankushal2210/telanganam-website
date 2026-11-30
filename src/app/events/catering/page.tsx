import React from "react";
import Image from "next/image";
import type { Metadata } from "next";
import { IkatBand } from "@/components/brand/IkatBand";
import { EventsTrail } from "@/components/home/EventTiles";
import { CateringConfigurator } from "@/components/booking/CateringConfigurator";

export const metadata: Metadata = {
  alternates: { canonical: "/events/catering" },
  title: "Telangana Catering & Dawath at Home",
  description:
    "Authentic Telangana wedding catering, corporate thalis, and in-home dawaths from 25 guests up — Bagara annam, mutton curry, natukodi pulusu, mutton dalcha and more.",
};

export default function CateringPage() {
  return (
    <>
      <IkatBand />
      <section>
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8 pt-12 sm:pt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <EventsTrail current="Catering" />
            <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--text-primary)]">
              Telangana catering &amp; dawath at home
            </h1>
              <span lang="te" className="font-telugu text-base text-[var(--text-muted)]">
                పక్కా తెలంగాణ క్యాటరింగ్, ఇంట్ల దావత్
              </span>
            </div>
            <p className="mt-4 text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Every wedding pangati, office lunch, and home dawath follows the
              kitchen standards of{" "}
              <strong className="font-medium text-[var(--text-primary)]">
                Pakka Telangana
              </strong>
              : stone-ground masalas, fresh morning mutton, in-house
              ginger-garlic paste, and traditional istharaku or buffet service.
            </p>
            <p className="mt-4 text-xs font-medium text-[var(--text-muted)] tabular-nums">
              Home dawaths from 25 guests, served on istharaku or as a buffet,
              across Hyderabad and Telangana
            </p>
          </div>

          <div className="lg:col-span-5 relative aspect-[16/11] rounded-xl overflow-hidden bg-[var(--surface)]">
            <Image
              src="/images/catering.jpg"
              alt="Telangana catering spread on istharaku leaf plate"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section id="dawath" className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8">
          <CateringConfigurator />
        </div>
      </section>
    </>
  );
}
