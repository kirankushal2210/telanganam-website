"use client";

import React, { useEffect, useState } from "react";

/* A number whose digits roll to their new value when it changes (playbook
   ch. 07 "numbers that roll"): the bag and checkout totals. Takes the text
   already formatted ("₹1,240"), so currency and grouping stay as they are.
   - No roll on the first render: the transition is switched on after mount.
   - Digits line up from the right, so ₹999 → ₹1,040 rolls the units into
     place and the new thousands digit simply appears.
   - The real text is in the page once (for screen readers, copy and
     search); the moving columns draw their digits with CSS content, so
     they add nothing to the page's text.
   - Under prefers-reduced-motion the global rule makes the roll instant.
   Styles: .roll, .roll-digit and .roll-char in globals.css. */

export function RollingNumber({ value, className }: { value: string; className?: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // One frame after mount, so the first paint never animates
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const chars = Array.from(value);
  return (
    <span className={className}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className={`roll${ready ? " roll-ready" : ""}`}>
        {chars.map((c, i) => {
          // Key from the right so a new leading digit doesn't re-key the rest
          const key = chars.length - i;
          return /\d/.test(c) ? (
            <span key={key} className="roll-digit" data-d={c}>
              <span style={{ "--d": Number(c) } as React.CSSProperties} />
            </span>
          ) : (
            <span key={key} className="roll-char" data-c={c} />
          );
        })}
      </span>
    </span>
  );
}
