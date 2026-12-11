/* One shared polite live region for results that have no visible message
   of their own: "Added Mutton Masala, 250 g, to your bag." (CD-2), wishlist
   saves and removals (WL-4, WL-5, WL-7). Created on first use, appended to
   <body>. It is aria-live only (no role="status"), so a page's own status
   line is never matched twice. Clears itself after a few seconds. */

let region: HTMLElement | null = null;
let clearTimer: number | undefined;

export function announce(message: string) {
  if (typeof document === "undefined") return;
  if (!region || !region.isConnected) {
    region = document.createElement("div");
    region.className = "sr-only";
    region.setAttribute("aria-live", "polite");
    region.setAttribute("aria-atomic", "true");
    document.body.appendChild(region);
  }
  const el = region;
  window.clearTimeout(clearTimer);
  // Empty first, then the text: the same sentence twice is still read
  el.textContent = "";
  window.setTimeout(() => {
    el.textContent = message;
  }, 60);
  clearTimer = window.setTimeout(() => {
    el.textContent = "";
  }, 6000);
}
