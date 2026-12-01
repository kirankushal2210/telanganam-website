import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ReviewForm } from "@/components/reviews/ReviewForm";

export const metadata: Metadata = {
  title: "Write a review",
  description: "Review a product you bought from Telanganam.",
  // Opened from a private order link: keep it out of search results
  robots: { index: false, follow: false },
};

export default function ReviewPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[760px] px-4 sm:px-8 py-16 text-sm text-[var(--text-muted)]">Loading…</div>
      }
    >
      <ReviewForm />
    </Suspense>
  );
}
