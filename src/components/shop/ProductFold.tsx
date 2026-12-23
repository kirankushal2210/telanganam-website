import React from "react";
import { ChevronDownIcon } from "@/components/brand/Icons";

/* One hairline row under the buying panel that opens to show more
   (Delivery, Returns, Payment, Pack information, Questions). */
export function ProductFold({ title, open = false, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="border-b border-[var(--border)]">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-medium text-[var(--text-primary)] [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDownIcon className="ui-disclosure-chevron h-4 w-4 shrink-0" />
      </summary>
      <div className="pb-4 text-[15px] leading-relaxed text-[var(--text-muted)]">{children}</div>
    </details>
  );
}
