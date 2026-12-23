import React, { Suspense } from "react";
import type { Metadata } from "next";
import { StaffSignIn } from "@/components/admin/StaffSignIn";
import { LoadingLine } from "@/components/ui/Notice";

export const metadata: Metadata = {
  title: "Staff sign-in",
  description: "Sign in to the Telangaanam staff pages.",
  robots: { index: false, follow: false },
};

export default function StaffPage() {
  return (
    <div className="container-page section-y">
      <div className="mx-auto max-w-[440px]">
        <h1 className="type-commerce-h1">Staff sign-in</h1>
        <p className="mt-2 text-[15px] text-[var(--text-muted)]">
          For the Telangaanam team: orders, enquiries, stock and prices.
        </p>
        <div className="surface-card mt-6 rounded-[var(--radius-card)] p-5 sm:p-6">
          <Suspense fallback={<LoadingLine>Loading…</LoadingLine>}>
            <StaffSignIn />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
