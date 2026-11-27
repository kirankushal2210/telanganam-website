import React from "react";
import { SITE_CONFIG } from "@/data/config";

/**
 * Quietly discloses placeholder photography without stamping badges across photos.
 */
export function IllustrativeTag({
  inline = false,
  className = "",
}: {
  inline?: boolean;
  className?: string;
}) {
  if (!SITE_CONFIG.illustrativePhotos || !inline) return null;
  return (
    <span className={`text-xs text-[var(--text-muted)] ${className}`}>
      Photos shown are illustrative placeholders until final studio shoots.
    </span>
  );
}
