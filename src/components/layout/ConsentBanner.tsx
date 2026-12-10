"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { GA_ID, analyticsConfigured, onConsentChange, readConsent, writeConsent, type Consent } from "@/lib/consent";

/* The cookie banner and, after "Accept", Google Analytics. Nothing from
   Google loads before the visitor accepts; "Decline" keeps the site
   cookie-free apart from the choice itself. The footer's "Cookie settings"
   link reopens the banner. */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function useConsent(): Consent | null | "unknown" {
  return useSyncExternalStore(onConsentChange, readConsent, () => "unknown" as const);
}

let loaded = false;
function loadAnalytics() {
  if (loaded || !analyticsConfigured) return;
  loaded = true;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { anonymize_ip: true });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
}

export function ConsentBanner() {
  const consent = useConsent();
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    if (consent === "accepted") loadAnalytics();
  }, [consent]);

  // "Cookie settings" in the footer
  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener("telanganam-open-consent", open);
    return () => window.removeEventListener("telanganam-open-consent", open);
  }, []);

  if (!analyticsConfigured) return null;
  if (consent === "unknown") return null;
  if (consent !== null && !reopened) return null;

  const choose = (value: Consent) => {
    writeConsent(value);
    setReopened(false);
  };

  return (
    <div
      role="dialog"
      aria-labelledby="consent-heading"
      aria-describedby="consent-text"
      data-page-theme="light"
      className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-[640px] rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-primary)] p-4 sm:p-5 sm:inset-x-6 sm:bottom-6"
    >
      <p id="consent-heading" className="type-sub text-[var(--text-primary)]">
        Cookies for analytics
      </p>
      <p id="consent-text" className="mt-1 text-[15px] text-[var(--text-muted)] leading-relaxed">
        We&apos;d like to use Google Analytics to see which pages help people and which don&apos;t. It sets cookies and
        sends anonymised usage data to Google. The shop works the same either way. See our{" "}
        <Link href="/privacy" className="text-link">privacy policy</Link>.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {/* Equal weight: neither choice is pushed */}
        <Button variant="secondary" size="md" onClick={() => choose("accepted")}>
          Accept analytics
        </Button>
        <Button variant="secondary" size="md" onClick={() => choose("declined")}>
          Decline
        </Button>
      </div>
    </div>
  );
}

// Footer link that reopens the banner (only shown when analytics is set up)
export function CookieSettingsLink({ className }: { className?: string }) {
  if (!analyticsConfigured) return null;
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("telanganam-open-consent"))}
      className={`${className ?? ""} cursor-pointer`}
    >
      Cookie settings
    </button>
  );
}
