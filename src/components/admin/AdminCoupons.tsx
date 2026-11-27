"use client";

import React, { useState } from "react";
import { useStore } from "@/lib/store/store";
import { saveCoupon, setCouponActive } from "@/lib/store/inventory";
import { formatDay, istDate } from "@/lib/store/dates";
import { formatInr } from "@/lib/format";
import { BTN, BTN_SECONDARY, Badge, Card, Empty, INPUT, PageTitle, TD, TH, TableWrap } from "@/components/admin/ui";

export function AdminCoupons() {
  const state = useStore();
  const today = istDate();
  const [code, setCode] = useState("");
  const [kind, setKind] = useState<"percent" | "flat">("percent");
  const [value, setValue] = useState("10");
  const [minOrder, setMinOrder] = useState("0");
  const [expiresOn, setExpiresOn] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [error, setError] = useState("");

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    const v = Number(value);
    const min = Number(minOrder || 0);
    const limit = usageLimit.trim() ? Number(usageLimit) : null;
    if (!/^[A-Z0-9]{3,20}$/.test(c)) return setError("Use 3–20 letters or numbers, no spaces.");
    if (!Number.isFinite(v) || v <= 0 || (kind === "percent" && v > 90)) return setError(kind === "percent" ? "Percent must be 1–90." : "Enter the rupee amount.");
    if (!Number.isFinite(min) || min < 0) return setError("Check the minimum order.");
    if (limit !== null && (!Number.isFinite(limit) || limit < 1)) return setError("Usage limit must be 1 or more, or empty.");
    if (state.coupons.some((x) => x.code === c)) return setError("That code already exists.");
    saveCoupon({ code: c, kind, value: v, minOrder: min, expiresOn: expiresOn || null, usageLimit: limit, active: true });
    setError("");
    setCode("");
  };

  return (
    <div className="space-y-5">
      <PageTitle title="Coupons" sub="Codes work at checkout straight away. Turn one off to stop it without losing its history." />

      <Card>
        <h2 className="font-medium mb-3">New coupon</h2>
        <form onSubmit={create} className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-xs font-medium">Code<input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="SANKRANTI15" className={`${INPUT} w-40 font-mono uppercase`} /></label>
          <label className="grid gap-1 text-xs font-medium">Type
            <select value={kind} onChange={(e) => setKind(e.target.value as "percent" | "flat")} className={INPUT}>
              <option value="percent">Percent off</option>
              <option value="flat">Rupees off</option>
            </select>
          </label>
          <label className="grid gap-1 text-xs font-medium">{kind === "percent" ? "Percent" : "Amount ₹"}<input type="number" min={1} value={value} onChange={(e) => setValue(e.target.value)} className={`${INPUT} w-24`} /></label>
          <label className="grid gap-1 text-xs font-medium">Minimum order ₹<input type="number" min={0} value={minOrder} onChange={(e) => setMinOrder(e.target.value)} className={`${INPUT} w-28`} /></label>
          <label className="grid gap-1 text-xs font-medium">Last valid day<input type="date" min={today} value={expiresOn} onChange={(e) => setExpiresOn(e.target.value)} className={INPUT} /></label>
          <label className="grid gap-1 text-xs font-medium">Usage limit<input type="number" min={1} value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} placeholder="No limit" className={`${INPUT} w-28`} /></label>
          <button type="submit" className={BTN}>Create</button>
        </form>
        {error ? <p role="alert" className="mt-2 text-sm font-medium text-[var(--accent-text)]">{error}</p> : null}
      </Card>

      <Card>
        {state.coupons.length === 0 ? (
          <Empty>No coupons yet.</Empty>
        ) : (
          <TableWrap>
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className={TH}>Code</th><th className={TH}>Discount</th><th className={TH}>Minimum</th>
                <th className={TH}>Valid until</th><th className={TH}>Used</th><th className={TH}>Status</th><th className={TH}></th>
              </tr>
            </thead>
            <tbody>
              {state.coupons.map((c) => {
                const expired = Boolean(c.expiresOn && today > c.expiresOn);
                const usedUp = c.usageLimit !== null && c.used >= c.usageLimit;
                return (
                  <tr key={c.code} className="border-b border-[var(--border)]">
                    <td className={`${TD} font-mono`}>{c.code}</td>
                    <td className={TD}>{c.kind === "percent" ? `${c.value}% off` : `${formatInr(c.value)} off`}</td>
                    <td className={`${TD} tabular-nums`}>{c.minOrder ? formatInr(c.minOrder) : "None"}</td>
                    <td className={`${TD} whitespace-nowrap`}>{c.expiresOn ? formatDay(c.expiresOn) : "No end date"}</td>
                    <td className={`${TD} tabular-nums`}>{c.used}{c.usageLimit !== null ? ` / ${c.usageLimit}` : ""}</td>
                    <td className={TD}>
                      <Badge tone={c.active && !expired && !usedUp ? "good" : "neutral"}>
                        {!c.active ? "Off" : expired ? "Expired" : usedUp ? "Used up" : "Live"}
                      </Badge>
                    </td>
                    <td className={TD}>
                      <button type="button" className={BTN_SECONDARY} onClick={() => setCouponActive(c.code, !c.active)}>
                        {c.active ? "Turn off" : "Turn on"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </Card>
    </div>
  );
}
