"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";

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
        <Button variant="primary" size="md" onClick={() => retry()}>
          Try again
        </Button>
        <ButtonLink href="/shop" variant="secondary" size="md">
          Browse the shop
        </ButtonLink>
      </div>
      {digest ? (
        <p className="mt-10 text-sm text-[var(--text-muted)]">
          Reference: <span className="font-mono">{digest}</span>
        </p>
      ) : null}
    </section>
  );
}
