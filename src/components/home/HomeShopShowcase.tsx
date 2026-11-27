"use client";

import React from "react";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { ProductRail } from "@/components/shop/ProductRail";
import { useHiddenProducts } from "@/lib/store/hooks";

// Short row titles; the full category names live on the shop page
const RAIL_TITLES: Record<string, string> = {
  masalas: "Masalas",
  "pindi-vantalu": "Pindi vantalu",
  handlooms: "Handlooms",
  combos: "Gift boxes",
};

export function HomeShopShowcase() {
  const hidden = useHiddenProducts();
  return (
    <div>
      {CATEGORIES.map((category) => {
        const products = PRODUCTS.filter(
          (p) => p.category === category.id && !hidden(p.id),
        );
        if (products.length === 0) return null;
        return (
          <ProductRail
            key={category.id}
            title={RAIL_TITLES[category.id] ?? category.label}
            te={category.te}
            seeAllHref={`/shop?category=${category.id}`}
            products={products}
          />
        );
      })}
    </div>
  );
}
