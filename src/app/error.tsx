"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import Link from "next/link";

const PRIMARY_BUTTON =
  "control-transition inline-flex items-center justify-center rounded-lg bg-[var(--accent)] px-6 py-3 text-sm sm:text-base font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer";
const SECONDARY_BUTTON =
  "control-transition inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-6 py-3 text-sm sm:text-base font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]";

// Shown inside the normal header and footer when a page fails to render.
// The bag is kept, so nothing the customer picked is lost.
export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    // Replaced by the error-reporting service when monitoring is set up
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error
      ? String((error as Error & { digest?: string }).digest ?? "")
      : "";

  return (
    <section className="mx-auto max-w-[1180px] px-4 sm:px-8 py-20 lg:py-28">
      <h1 className="font-display text-[clamp(2.25rem,5vw,3.75rem)] font-semibold text-balance text-[var(--text-primary)]">
        Something went wrong on this page
      </h1>
      <p className="mt-6 max-w-[46ch] text-[var(--text-muted)] leading-relaxed">
        It&apos;s on our side, not yours. Your bag is safe. Try again, or carry
        on from the shop.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className={PRIMARY_BUTTON}>
          Try again
        </button>
        <Link href="/shop" className={SECONDARY_BUTTON}>
          Go to the shop
        </Link>
      </div>
      {digest ? (
        <p className="mt-10 text-xs text-[var(--text-muted)]">
          Reference: <span className="font-mono">{digest}</span>
        </p>
      ) : null}
    </section>
  );
}
