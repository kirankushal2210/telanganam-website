import React from "react";

/* The shop's facts, near the end of the home page: delivery, how things are
   made, payment, tracking. Facts only, each true of the shop today. */

export function TrustItem({ title, body }: { title: string; body: string }) {
  return (
    <li className="min-w-0 text-center">
      <p className="type-name text-[var(--text-primary)]">{title}</p>
      <p className="mt-2 text-sm leading-normal text-[var(--text-muted)]">{body}</p>
    </li>
  );
}

export function TrustStrip({ children }: { children: React.ReactNode }) {
  return (
    <section aria-labelledby="trust-heading" className="py-[var(--section-y)]">
      <h2 id="trust-heading" className="sr-only">
        Good to know before you order
      </h2>
      <ul className="container-page grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
        {children}
      </ul>
    </section>
  );
}
