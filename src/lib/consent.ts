/* Cookie consent for analytics. Analytics (Google Analytics 4) is on only
   when NEXT_PUBLIC_GA_ID is set at build time, and even then it loads only
   after the visitor accepts. The choice is kept in this browser. */

export const GA_ID = (process.env.NEXT_PUBLIC_GA_ID ?? "").trim();
export const analyticsConfigured = /^G-[A-Z0-9]{6,}$/.test(GA_ID);

export type Consent = "accepted" | "declined";
const KEY = "telanganam_consent_v1";
const EVENT = "telanganam-consent";

export function readConsent(): Consent | null {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "accepted" || v === "declined" ? v : null;
  } catch {
    return null;
  }
}

export function writeConsent(value: Consent | null) {
  try {
    if (value) window.localStorage.setItem(KEY, value);
    else window.localStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function onConsentChange(fn: () => void) {
  window.addEventListener(EVENT, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener("storage", fn);
  };
}
