"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";

// Last resort: replaces the whole site, header and footer included, when the
// root layout itself fails. It can't use the site stylesheet or fonts, so the
// brand colours are set inline.
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#1f1411",
          color: "#f6eade",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
          padding: "16px",
        }}
      >
        <title>Something went wrong | Telangaanam</title>
        <main style={{ maxWidth: 520 }}>
          <p style={{ margin: 0, fontSize: 14, color: "#cdb7a8" }}>Telangaanam</p>
          <h1 style={{ margin: "8px 0 0", fontSize: 36, lineHeight: 1.15 }}>
            Something went wrong
          </h1>
          <p style={{ marginTop: 16, color: "#cdb7a8", lineHeight: 1.6 }}>
            The site couldn&apos;t load just now. Please try again in a moment.
          </p>
          <div style={{ marginTop: 28, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => retry()}
              style={{
                background: "#954d41",
                color: "#fff",
                border: 0,
                borderRadius: 4,
                minHeight: 48,
                padding: "0 24px",
                fontSize: 16,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            {/* A plain link forces a full reload of the site */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                color: "#f6eade",
                border: "1px solid #f6eade",
                borderRadius: 4,
                minHeight: 48,
                boxSizing: "border-box",
                display: "inline-flex",
                alignItems: "center",
                padding: "0 24px",
                fontSize: 16,
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Back to home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
