import React from "react";
import { AlertIcon } from "@/components/brand/Icons";

// The message under a field that needs fixing: red text plus an icon (never
// colour alone), 14px, linked to its field through `id` + aria-describedby
export function FieldError({ id, children }: { id?: string; children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <span id={id} className="flex items-start gap-1.5 text-sm font-medium text-[var(--semantic-error)]">
      <AlertIcon className="mt-0.5 w-4 h-4 shrink-0" />
      <span>{children}</span>
    </span>
  );
}
