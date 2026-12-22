import type { Metadata } from "next";
import { ProductsIndex } from "@/components/admin/ProductsIndex";

export const metadata: Metadata = { title: "Products" };

export default function AdminProductsPage() {
  return <ProductsIndex />;
}
