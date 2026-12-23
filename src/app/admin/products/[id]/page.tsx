import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { MOCK_PRODUCTS } from "@/lib/admin-mock";

export const metadata: Metadata = { title: "Edit Product" };

export function generateStaticParams() {
  return MOCK_PRODUCTS.map((p) => ({ id: p.id }));
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = MOCK_PRODUCTS.find((p) => p.id === id || p.slug === id);
  if (!product) notFound();
  return <ProductForm mode="edit" initialProduct={product} />;
}
