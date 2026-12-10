import React from "react";
import { AlertIcon } from "@/components/brand/Icons";

// The message under a field that needs fixing: red text plus an icon (never
// colour alone), 14px, linked to its field through `id` + aria-describedby.
// `tone="inverse"` is for the dark footer, where the default red is ~2.8:1
// (P13): it uses --semantic-error-on-dark instead.
export function FieldError({
  id,
  tone = "default",
  children,
}: {
  id?: string;
  tone?: "default" | "inverse";
  children?: React.ReactNode;
}) {
  if (!children) return null;
  return (
    <span
      id={id}
      className={`flex items-start gap-1.5 text-sm font-medium ${
        tone === "inverse" ? "text-[var(--semantic-error-on-dark)]" : "text-[var(--semantic-error)]"
      }`}
    >
      <AlertIcon className="mt-0.5 w-4 h-4 shrink-0" />
      <span>{children}</span>
    </span>
  );
}
