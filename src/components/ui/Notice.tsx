import React from "react";
import { AlertIcon, CheckIcon } from "@/components/brand/Icons";
import { Spinner } from "@/components/ui/Button";

/* Boxes for messages (spec §12, P17). All are built from existing tokens.
   <Notice tone="info">     sand box, 15px: partial states, help boxes, the
                            payment and abroad notes. Put the one next step
                            in `action` (a ButtonLink quiet, on its own line
                            at its full 44px) or write a `.text-link` in the
                            sentence. `role="status"` only when it appears
                            after an action.
   <Notice tone="error">    form alert: `role="alert"` by default (server
                            errors after submit)
   <Notice tone="accent">   failed payment (OC-9): accent tint, `role="alert"`
   <Notice tone="success">  positive tint, check icon. When focus moves to its
                            heading (booking, track, review thanks) give it
                            no role; otherwise `role="status"`.
   `icon` overrides the icon; `icon={null}` (info) shows none (the catering
   dish summary). */

type Tone = "info" | "error" | "accent" | "success";

export function Notice({
  tone = "info",
  icon,
  role,
  id,
  action,
  className = "",
  children,
}: {
  tone?: Tone;
  icon?: React.ReactNode;
  role?: "status" | "alert";
  id?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const defaultRole = tone === "error" || tone === "accent" ? "alert" : undefined;
  const glyph =
    icon !== undefined ? icon : tone === "error" || tone === "accent" ? <AlertIcon className="w-5 h-5" /> : tone === "success" ? <CheckIcon className="w-5 h-5" /> : null;
  return (
    <div id={id} role={role ?? defaultRole} className={`ui-notice ui-notice--${tone} ${className}`}>
      {glyph}
      <div className="min-w-0 flex-1">
        {children}
        {action ? <div className="-ml-1 mt-1">{action}</div> : null}
      </div>
    </div>
  );
}

/* Loading line (spec §12): a polite status in the content's reserved space;
   the spinner appears after 400ms. Give it the height the content will take. */
export function LoadingLine({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p role="status" className={`ui-loading-line flex items-center gap-2 text-[15px] text-[var(--text-muted)] ${className}`}>
      <Spinner />
      {children}
    </p>
  );
}
