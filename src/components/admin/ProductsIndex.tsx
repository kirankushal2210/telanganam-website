"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Copy,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
} from "lucide-react";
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
import { StockCount, StockNotice, useStaffStock } from "@/components/admin/StockCount";
import { findVariant } from "@/data/skus";
import { useStore, lowStockLimit } from "@/lib/store/store";
import { useAdminStore } from "@/context/AdminStoreContext";
import {
  formatINR,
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

// A size without a count is neither low nor sold out
function sizeStatus(count: number | undefined, lowAt: number): "Low Stock" | "Out of Stock" | null {
  if (count === undefined || count > lowAt) return null;
  return count === 0 ? "Out of Stock" : "Low Stock";
}

export function ProductsIndex() {
  const { products, toggleProductActive, duplicateProduct } = useAdminStore();
  const stock = useStaffStock();
  const { counts } = stock;
  const shop = useStore();
  const [search, setSearch] = useState("");
  const [verticalFilter, setVerticalFilter] = useState<"All" | AdminVertical>("All");
  const [stockFilter, setStockFilter] = useState<StockFilter>("All");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (verticalFilter !== "All" && p.vertical !== verticalFilter) return false;
      if (stockFilter !== "All" && !p.variants.some((v) => sizeStatus(counts[v.id], lowStockLimit(shop, v.id)) === stockFilter)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q))
      );
    });
  }, [products, search, verticalFilter, stockFilter, counts, shop]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Products"
        subtitle={"Type how many packs of each size you can sell. The shop, every phone and every order use this count."}
        actions={
          <Link href="/admin/products/new">
            <LedgerButton variant="primary" size="md">
              <Plus className="size-3.5" />
              Add Product
            </LedgerButton>
          </Link>
        }
      />

      <StockNotice state={stock.state} />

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
                      <ul className="space-y-1.5">
                        {product.variants.map((v) => {
                          const status = sizeStatus(counts[v.id], lowStockLimit(shop, v.id));
                          return (
                            <li key={v.id} className="flex items-center gap-2">
                              <span className="w-24 shrink-0 text-xs leading-snug whitespace-normal text-[#3A3631]">
                                {v.label}
                                {status ? <StatusBadge status={status} className="mt-0.5" /> : null}
                              </span>
                              {findVariant(v.id) ? (
                                <StockCount variantId={v.id} name={`${product.name}, ${v.label}`} stock={stock} />
                              ) : (
                                <span className="text-xs text-[#8A8479]">Not in the shop yet</span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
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
