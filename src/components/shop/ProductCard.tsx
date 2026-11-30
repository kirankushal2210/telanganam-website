"use client";

import React from "react";
import type { Product } from "@/data/catalog";
import { ProductTile } from "@/components/shop/ProductRail";

// Same card as everywhere else on the site (one design for every product list)
export function ProductCard({ product }: { product: Product }) {
  return <ProductTile product={product} />;
}
