import type { Metadata } from "next";

// The bag differs for every visitor, so search engines skip it
export const metadata: Metadata = {
  title: "Your bag",
  robots: { index: false, follow: true },
};

export default function CartLayout({ children }: LayoutProps<"/cart">) {
  return children;
}
