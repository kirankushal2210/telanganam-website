import React, { Suspense } from "react";
import type { Metadata } from "next";
import { LoadingLine } from "@/components/ui/Notice";
import { ReviewForm } from "@/components/reviews/ReviewForm";

export const metadata: Metadata = {
  title: "Write a review",
  description: "Review a product you bought from Telangaanam.",
  // Opened from a private order link: keep it out of search results
  robots: { index: false, follow: false },
};

export default function ReviewPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page min-h-[60vh] py-16">
          <LoadingLine>Checking your order…</LoadingLine>
        </div>
      }
    >
      <ReviewForm />
    </Suspense>
  );
}
