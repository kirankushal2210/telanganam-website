import type { Metadata } from "next";

// Checkout is personal, so search engines skip it
export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: true },
};

export default function CheckoutLayout({ children }: LayoutProps<"/checkout">) {
  return children;
}
