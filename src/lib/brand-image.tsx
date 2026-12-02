import React from "react";
import { SITE_CONFIG } from "@/data/config";

/* Pictures of the brand drawn in code (next/og): the app icon for phone
   home screens and browser tabs, and the preview image for shared links.
   Forest green with the cream canvas colour, like the footer. */

export const FOREST = "#354b35";
export const CREAM = "#ffffff";
export const TERRACOTTA = "#8b3026";

// Noto Serif Telugu for the Telugu letter in the icon, fetched once (from
// Google Fonts as TTF, which next/og can read). Offline or blocked: the
// Latin letter is drawn instead, so a build never fails on it.
let teluguFont: Promise<ArrayBuffer | null> | null = null;
export function loadTeluguFont(): Promise<ArrayBuffer | null> {
  if (!teluguFont) {
    teluguFont = (async () => {
      try {
        const css = await fetch("https://fonts.googleapis.com/css2?family=Noto+Serif+Telugu:wght@600&text=%E0%B0%A4%E0%B1%86%E0%B0%B2%E0%B0%82%E0%B0%97%E0%B0%BE%E0%B0%A3%E0%B0%82%20%E0%B0%85%E0%B0%82%E0%B0%A4%E0%B0%BE,%20%E0%B0%92%E0%B0%95%E0%B1%8D%E0%B0%95%20%E0%B0%9A%E0%B1%8B%E0%B0%9F", {
          // No browser user agent: Google answers with TTF links
          headers: { "User-Agent": "node" },
          signal: AbortSignal.timeout(5000),
        }).then((r) => (r.ok ? r.text() : ""));
        const url = css.match(/src:\s*url\((https:[^)]+\.ttf)\)/)?.[1];
        if (!url) return null;
        const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
        return res.ok ? await res.arrayBuffer() : null;
      } catch {
        return null;
      }
    })();
  }
  return teluguFont;
}

export function fontOptions(data: ArrayBuffer | null) {
  return data ? { fonts: [{ name: "Noto Serif Telugu", data, weight: 600 as const, style: "normal" as const }] } : {};
}

// The square mark: a cream square on forest green with the first Telugu
// letter of the name (or a T), and a turmeric-coloured ikat diamond
export function BrandMark({ size, telugu, rounded = true }: { size: number; telugu: boolean; rounded?: boolean }) {
  // Home-screen icons fill the square (phones round the corners themselves)
  const radius = rounded ? Math.round(size * 0.22) : 0;
  const letter = telugu ? "తె" : "T";
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: FOREST,
        borderRadius: radius,
        position: "relative",
        fontFamily: telugu ? "Noto Serif Telugu" : "serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: size * 0.18,
          height: size * 0.18,
          top: size * 0.12,
          right: size * 0.12,
          background: "#e0a526",
          transform: "rotate(45deg)",
        }}
      />
      <div
        style={{
          display: "flex",
          color: CREAM,
          fontSize: size * (telugu ? 0.5 : 0.62),
          fontWeight: 600,
          lineHeight: 1,
          marginTop: telugu ? size * 0.04 : 0,
        }}
      >
        {letter}
      </div>
    </div>
  );
}

// The link-preview card: name, Telugu name and tagline on forest green
export function BrandCard({ telugu }: { telugu: boolean }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: FOREST,
        color: CREAM,
        padding: 72,
        alignItems: "center",
        justifyContent: "space-between",
        fontFamily: telugu ? "Noto Serif Telugu, serif" : "serif",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}>
        <div style={{ display: "flex", fontSize: 112, fontWeight: 600, letterSpacing: -2, lineHeight: 1 }}>
          {SITE_CONFIG.brandName}
        </div>
        {telugu ? (
          <div style={{ display: "flex", fontSize: 48, marginTop: 18, opacity: 0.9 }}>{SITE_CONFIG.brandTelugu}</div>
        ) : null}
        <div style={{ display: "flex", fontSize: 38, marginTop: 36, opacity: 0.85, lineHeight: 1.3 }}>
          {SITE_CONFIG.tagline} Masalas, pindi vantalu, Pochampally handlooms, catering and pandugas.
        </div>
      </div>
      <BrandMark size={260} telugu={telugu} />
    </div>
  );
}
