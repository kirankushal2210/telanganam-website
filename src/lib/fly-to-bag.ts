/* "Show where it went" (playbook ch. 07): a small copy of the product photo
   flies from the card to the header bag, and the bag badge pops as it lands.
   Web Animations API, no dependency.
   - Under 1 second (560 ms), one flight at a time.
   - Skipped under prefers-reduced-motion, or when no target is on screen;
     the badge then pops straight away as before.
   - While a flight is in the air, html[data-bag-flight] (or
     data-wish-flight) holds the badge's pop (globals.css); removing it on
     landing starts the pop.
   Targets: [data-bag-target] (header bag button), [data-wishlist-target]
   (header heart). */

let flying = false;

function visibleTarget(selector: string): HTMLElement | null {
  for (const el of Array.from(document.querySelectorAll<HTMLElement>(selector))) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight) return el;
  }
  return null;
}

export function flyTo(source: Element | null | undefined, target: "bag" | "wishlist"): void {
  if (typeof window === "undefined" || !source || flying) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const to = visibleTarget(target === "bag" ? "[data-bag-target]" : "[data-wishlist-target]");
  if (!to) return;
  const img = source instanceof HTMLImageElement ? source : source.querySelector("img");
  const from = (img ?? source).getBoundingClientRect();
  if (from.width === 0) return;
  const end = to.getBoundingClientRect();

  const size = 48;
  const ghost = document.createElement("div");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "fixed",
    left: "0px",
    top: "0px",
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "var(--radius-card)",
    backgroundColor: "var(--surface-subtle)",
    backgroundImage: img ? `url("${img.currentSrc || img.src}")` : "none",
    backgroundSize: "cover",
    backgroundPosition: "center",
    boxShadow: "0 6px 18px rgba(20, 18, 16, 0.22)",
    zIndex: "80",
    pointerEvents: "none",
  });

  const x0 = from.left + from.width / 2 - size / 2;
  const y0 = from.top + from.height / 2 - size / 2;
  const x1 = end.left + end.width / 2 - size / 2;
  const y1 = end.top + end.height / 2 - size / 2;
  // A gentle toss: a small hop up from the card, then on to the bag
  const xm = x0 + (x1 - x0) * 0.3;
  const ym = Math.max(8, y0 - 56);

  flying = true;
  const root = document.documentElement;
  const flag = target === "bag" ? "bagFlight" : "wishFlight";
  root.dataset[flag] = "";
  document.body.appendChild(ghost);
  const anim = ghost.animate(
    [
      { transform: `translate(${x0}px, ${y0}px) scale(1)`, opacity: 1 },
      { transform: `translate(${xm}px, ${ym}px) scale(0.8)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x1}px, ${y1}px) scale(0.3)`, opacity: 0.4 },
    ],
    { duration: 560, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
  );
  const land = () => {
    ghost.remove();
    flying = false;
    delete root.dataset[flag];
  };
  anim.onfinish = land;
  anim.oncancel = land;
}
