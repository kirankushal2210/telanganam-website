import React from "react";
import Link from "next/link";
import Image from "next/image";

/* Service-booking tiles: one photo, one name, one short line, one action.
   Each tile opens the enquiry form with its service already chosen. */

const SERVICES = [
  {
    title: "Catering",
    line: "Home dawaths, weddings & functions",
    service: "Telangana catering",
    image: "/images/service-catering-thali.jpg",
    position: "object-center",
  },
  {
    title: "Corporate events",
    line: "Office lunches & Telangana thalis",
    service: "Corporate event",
    image: "/images/service-corporate.jpg",
    position: "object-center",
  },
  {
    title: "Pandugas",
    line: "Maisamma, Yellamma, Bonalu & more",
    service: "Maisamma / Yellamma panduga",
    image: "/images/service-pandugas-bonalu.jpg",
    position: "object-center",
  },
  {
    title: "Folk performances",
    line: "Dappu ensembles & folk nights",
    service: "Folk performance",
    image: "/images/service-folk.jpg",
    position: "object-center",
  },
] as const;

export function ServiceTiles() {
  return (
    <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
      {SERVICES.map((s) => (
        <li key={s.title}>
          <Link
            href={`/book?service=${encodeURIComponent(s.service)}`}
            className="group flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-[var(--surface-subtle)]">
              <Image
                src={s.image}
                alt=""
                fill
                sizes="(max-width: 1024px) 50vw, 280px"
                className={`object-cover ${s.position} transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100`}
              />
            </div>
            <div className="flex flex-1 flex-col p-3 sm:p-4">
              <h3 className="font-display text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                {s.title}
              </h3>
              <p className="mt-0.5 mb-3 sm:mb-4 text-xs sm:text-sm text-[var(--text-muted)] leading-snug">
                {s.line}
              </p>
              <span className="control-transition mt-auto inline-flex h-9 items-center justify-center rounded-lg border border-[var(--accent)] text-sm font-semibold text-[var(--accent-text)] group-hover:bg-[var(--accent)] group-hover:text-white">
                Book now
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
