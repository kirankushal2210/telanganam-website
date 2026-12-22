"use client";

import React from "react";
import { m, type HTMLMotionProps } from "motion/react";
import { cn } from "cn";

export const LEDGER_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 36,
  mass: 0.7,
};

interface LedgerButtonProps extends HTMLMotionProps<"button"> {
  variant?: "primary" | "outline" | "quiet" | "leaf" | "kumkum";
  size?: "xs" | "sm" | "md";
}

export function LedgerButton({
  variant = "outline",
  size = "sm",
  className,
  type = "button",
  ...props
}: LedgerButtonProps) {
  return (
    <m.button
      type={type}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.14 }}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141311] disabled:pointer-events-none disabled:opacity-45",
        size === "xs" && "h-7 px-2.5 text-[11px]",
        size === "sm" && "h-8 px-3 text-xs",
        size === "md" && "h-9 px-3.5 text-[13px]",
        variant === "primary" && "bg-[#141311] text-[#F6F4EF] hover:bg-[#2A2723]",
        variant === "outline" &&
          "border border-[#E6E2D8] bg-white text-[#141311] hover:border-[#CFC8BA] hover:bg-[#FAF8F4]",
        variant === "quiet" && "text-[#6B665E] hover:bg-[#ECE8DF] hover:text-[#141311]",
        variant === "leaf" &&
          "border border-[#285943]/25 bg-[#285943]/8 text-[#285943] hover:bg-[#285943] hover:text-white",
        variant === "kumkum" &&
          "border border-[#B9382C]/25 bg-[#B9382C]/8 text-[#B9382C] hover:bg-[#B9382C] hover:text-white",
        className,
      )}
      {...props}
    />
  );
}

export function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  className,
}: {
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (next: T) => void;
  layoutId: string;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center rounded-md border border-[#E6E2D8] bg-[#EFECE5]/80 p-0.5",
        className,
      )}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "relative inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[5px] px-2.5 text-xs font-medium whitespace-nowrap transition-colors",
              active ? "text-[#141311]" : "text-[#6B665E] hover:text-[#141311]",
            )}
          >
            {active ? (
              <m.span
                layoutId={layoutId}
                transition={LEDGER_SPRING}
                className="absolute inset-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(20,19,17,0.08)]"
              />
            ) : null}
            <span className="relative z-10">{opt.label}</span>
            {opt.count !== undefined ? (
              <span
                className={cn(
                  "relative z-10 font-mono text-[10px] tabular-nums",
                  active ? "text-[#6B665E]" : "text-[#8A8479]",
                )}
              >
                {opt.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export const HERITAGE_HEX = {
  kumkum: "#B9382C",
  turmeric: "#C58B2A",
  indigo: "#2C4A6E",
  leaf: "#285943",
  obsidian: "#141311",
  stone: "#6B665E",
} as const;
