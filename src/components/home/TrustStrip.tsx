import React from "react";

/* The row of shop facts right under the home banner: what shoppers check
   before they start (delivery, how it is made, payment, tracking). Facts
   only, each true of the shop today. */

const ICONS = {
  truck: <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19.5a1.8 1.8 0 1 0 0-.01M17.5 19.5a1.8 1.8 0 1 0 0-.01" />,
  mortar: <path d="M4 11h16a8 8 0 0 1-5 7.4V21H9v-2.6A8 8 0 0 1 4 11ZM12.5 8 18 3" />,
  loom: <path d="M4 4v16M20 4v16M4 8h16M4 16h16M8 8v8M12 8v8M16 8v8" />,
  pay: <path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3" />,
  track: <path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
} as const;

export function TrustItem({ icon, title, body }: { icon: keyof typeof ICONS; title: string; body: string }) {
  return (
    <li className="flex items-start gap-3 max-lg:w-[70%] max-lg:shrink-0 max-lg:snap-start sm:max-lg:w-[38%]">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0 text-[var(--accent-text)]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {ICONS[icon]}
      </svg>
      <div className="min-w-0">
        <p className="text-[15px] font-semibold leading-snug text-[var(--text-primary)]">{title}</p>
        <p className="mt-0.5 text-sm leading-snug text-[var(--text-muted)]">{body}</p>
      </div>
    </li>
  );
}

export function TrustStrip({ children }: { children: React.ReactNode }) {
  return (
    <section aria-labelledby="trust-heading" className="band-white !border-t-0">
      <h2 id="trust-heading" className="sr-only">
        Good to know before you order
      </h2>
      <ul
        tabIndex={0}
        aria-labelledby="trust-heading"
        className="container-page flex snap-x scroll-px-[var(--gutter)] gap-6 overflow-x-auto py-5 [scrollbar-width:none] lg:grid lg:grid-cols-5 lg:gap-8 lg:overflow-visible lg:py-6 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
    </section>
  );
}
