import React from "react";

/* The FSSAI veg / non-veg mark: a green dot in a green square for
   vegetarian food, a brown triangle in a brown square for non-vegetarian
   (the symbol in force since 2021). */

export function VegMark({
  kind,
  className = "",
  compact = false,
  size = 18,
}: {
  kind: "veg" | "non-veg";
  className?: string;
  // Just the symbol, with its name for screen readers (product cards)
  compact?: boolean;
  size?: number;
}) {
  const label = kind === "veg" ? "Vegetarian" : "Non-vegetarian";
  const colour = kind === "veg" ? "#1a7f37" : "#7b3f00";
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        role="img"
        aria-label={label}
        className="shrink-0"
      >
        <rect x="1.5" y="1.5" width="21" height="21" fill="#fff" stroke={colour} strokeWidth="2" />
        {kind === "veg" ? (
          <circle cx="12" cy="12" r="6" fill={colour} />
        ) : (
          <polygon points="12,5 19,18 5,18" fill={colour} />
        )}
      </svg>
      {compact ? null : <span>{label}</span>}
    </span>
  );
}
