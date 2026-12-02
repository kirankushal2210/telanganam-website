"use client";

import React from "react";
import { LazyMotion, MotionConfig } from "motion/react";

// The animation features arrive in their own small file after the page is
// interactive (see src/lib/motion-features.ts). `strict` makes sure every
// animated element uses the lightweight `m` component, not `motion`.
const loadFeatures = () => import("@/lib/motion-features").then((r) => r.default);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
