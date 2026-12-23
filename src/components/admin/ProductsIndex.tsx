"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Copy,
  ExternalLink,
  Minus,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
} from "lucide-react";
import { m } from "motion/react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { LedgerButton, SegmentedToggle } from "@/components/admin/LedgerPrimitives";
import { useAdminStore } from "@/context/AdminStoreContext";
import {
  formatINR,
  getStockStatus,
  type AdminProduct,
  type AdminVertical,
} from "@/lib/admin-mock";

const CATEGORY_TABS: { value: "All" | AdminVertical; label: string }[] = [
  { value: "All", label: "All" },
  { value: "Kitchen", label: "Kitchen" },
  { value: "Handlooms", label: "Handlooms" },
  { value: "Gift Boxes", label: "Gift Boxes" },
];

const STOCK_FILTERS = [
  { value: "All", label: "All Stock" },
  { value: "Low Stock", label: "Low" },
  { value: "Out of Stock", label: "Out" },
] as const;
type StockFilter = (typeof STOCK_FILTERS)[number]["value"];

function priceRangeLabel(product: AdminProduct): string {
  const prices = product.variants.map((v) => v.pricePaise).filter((p) => p > 0);
  if (prices.length === 0) return "—";
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? formatINR(min) : `${formatINR(min)} – ${formatINR(max)}`;
}

export function ProductsIndex() {
  const { products, toggleProductActive, duplicateProduct, adjustVariantStock } = useAdminStore();
  const [search, setSearch] = useState("");
  const [verticalFilter, setVerticalFilter] = useState<"All" | AdminVertical>("All");
  const [stockFilter, setStockFilter] = useState<StockFilter>("All");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (verticalFilter !== "All" && p.vertical !== verticalFilter) return false;
      const status = getStockStatus(p);
      if (stockFilter === "Low Stock" && status !== "Low Stock") return false;
      if (stockFilter === "Out of Stock" && status !== "Out of Stock") return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q))
      );
    });
  }, [products, search, verticalFilter, stockFilter]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Products"
        subtitle={`${products.length} catalog SKUs · Inline stock steppers sync live with the Loom Vault`}
        actions={
          <Link href="/admin/products/new">
            <LedgerButton variant="primary" size="md">
              <Plus className="size-3.5" />
              Add Product
            </LedgerButton>
          </Link>
        }
      />

      <div className="ledger-panel flex flex-col gap-3 p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedToggle
            layoutId="products-vertical-pill"
            ariaLabel="Product vertical"
            value={verticalFilter}
            onChange={setVerticalFilter}
            options={CATEGORY_TABS}
          />
          <SegmentedToggle
            layoutId="products-stock-pill"
            ariaLabel="Stock filter"
            value={stockFilter}
            onChange={(v) => setStockFilter(v as StockFilter)}
            options={STOCK_FILTERS.map((f) => ({ value: f.value, label: f.label }))}
          />
        </div>

        <div className="relative w-full lg:max-w-[260px]">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#8A8479]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, slug, or SKU…"
            className="h-8 border-[#E6E2D8] bg-[#FAF8F4] pl-8 text-xs focus:bg-white"
          />
        </div>
      </div>

      <div className="ledger-panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#FAF8F4] hover:bg-[#FAF8F4]">
              <TableHead className="px-4 text-[10.5px] font-medium tracking-[0.06em] text-[#6B665E] uppercase">
                Product
              </TableHead>
              <TableHead className="text-[10.5px] font-medium tracking-[0.06em] text-[#6B665E] uppercase">
                Vertical &amp; Type
              </TableHead>
              <TableHead className="text-[10.5px] font-medium tracking-[0.06em] text-[#6B665E] uppercase">
                Price Range
              </TableHead>
              <TableHead className="text-[10.5px] font-medium tracking-[0.06em] text-[#6B665E] uppercase">
                Stock
              </TableHead>
              <TableHead className="text-[10.5px] font-medium tracking-[0.06em] text-[#6B665E] uppercase">
                Active
              </TableHead>
              <TableHead className="w-12 px-4 text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-xs text-[#6B665E]">
                  No products match your filters.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((product) => {
                const primaryVariant =
                  product.variants.find((v) => v.isOneOfOne) ?? product.variants[0];
                const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
                const stockStatus = getStockStatus(product);
                const isOneOfOne = product.variants.some((v) => v.isOneOfOne);

                return (
                  <TableRow key={product.id} className="ledger-row group">
                    <TableCell className="px-4 py-2.5">
                      <Link href={`/admin/products/${product.id}`} className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.images[0] ?? "/images/mutton-masala.jpg"}
                          alt={product.name}
                          className="size-10 shrink-0 rounded-md border border-[#E6E2D8] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-[#141311] group-hover:underline">
                            {product.name}
                          </p>
                          <p className="ledger-mono truncate text-[11px] text-[#8A8479]">
                            /{product.slug}
                          </p>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell className="py-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs text-[#3A3631]">{product.vertical}</span>
                        <span className="rounded border border-[#E6E2D8] bg-[#FAF8F4] px-1.5 py-0.5 text-[10.5px] text-[#6B665E]">
                          {product.productType}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-2.5">
                      <div className="ledger-mono text-xs font-medium text-[#141311]">
                        {priceRangeLabel(product)}
                      </div>
                      <div className="ledger-mono text-[10.5px] text-[#8A8479]">
                        {product.variants.length} {product.variants.length === 1 ? "variant" : "variants"}
                      </div>
                    </TableCell>
                    <TableCell className="py-2.5">
                      <div className="flex items-center gap-2">
                        {primaryVariant ? (
                          <div className="inline-flex items-center rounded-md border border-[#E6E2D8] bg-[#FAF8F4]">
                            <m.button
                              type="button"
                              whileTap={{ scale: 0.88 }}
                              onClick={() => adjustVariantStock(product.id, primaryVariant.id, -1)}
                              aria-label={`Decrease stock for ${product.name}`}
                              className="flex size-6 cursor-pointer items-center justify-center text-[#6B665E] hover:text-[#141311]"
                            >
                              <Minus className="size-3" />
                            </m.button>
                            <span className="ledger-mono min-w-[26px] text-center text-xs font-medium text-[#141311]">
                              {totalStock}
                            </span>
                            <m.button
                              type="button"
                              whileTap={{ scale: 0.88 }}
                              onClick={() => adjustVariantStock(product.id, primaryVariant.id, 1)}
                              aria-label={`Increase stock for ${product.name}`}
                              className="flex size-6 cursor-pointer items-center justify-center text-[#6B665E] hover:text-[#141311]"
                            >
                              <Plus className="size-3" />
                            </m.button>
                          </div>
                        ) : null}
                        {isOneOfOne ? (
                          <StatusBadge status="1-of-1" />
                        ) : stockStatus !== "In Stock" ? (
                          <StatusBadge status={stockStatus} />
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="py-2.5">
                      <Switch
                        checked={product.active}
                        onCheckedChange={(checked) => toggleProductActive(product.id, checked)}
                        aria-label={`Toggle ${product.name} active`}
                      />
                    </TableCell>
                    <TableCell className="px-4 py-2.5 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className="inline-flex size-7 cursor-pointer items-center justify-center rounded text-[#6B665E] hover:bg-[#EFECE5] hover:text-[#141311]"
                          >
                            <MoreHorizontal className="size-4" />
                            <span className="sr-only">Actions</span>
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="admin-theme w-44">
                          <DropdownMenuItem asChild>
                            <Link href={`/admin/products/${product.id}`}>
                              <Pencil className="size-3.5" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => duplicateProduct(product.id)}>
                            <Copy className="size-3.5" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem asChild>
                            <a href={`/shop/${product.slug}`} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="size-3.5" />
                              View on Storefront
                            </a>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
