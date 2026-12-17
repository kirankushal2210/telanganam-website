import React from "react";

/* Sub-category illustrations for the menu panels, drawn for Telangaanam in
   one forest-green line style with light fills. Decorative: the text label
   beside each one names the link. */

export type SubIconName =
  | "catering"
  | "pandugas"
  | "artists"
  | "enquiry"
  | "masalas"
  | "savoury"
  | "sweet"
  | "silk"
  | "cotton"
  | "fabric"
  | "masala-box"
  | "pindi-box"
  | "trunk";

const C = "var(--forest)";
const TINT = "var(--forest)";

export function SubIcon({ name, className = "w-14 h-14" }: { name: SubIconName; className?: string }) {
  const p = {
    viewBox: "0 0 56 56",
    className,
    "aria-hidden": true,
    fill: "none",
    stroke: C,
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const soft = { fill: TINT, fillOpacity: 0.14 };
  const solid = { fill: TINT, fillOpacity: 0.85, stroke: "none" };
  switch (name) {
    // Events
    case "catering": // banana-leaf thali with bowls
      return (
        <svg {...p}>
          <ellipse cx="28" cy="34" rx="22" ry="11" {...soft} />
          <ellipse cx="28" cy="34" rx="22" ry="11" />
          <circle cx="19" cy="31" r="4.5" />
          <circle cx="30" cy="28" r="4.5" />
          <circle cx="38" cy="35" r="4" />
          <path d="M18 39c4 2 10 2 14 0" />
          <circle cx="19" cy="31" r="1.6" {...solid} />
          <circle cx="30" cy="28" r="1.6" {...solid} />
          <path d="M22 14c-1.2 1.5 1.2 2.5 0 4M28 12c-1.2 1.5 1.2 2.5 0 4M34 14c-1.2 1.5 1.2 2.5 0 4" />
        </svg>
      );
    case "pandugas": // bonam pot with neem leaves and a lamp
      return (
        <svg {...p}>
          <path d="M18 24h20" />
          <path d="M19 24c-4 3-6 7-5 12 1 6 7 10 14 10s13-4 14-10c1-5-1-9-5-12" {...soft} />
          <path d="M19 24c-4 3-6 7-5 12 1 6 7 10 14 10s13-4 14-10c1-5-1-9-5-12" />
          <path d="M15 34h26" strokeDasharray="2 3" />
          <path d="M28 24v-6" />
          <path d="M28 12c2 2 2 4 0 6-2-2-2-4 0-6z" {...solid} />
          <path d="M22 22c-3-3-7-3-9-1 3 2 6 2 9 1zM34 22c3-3 7-3 9-1-3 2-6 2-9 1z" />
        </svg>
      );
    case "artists": // dappu with sticks
      return (
        <svg {...p}>
          <circle cx="25" cy="32" r="15" {...soft} />
          <circle cx="25" cy="32" r="15" />
          <circle cx="25" cy="32" r="10" />
          <path d="M36 8l10 11M44 6l-5 14" />
          <circle cx="35" cy="7.5" r="2.2" {...solid} />
          <circle cx="45" cy="5.5" r="2.2" {...solid} />
        </svg>
      );
    case "enquiry": // calendar with a tick
      return (
        <svg {...p}>
          <rect x="9" y="12" width="38" height="34" rx="4" {...soft} />
          <rect x="9" y="12" width="38" height="34" rx="4" />
          <path d="M9 21h38M18 8v8M38 8v8" />
          <path d="m20 33 6 6 11-11" strokeWidth="2.6" />
        </svg>
      );
    // Kitchen
    case "masalas": // spice bowl with a spoon and a heap
      return (
        <svg {...p}>
          <path d="M8 30h40c0 9-8 16-20 16S8 39 8 30z" {...soft} />
          <path d="M8 30h40c0 9-8 16-20 16S8 39 8 30z" />
          <path d="M14 30c2-6 8-9 14-9s12 3 14 9" {...solid} fillOpacity={0.35} />
          <path d="M14 30c2-6 8-9 14-9s12 3 14 9" />
          <path d="M34 22 46 8" />
          <ellipse cx="46.5" cy="7.5" rx="3" ry="2" transform="rotate(-50 46.5 7.5)" />
          <circle cx="22" cy="25" r="1" {...solid} />
          <circle cx="30" cy="24" r="1" {...solid} />
        </svg>
      );
    case "savoury": // sakinalu spiral
      return (
        <svg {...p}>
          <circle cx="28" cy="29" r="18" {...soft} />
          <path d="M28 29c0-2 3-2 3 0 0 4-6 4-6 0 0-6 9-6 9 0 0 8-12 8-12 0 0-10 15-10 15 0 0 12-18 12-18 0 0-14 21-14 21 0" />
        </svg>
      );
    case "sweet": // stack of laddus / undalu
      return (
        <svg {...p}>
          <path d="M8 44h40" />
          <circle cx="18" cy="36" r="7.5" {...soft} />
          <circle cx="18" cy="36" r="7.5" />
          <circle cx="38" cy="36" r="7.5" {...soft} />
          <circle cx="38" cy="36" r="7.5" />
          <circle cx="28" cy="23" r="7.5" {...soft} />
          <circle cx="28" cy="23" r="7.5" />
          <path d="M15 34h.01M20 38h.01M36 34h.01M40 38h.01M26 21h.01M30 25h.01" strokeWidth="3" />
        </svg>
      );
    // Handlooms
    case "silk": // folded saree with zari border and ikat diamonds
      return (
        <svg {...p}>
          <path d="M8 18h40v26H8z" {...soft} />
          <path d="M8 18h40v26H8z" />
          <path d="M8 38h40" strokeWidth="3.4" />
          <path d="M8 18c0-4 3-7 7-7h33v7" />
          <path d="m20 23 5 5-5 5-5-5zM36 23l5 5-5 5-5-5z" {...solid} fillOpacity={0.4} />
          <path d="m28 25 3 3-3 3-3-3z" {...solid} />
        </svg>
      );
    case "cotton": // hanging dupatta with tassels
      return (
        <svg {...p}>
          <path d="M10 10h36" />
          <path d="M14 10v28M42 10v28" />
          <path d="M14 10h28v28H14z" {...soft} />
          <path d="M14 30h28" strokeDasharray="3 3" />
          <path d="M18 38v6M23 38v6M28 38v6M33 38v6M38 38v6" />
          <path d="m28 17 4 4-4 4-4-4z" />
        </svg>
      );
    case "fabric": // fabric bolt / roll
      return (
        <svg {...p}>
          <ellipse cx="16" cy="28" rx="7" ry="16" {...soft} />
          <ellipse cx="16" cy="28" rx="7" ry="16" />
          <ellipse cx="16" cy="28" rx="2.5" ry="6" />
          <path d="M16 12h26c4 0 6 7 6 16s-2 16-6 16H16" />
          <path d="M26 12v32M34 12v32" strokeDasharray="2 3" />
        </svg>
      );
    // Gifts
    case "masala-box": // box of four masala jars
      return (
        <svg {...p}>
          <rect x="7" y="22" width="42" height="24" rx="3" {...soft} />
          <rect x="7" y="22" width="42" height="24" rx="3" />
          <path d="M12 22v-6h7v6M21 22v-8h7v8M30 22v-6h7v6M39 22v-8h7v8" />
          <path d="M7 32h42" />
        </svg>
      );
    case "pindi-box": // open festival box with snacks
      return (
        <svg {...p}>
          <path d="M8 24h40l-4 22H12z" {...soft} />
          <path d="M8 24h40l-4 22H12z" />
          <path d="M8 24 4 14h14l2 10M48 24l4-10H38l-2 10" />
          <circle cx="22" cy="20" r="5" />
          <circle cx="34" cy="20" r="5" />
          <path d="M28 14c0 0 3 3 0 6" />
        </svg>
      );
    case "trunk": // trunk / hamper with clasp
      return (
        <svg {...p}>
          <rect x="6" y="20" width="44" height="26" rx="3" {...soft} />
          <rect x="6" y="20" width="44" height="26" rx="3" />
          <path d="M6 28h44" />
          <path d="M10 20c0-6 4-10 18-10s18 4 18 10" />
          <rect x="24" y="25" width="8" height="8" rx="1.5" {...solid} />
          <path d="M14 20v26M42 20v26" />
        </svg>
      );
  }
}
