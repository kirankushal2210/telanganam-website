import type { Metadata } from "next";

// The wishlist differs for every visitor, so search engines skip it
export const metadata: Metadata = {
  title: "Your wishlist",
  robots: { index: false, follow: true },
};

export default function WishlistLayout({ children }: LayoutProps<"/wishlist">) {
  return children;
}
