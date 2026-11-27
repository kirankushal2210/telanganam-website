import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

const PRIMARY_BUTTON =
  "control-transition inline-flex items-center justify-center rounded-lg bg-[var(--accent)] px-6 py-3 text-sm sm:text-base font-medium text-white hover:bg-[var(--accent-hover)]";
const SECONDARY_BUTTON =
  "control-transition inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-6 py-3 text-sm sm:text-base font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]";

// Shown for any address that doesn't exist, and for unknown product links
export default function NotFound() {
  return (
    <section className="mx-auto max-w-[1180px] px-4 sm:px-8 py-20 lg:py-28">
      <p className="text-sm font-medium text-[var(--text-muted)]">404</p>
      <h1 className="mt-2 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-semibold text-balance text-[var(--text-primary)]">
        We couldn&apos;t find that page
      </h1>
      <p lang="te" className="mt-3 font-telugu text-lg text-[var(--text-muted)]">
        ఈ పేజీ దొరకలేదు
      </p>
      <p className="mt-6 max-w-[46ch] text-[var(--text-muted)] leading-relaxed">
        The link may be old, or the product may have moved. Everything we make
        is still in the shop.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/shop" className={PRIMARY_BUTTON}>
          Go to the shop
        </Link>
        <Link href="/" className={SECONDARY_BUTTON}>
          Back to home
        </Link>
      </div>
      <p className="mt-10 text-sm text-[var(--text-muted)]">
        Planning an occasion?{" "}
        <Link
          href="/book"
          className="font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-text)]"
        >
          Send us an enquiry
        </Link>
      </p>
    </section>
  );
}
