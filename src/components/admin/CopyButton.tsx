"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { m } from "motion/react";
import { cn } from "cn";

export function CopyButton({
  value,
  label,
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <m.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={handleCopy}
      aria-label={label ?? `Copy ${value}`}
      title={copied ? "Copied" : (label ?? "Copy")}
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded text-[#6B665E] transition-colors hover:bg-[#EFECE5] hover:text-[#141311]",
        copied && "text-[#285943]",
        className,
      )}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </m.button>
  );
}
