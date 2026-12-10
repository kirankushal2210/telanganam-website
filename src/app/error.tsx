"use client"; // Error boundaries must be Client Components

import { useEffect, useSyncExternalStore } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { AlertIcon } from "@/components/brand/Icons";

// Whether the browser says it is online; true while rendering on the server
const subscribe = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};
const useOnline = () =>
  useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );

// Shown inside the normal header and footer when a page fails to render.
// The bag is kept, so nothing the customer picked is lost. If the page
// failed because the connection dropped (a move between pages while
// offline), it says so instead (GL-3); no service worker is needed for
// that. A full page load while offline still gets the browser's own page.
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  const online = useOnline();

  useEffect(() => {
    // Replaced by the error-reporting service when monitoring is set up
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error ? String((error as Error & { digest?: string }).digest ?? "") : "";

  if (!online) {
    return (
      <section className="container-page section-y">
        <div
          aria-hidden="true"
          className="grid h-12 w-12 place-items-center rounded-[var(--radius-card)] bg-[var(--surface-subtle)] text-[var(--text-muted)]"
        >
          <AlertIcon className="w-6 h-6" />
        </div>
        <h1 className="type-editorial-xl mt-5 max-w-[18ch] text-balance">You&apos;re offline</h1>
        <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.6] text-[var(--text-muted)]">
          Check your connection and try again. Your bag is saved on this device.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button variant="primary" size="md" onClick={() => retry()}>
            Try again
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="container-page section-y">
      <h1 className="type-editorial-xl max-w-[18ch] text-balance">Something went wrong on this page</h1>
      <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.6] text-[var(--text-muted)]">
        It&apos;s on our side, not yours. Your bag is safe. Try again, or carry on from the shop.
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
