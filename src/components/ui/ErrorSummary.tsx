"use client";

import React from "react";
import { AlertIcon } from "@/components/brand/Icons";

/* Error summary (spec §12, P17; CO-15, CO-22, RV-4): sits directly above the
   submit button (checkout) or at the top of the form (review). No
   `role="alert"`: on a failed submit the page moves focus to the heading
   (pass `headingRef`, then `headingRef.current?.focus()`), so it is read once.
   One link per problem, in form order, text "{field label}: {error}" (CO-22).
   Each link focuses its field (`fieldId` = the input's id; the global
   `scroll-margin-top: var(--header-h)` clears the pinned header). Render
   nothing when `items` is empty: it disappears as fields are fixed. The
   submit button is never disabled. Server errors keep a `<Notice tone="error">`. */

export interface ErrorSummaryItem {
  fieldId: string;
  label: string;
  message: string;
}

export function ErrorSummary({
  heading,
  items,
  headingRef,
  className = "",
}: {
  /** CO-15 / RV-4, e.g. "2 things to fix before you place the order." */
  heading: string;
  items: ErrorSummaryItem[];
  headingRef?: React.Ref<HTMLHeadingElement>;
  className?: string;
}) {
  if (items.length === 0) return null;
  const go = (e: React.MouseEvent, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.focus();
    el.scrollIntoView({ block: "center", behavior: "auto" });
  };
  return (
    <div className={`ui-error-summary ${className}`}>
      <h2 ref={headingRef} tabIndex={-1}>
        <AlertIcon className="mt-0.5 w-5 h-5 shrink-0" />
        <span>{heading}</span>
      </h2>
      <ul className="mt-2 grid pl-7">
        {items.map((it) => (
          <li key={it.fieldId}>
            <a href={`#${it.fieldId}`} onClick={(e) => go(e, it.fieldId)}>
              {it.label}: {it.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
