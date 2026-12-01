"use client";

import React from "react";

const PATH =
  "M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z";

// Read-only stars, e.g. 4.3 shows four full stars and a third of the fifth
export function Stars({ value, size = 16, label }: { value: number; size?: number; label?: string }) {
  return (
    <span
      role="img"
      aria-label={label ?? `${value} out of 5 stars`}
      className="inline-flex items-center gap-0.5 align-middle"
    >
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            <defs>
              <linearGradient id={`st-${i}-${Math.round(fill * 100)}`}>
                <stop offset={`${fill * 100}%`} stopColor="var(--brand-line)" />
                <stop offset={`${fill * 100}%`} stopColor="transparent" />
              </linearGradient>
            </defs>
            <path
              d={PATH}
              fill={`url(#st-${i}-${Math.round(fill * 100)})`}
              stroke="var(--brand-line)"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </span>
  );
}

// Star picker: five radio buttons, so it works with a keyboard and screen readers
export function StarInput({
  name,
  value,
  onChange,
  legend,
  size = 30,
  invalid = false,
}: {
  name: string;
  value: number;
  onChange: (n: number) => void;
  legend: string;
  size?: number;
  invalid?: boolean;
}) {
  const words = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
  return (
    <fieldset aria-invalid={invalid || undefined}>
      <legend className="text-sm font-medium text-[var(--text-primary)]">{legend}</legend>
      <div className="mt-1.5 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer rounded focus-within:outline focus-within:outline-2 focus-within:outline-[var(--accent)]">
            <input
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="sr-only"
            />
            <span className="sr-only">{`${n} star${n > 1 ? "s" : ""}, ${words[n]}`}</span>
            <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
              <path
                d={PATH}
                fill={n <= value ? "var(--brand-line)" : "transparent"}
                stroke={invalid ? "var(--accent)" : "var(--brand-line)"}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
          </label>
        ))}
        <span className="ml-2 text-sm text-[var(--text-muted)]" aria-hidden="true">
          {value ? words[value] : ""}
        </span>
      </div>
    </fieldset>
  );
}
