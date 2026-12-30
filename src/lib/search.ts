import { PRODUCTS, type Product } from "@/data/catalog";

// Catalog search used by the header and the All products page: English and
// Telugu names, short description, ingredients/material and pairing tags
export function matchesQuery(p: Product, query: string) {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) return true;
  return (
    p.name.toLowerCase().includes(q) ||
    p.te.includes(raw) ||
    p.shortDesc.toLowerCase().includes(q) ||
    p.ingredientsOrMaterial.some((i) => i.toLowerCase().includes(q)) ||
    p.pairingTags.some((t) => t.toLowerCase().includes(q))
  );
}

// hidden: products staff took off the site
export function searchCatalog(query: string, hidden: (productId: string) => boolean = () => false) {
  if (!query.trim()) return [];
  return PRODUCTS.filter((p) => !hidden(p.id) && matchesQuery(p, query));
}
