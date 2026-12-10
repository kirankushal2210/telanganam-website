"use client";

import React, { useRef, useState } from "react";
import { useWishlist } from "@/lib/wishlist";
import { announce } from "@/lib/announce";
import { Button } from "@/components/ui/Button";
import { flyTo } from "@/lib/fly-to-bag";

export function HeartIcon({ filled = false, className = "w-5 h-5" }: { filled?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

/* Heart toggle.
   `variant="icon"` sits on a product photo (outside the card's link): the
   name is always "Save {name} to wishlist" and `aria-pressed` carries the
   state (WL-6); the float shadow is for controls on photos (P15).
   `variant="text"` is the labelled button on the product page: the visible
   text carries the state ("Save to wishlist" / "Saved to wishlist", PD-6), so
   it has no `aria-pressed`.
   Both announce the result in the shared polite region: WL-4 on save, WL-5 on
   remove (no Undo here: tapping again restores), WL-8 if the browser would
   not store it. */
export function WishlistButton({
  productId,
  name,
  variant = "icon",
  className = "",
}: {
  productId: string;
  name: string;
  variant?: "icon" | "text";
  className?: string;
}) {
  const { has, toggle } = useWishlist();
  const saved = has(productId);
  // Pop only after a tap that saves, not when a saved heart first loads;
  // a heart on a card photo also sends the photo to the header heart
  const [pop, setPop] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const press = () => {
    setPop(!saved);
    if (!saved && variant === "icon") {
      const card = ref.current?.closest(".product-card");
      flyTo(card?.querySelector(".card-media") ?? ref.current?.closest(".card-media") ?? null, "wishlist");
    }
    const stored = toggle(productId);
    announce(
      !stored
        ? "We can't save items in this browser, so your wishlist won't be kept."
        : saved
          ? `Removed ${name} from your wishlist.`
          : `Saved ${name} to your wishlist.`,
    );
  };
  const heart = (
    <span className={pop && saved ? "juice-pop" : "inline-block"}>
      <HeartIcon filled={saved} />
    </span>
  );

  if (variant === "text") {
    return (
      <Button variant="quiet" onClick={press} icon={heart} className={className}>
        <span>{saved ? "Saved to wishlist" : "Save to wishlist"}</span>
        <span className="sr-only">: {name}</span>
      </Button>
    );
  }
  return (
    <Button
      ref={ref}
      variant="icon"
      aria-pressed={saved}
      aria-label={`Save ${name} to wishlist`}
      onClick={press}
      className={`${className} rounded-full bg-[var(--surface)]/90 shadow-[var(--shadow-float)] hover:bg-[var(--surface)] ${saved ? "text-[var(--accent)]" : "text-[var(--ink)]"}`}
    >
      {heart}
    </Button>
  );
}
