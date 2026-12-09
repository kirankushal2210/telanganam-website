"use client";

import React, { useState } from "react";
import { useWishlist } from "@/lib/wishlist";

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

// Heart toggle: `variant="icon"` sits on a product photo, `"text"` is the
// labelled button on the product page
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
  // Pop only after a tap that saves, not when a saved heart first loads
  const [pop, setPop] = useState(false);
  const press = () => {
    setPop(!saved);
    toggle(productId);
  };
  const heart = (
    <span className={pop && saved ? "juice-pop" : "inline-block"}>
      <HeartIcon filled={saved} />
    </span>
  );
  const label = saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`;

  if (variant === "text") {
    return (
      <button
        type="button"
        aria-pressed={saved}
        onClick={press}
        className={`${className} inline-flex items-center gap-2 min-h-11 text-sm font-semibold cursor-pointer hover:underline underline-offset-4 ${saved ? "text-[var(--accent-text)]" : "text-[var(--text-primary)]"}`}
      >
        {heart}
        <span>{saved ? "Saved to wishlist" : "Save to wishlist"}</span>
        <span className="sr-only">: {name}</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={label}
      onClick={press}
      className={`${className} grid place-items-center w-10 h-10 rounded-full bg-[var(--surface)]/90 shadow-[0_2px_8px_rgba(37,33,30,0.14)] cursor-pointer transition-colors duration-150 hover:bg-[var(--surface)] ${saved ? "text-[var(--accent)]" : "text-[var(--ink)]"}`}
    >
      {heart}
    </button>
  );
}
