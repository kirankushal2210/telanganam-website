import React from "react";
import { SITE_CONFIG } from "@/data/config";
import { formatInr } from "@/lib/format";
import { RollingNumber } from "@/components/ui/RollingNumber";

/* How far the bag is from free delivery, from the same two thresholds the
   checkout applies (Hyderabad city, then the rest of India). The bar fills
   towards the next threshold still to reach. */
export function FreeDeliveryMeter({ subtotal, className = "" }: { subtotal: number; className?: string }) {
  const hyd = SITE_CONFIG.freeDeliveryThresholdHyderabad;
  const india = SITE_CONFIG.freeDeliveryThresholdIndia;
  const target = subtotal < hyd ? hyd : india;
  const progress = Math.min(1, subtotal / target);

  const message =
    subtotal < hyd ? (
      <>
        Add <strong className="font-semibold tabular-nums"><RollingNumber value={formatInr(hyd - subtotal)} /></strong> more for free delivery in
        Hyderabad city
      </>
    ) : subtotal < india ? (
      <>
        Free delivery in Hyderabad city. Add{" "}
        <strong className="font-semibold tabular-nums"><RollingNumber value={formatInr(india - subtotal)} /></strong> more for free delivery
        across India
      </>
    ) : (
      <>Free delivery across India</>
    );

  return (
    <div className={className}>
      <p aria-live="polite" className="text-[13px] leading-snug text-[var(--text-primary)]">
        {message}
      </p>
      <div
        role="progressbar"
        aria-label="Progress to free delivery"
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={Math.min(subtotal, target)}
        className="ship-meter mt-2"
      >
        <span style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  );
}
