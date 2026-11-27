"use client";

import React, { useState } from "react";
import { ALL_VARIANTS, type CatalogVariantRef } from "@/data/skus";
import { availableQty, lowStockLimit, useStore } from "@/lib/store/store";
import {
  addBatch,
  defaultBestBefore,
  removeBatch,
  setBatchQty,
  setLowStockLimit,
  setStock,
} from "@/lib/store/inventory";
import { daysBetween, formatDay, istDate } from "@/lib/store/dates";
import type { Batch } from "@/lib/store/types";
import { BTN, BTN_SECONDARY, Badge, Card, Empty, INPUT, PageTitle } from "@/components/admin/ui";

type View = "all" | "food" | "other" | "low";

function NumberField({
  value,
  onSave,
  label,
  width = "w-20",
}: {
  value: number;
  onSave: (n: number) => void;
  label: string;
  width?: string;
}) {
  const [text, setText] = useState(String(value));
  const save = () => {
    const n = Number(text);
    if (text.trim() === "" || !Number.isFinite(n) || n < 0) setText(String(value));
    else if (n !== value) onSave(n);
  };
  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      value={text}
      aria-label={label}
      onChange={(e) => setText(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
      }}
      className={`${INPUT} ${width} tabular-nums`}
    />
  );
}

function BatchRow({ batch, today }: { batch: Batch; today: string }) {
  const days = daysBetween(today, batch.bestBefore);
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm">
      <span className="font-mono">{batch.code}</span>
      <span className="text-[var(--text-muted)]">
        Made {formatDay(batch.madeOn)} · Best before {formatDay(batch.bestBefore)}
      </span>
      {days < 0 ? (
        <Badge tone="warn">Expired, not sold</Badge>
      ) : days <= 14 ? (
        <Badge tone="warn">{days === 0 ? "Expires today" : `${days} days left`}</Badge>
      ) : null}
      <span className="ml-auto flex items-center gap-2">
        <NumberField key={`${batch.id}-${batch.qty}`} value={batch.qty} label={`Packs in batch ${batch.code}`} onSave={(n) => setBatchQty(batch.id, n)} />
        <span className="text-xs text-[var(--text-muted)]">packs</span>
        <button type="button" onClick={() => removeBatch(batch.id)} className="text-xs underline underline-offset-2 text-[var(--text-muted)] cursor-pointer">
          Remove
        </button>
      </span>
    </li>
  );
}

function AddBatchForm({ variantId, onDone }: { variantId: string; onDone: () => void }) {
  const [madeOn, setMadeOn] = useState(istDate());
  const [bestBefore, setBestBefore] = useState(defaultBestBefore(variantId, istDate()));
  const [qty, setQty] = useState("20");
  const [code, setCode] = useState("");
  return (
    <form
      className="mt-2 flex flex-wrap items-end gap-2 rounded-lg bg-[var(--surface-subtle)] p-3"
      onSubmit={(e) => {
        e.preventDefault();
        const n = Number(qty);
        if (!madeOn || !bestBefore || !Number.isFinite(n) || n <= 0 || bestBefore < madeOn) return;
        addBatch({ variantId, madeOn, bestBefore, qty: n, code });
        onDone();
      }}
    >
      <label className="grid gap-1 text-xs font-medium">
        Made on
        <input
          type="date"
          value={madeOn}
          onChange={(e) => {
            setMadeOn(e.target.value);
            if (e.target.value) setBestBefore(defaultBestBefore(variantId, e.target.value));
          }}
          className={INPUT}
        />
      </label>
      <label className="grid gap-1 text-xs font-medium">
        Best before
        <input type="date" value={bestBefore} min={madeOn} onChange={(e) => setBestBefore(e.target.value)} className={INPUT} />
      </label>
      <label className="grid gap-1 text-xs font-medium">
        Packs
        <input type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} className={`${INPUT} w-20`} />
      </label>
      <label className="grid gap-1 text-xs font-medium">
        Batch code (optional)
        <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Auto" className={`${INPUT} w-28 font-mono`} />
      </label>
      <button type="submit" className={BTN}>Add batch</button>
      <button type="button" onClick={onDone} className={BTN_SECONDARY}>Cancel</button>
    </form>
  );
}

function VariantStockCard({ item: v, today }: { item: CatalogVariantRef; today: string }) {
  const state = useStore();
  const [adding, setAdding] = useState(false);
  const available = availableQty(state, v.variant.id) ?? 0;
  const limit = lowStockLimit(state, v.variant.id);
  const batches = state.batches
    .filter((b) => b.variantId === v.variant.id)
    .sort((a, b) => a.bestBefore.localeCompare(b.bestBefore));

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px]">
          <p className="font-medium">{v.product.name} · {v.variant.label}</p>
          <p className="text-xs font-mono text-[var(--text-muted)]">{v.meta.sku}</p>
        </div>
        <Badge tone={available === 0 ? "warn" : available <= limit ? "warn" : "good"}>
          {available === 0 ? "Sold out" : `${available} available`}
        </Badge>
        {!v.meta.isFood ? (
          <label className="flex items-center gap-2 text-xs font-medium">
            In stock
            <NumberField key={`s-${available}`} value={state.stock[v.variant.id] ?? 0} label="Stock count" onSave={(n) => setStock(v.variant.id, n)} />
          </label>
        ) : null}
        <label className="flex items-center gap-2 text-xs font-medium">
          Low at
          <NumberField key={`l-${limit}`} value={limit} label="Low-stock limit" width="w-16" onSave={(n) => setLowStockLimit(v.variant.id, n)} />
        </label>
      </div>

      {v.meta.isFood ? (
        <div className="mt-3 border-t border-[var(--border)] pt-2">
          {batches.length === 0 ? (
            <p className="py-2 text-sm text-[var(--text-muted)]">No batches yet.</p>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {batches.map((b) => <BatchRow key={b.id} batch={b} today={today} />)}
            </ul>
          )}
          {adding ? (
            <AddBatchForm variantId={v.variant.id} onDone={() => setAdding(false)} />
          ) : (
            <button type="button" className={`${BTN_SECONDARY} mt-2`} onClick={() => setAdding(true)}>
              + New batch
            </button>
          )}
        </div>
      ) : null}
    </Card>
  );
}

export function AdminStock() {
  const state = useStore();
  const [view, setView] = useState<View>("all");
  const [query, setQuery] = useState("");
  const today = istDate();
  const q = query.trim().toLowerCase();

  const list = ALL_VARIANTS.filter((v) => {
    if (view === "food" && !v.meta.isFood) return false;
    if (view === "other" && v.meta.isFood) return false;
    if (view === "low" && (availableQty(state, v.variant.id) ?? 0) > lowStockLimit(state, v.variant.id)) return false;
    return !q || v.product.name.toLowerCase().includes(q) || v.meta.sku.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      <PageTitle
        title="Stock & batches"
        sub="Food is sold from its oldest batch first; expired batches are never sold. Handlooms and gift boxes use a simple count."
      />
      <div className="flex flex-wrap gap-2 items-center">
        {(
          [
            ["all", "All sizes"],
            ["food", "Food (batches)"],
            ["other", "Handlooms & gift boxes"],
            ["low", "Low or sold out"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setView(id)}
            aria-pressed={view === id}
            className={`control-transition h-8 rounded-full border px-3 text-xs font-medium cursor-pointer ${
              view === id ? "bg-[var(--accent)] border-[var(--accent)] text-white" : "border-[var(--border-strong)] hover:border-[var(--accent)]"
            }`}
          >
            {label}
          </button>
        ))}
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search product or SKU" aria-label="Search stock" className={`${INPUT} ml-auto w-full sm:w-64`} />
      </div>
      {list.length === 0 ? (
        <Empty>Nothing matches.</Empty>
      ) : (
        <div className="space-y-3">
          {list.map((v) => <VariantStockCard key={v.variant.id} item={v} today={today} />)}
        </div>
      )}
    </div>
  );
}
