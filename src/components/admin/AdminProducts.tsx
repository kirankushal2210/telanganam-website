"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { getVariantMeta } from "@/data/skus";
import { effectivePrice, isHidden, useStore } from "@/lib/store/store";
import { setHidden, setPrice } from "@/lib/store/inventory";
import { formatInr } from "@/lib/format";
import { BTN_SECONDARY, Badge, Card, INPUT, PageTitle, TD, TH, TableWrap } from "@/components/admin/ui";

function PriceCell({
  variantId,
  catalogPrice,
  current,
}: {
  variantId: string;
  catalogPrice: number | null;
  current: number | null;
}) {
  const [value, setValue] = useState(current === null ? "" : String(current));
  const changed = current !== catalogPrice;
  const save = () => {
    const n = Number(value);
    if (value.trim() === "" || !Number.isFinite(n) || n <= 0) {
      setValue(current === null ? "" : String(current));
      return;
    }
    setPrice(variantId, n);
  };
  return (
    <div className="flex items-center gap-2">
      <span className="text-[var(--text-muted)]">₹</span>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        aria-label="Selling price"
        className={`${INPUT} w-24 tabular-nums`}
      />
      {changed ? (
        <button
          type="button"
          onClick={() => {
            setPrice(variantId, null);
            setValue(catalogPrice === null ? "" : String(catalogPrice));
          }}
          className="text-xs underline underline-offset-2 text-[var(--text-muted)] cursor-pointer"
        >
          Reset to {catalogPrice === null ? "—" : formatInr(catalogPrice)}
        </button>
      ) : null}
    </div>
  );
}

export function AdminProducts() {
  const state = useStore();
  const [category, setCategory] = useState<string>("all");

  const products = PRODUCTS.filter((p) => category === "all" || p.category === category);

  return (
    <div className="space-y-5">
      <PageTitle
        title="Products & prices"
        sub="Price changes show on the shop straight away. Hidden products leave the shop but keep their stock and history."
      />

      <div className="flex flex-wrap gap-2">
        {[{ id: "all", label: "All" }, ...CATEGORIES.map((c) => ({ id: c.id, label: c.label }))].map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            aria-pressed={category === c.id}
            className={`control-transition h-8 rounded-full border px-3 text-xs font-medium cursor-pointer ${
              category === c.id ? "bg-[var(--accent)] border-[var(--accent)] text-white" : "border-[var(--border-strong)] hover:border-[var(--accent)]"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {products.map((product) => {
          const hidden = isHidden(state, product.id);
          return (
            <Card key={product.id}>
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <div className="relative size-12 rounded-lg overflow-hidden bg-[var(--surface-subtle)] shrink-0">
                  <Image src={product.image} alt="" fill sizes="48px" className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium">
                    <Link href={`/shop/${product.slug}`} className="hover:underline">{product.name}</Link>{" "}
                    <span lang="te" className="font-telugu text-sm text-[var(--text-muted)]">{product.te}</span>
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {CATEGORIES.find((c) => c.id === product.category)?.label}
                  </p>
                </div>
                {hidden ? <Badge tone="warn">Hidden from shop</Badge> : <Badge tone="good">On the shop</Badge>}
                <button type="button" className={BTN_SECONDARY} onClick={() => setHidden(product.id, !hidden)}>
                  {hidden ? "Show on shop" : "Hide from shop"}
                </button>
              </div>
              <TableWrap>
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className={TH}>Size</th>
                    <th className={TH}>SKU</th>
                    <th className={TH}>Ship weight</th>
                    <th className={TH}>HSN · GST</th>
                    <th className={TH}>Selling price</th>
                  </tr>
                </thead>
                <tbody>
                  {product.variants.map((v) => {
                    const meta = getVariantMeta(v.id);
                    const current = effectivePrice(state, v.id, v.price);
                    return (
                      <tr key={v.id} className="border-b border-[var(--border)] last:border-0">
                        <td className={TD}>{v.label}</td>
                        <td className={`${TD} font-mono text-xs whitespace-nowrap`}>{meta?.sku}</td>
                        <td className={`${TD} tabular-nums whitespace-nowrap`}>{meta ? `${meta.weightGrams} g` : "—"}</td>
                        <td className={`${TD} whitespace-nowrap`}>{meta ? `${meta.hsn} · ${meta.gstRate}%` : "—"}</td>
                        <td className={TD}>
                          <PriceCell key={`${v.id}-${current}`} variantId={v.id} catalogPrice={v.price} current={current} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </TableWrap>
            </Card>
          );
        })}
      </div>

      <p className="text-xs text-[var(--text-muted)]">
        HSN codes and GST rates are working values; confirm them with your CA before the first GST invoice.
        Adding new products and photos comes with the database.
      </p>
    </div>
  );
}
