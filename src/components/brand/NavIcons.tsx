import React from "react";

/* Small two-tone illustrations for the category menu, drawn for Telangaanam
   (not emoji, so they look the same on every phone and computer):
     events    a dappu frame drum with its two sticks
     food      a clay handi with steam
     handlooms a folded saree with an ikat diamond and a turmeric border
     gifts     a gift box with a ribbon
     story     a Bathukamma flower stack
   Line colour follows the text; fills use the brand turmeric and terracotta. */

export type NavIconName = "events" | "food" | "handlooms" | "gifts" | "story";

const INK = "currentColor";
const TURMERIC = "var(--turmeric)";
const TERRACOTTA = "var(--accent)";
const FOREST = "var(--forest)";

export function NavIcon({ name, className = "w-7 h-7" }: { name: NavIconName; className?: string }) {
  const common = {
    viewBox: "0 0 32 32",
    className,
    "aria-hidden": true,
    fill: "none",
    stroke: INK,
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (name) {
    case "events":
      return (
        <svg {...common}>
          <circle cx="14" cy="18" r="10" fill={TURMERIC} fillOpacity=".35" />
          <circle cx="14" cy="18" r="6.5" />
          <path d="M14 11.5v13M7.5 18h13" strokeOpacity=".35" />
          <path d="M21 4.5 27.5 11" />
          <path d="M25.5 3.5 23 12.5" />
          <circle cx="20.6" cy="4.1" r="1.4" fill={TERRACOTTA} stroke="none" />
          <circle cx="25.9" cy="3" r="1.4" fill={TERRACOTTA} stroke="none" />
        </svg>
      );
    case "food":
      return (
        <svg {...common}>
          <path d="M11 4.5c-1 1.2 1 2.2 0 3.5M16 3.5c-1 1.2 1 2.2 0 3.5M21 4.5c-1 1.2 1 2.2 0 3.5" strokeOpacity=".6" />
          <path d="M8 12h16" />
          <path d="M9.5 12c-3 2-4.5 5-4 8.5.6 4 4.6 7 10.5 7s9.9-3 10.5-7c.5-3.5-1-6.5-4-8.5" fill={TERRACOTTA} fillOpacity=".22" />
          <path d="M7 19.5h18" stroke={TURMERIC} strokeWidth="2" />
          <path d="M5.5 17.5 3.5 16.5M26.5 17.5l2-1" />
        </svg>
      );
    case "handlooms":
      return (
        <svg {...common}>
          <path d="M5 9h22v15H5z" fill={TERRACOTTA} fillOpacity=".18" />
          <path d="M5 21h22" stroke={TURMERIC} strokeWidth="2.4" />
          <path d="M16 11.5 19.5 15 16 18.5 12.5 15z" fill={TURMERIC} fillOpacity=".7" />
          <path d="M9 13.5l1.5 1.5L9 16.5M23 13.5 21.5 15l1.5 1.5" strokeOpacity=".7" />
          <path d="M5 9c0-2 1.5-3 3.5-3H27v3" />
          <path d="M8 24v2.5M12 24v2.5M16 24v2.5M20 24v2.5M24 24v2.5" strokeOpacity=".55" />
        </svg>
      );
    case "gifts":
      return (
        <svg {...common}>
          <path d="M6 14h20v13H6z" fill={TURMERIC} fillOpacity=".3" />
          <path d="M4.5 10h23v4h-23z" fill={TURMERIC} fillOpacity=".5" />
          <path d="M16 10v17" stroke={TERRACOTTA} strokeWidth="2.2" />
          <path d="M16 10c-1.5-3.5-6.5-5-7-2s4 2 7 2c3 0 7.5 1 7-2s-5.5-1.5-7 2z" stroke={TERRACOTTA} />
        </svg>
      );
    case "story":
      return (
        <svg {...common}>
          <path d="M6 27h20" />
          <path d="M8 27c0-2 1-3.5 2-4h12c1 .5 2 2 2 4" fill={FOREST} fillOpacity=".3" />
          <path d="M10 23c0-1.8.8-3 1.8-3.5h8.4c1 .5 1.8 1.7 1.8 3.5" fill={TURMERIC} fillOpacity=".65" />
          <path d="M11.8 19.5c0-1.6.7-2.6 1.6-3h5.2c.9.4 1.6 1.4 1.6 3" fill={TERRACOTTA} fillOpacity=".45" />
          <path d="M13.4 16.5c0-1.6.8-2.7 1.4-3h2.4c.6.3 1.4 1.4 1.4 3" fill={TURMERIC} fillOpacity=".65" />
          <path d="M16 13.5V10" />
          <circle cx="16" cy="8.5" r="2" fill={TURMERIC} />
        </svg>
      );
  }
}
