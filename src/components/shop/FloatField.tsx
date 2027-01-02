"use client";

import React, { useState } from "react";

/* A boxed field with its label inside, which moves up once it is used
   (.float-field in globals.css). `help` adds the "?" at its end, which opens
   a line of explanation under the field. */
export function FloatField({
  id,
  label,
  help,
  end,
  error,
  className = "",
  children,
}: {
  // The id of the field inside
  id: string;
  label: string;
  help?: string;
  // Something at the field's end, such as the card logos
  end?: React.ReactNode;
  error?: React.ReactNode;
  className?: string;
  // The input or select, with class "ui-field" and a blank placeholder
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`grid min-w-0 content-start gap-2 ${className}`}>
      <div className="float-field">
        {children}
        <label htmlFor={id}>{label}</label>
        {end ? <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-1">{end}</span> : null}
        {help ? (
          <button
            type="button"
            aria-label={`Help: ${label}`}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center text-[var(--text-muted)]"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8M12 16.6v.1" />
            </svg>
          </button>
        ) : null}
      </div>
      {help && open ? (
        <p role="status" className="text-sm text-[var(--text-muted)]">
          {help}
        </p>
      ) : null}
      {error}
    </div>
  );
}
