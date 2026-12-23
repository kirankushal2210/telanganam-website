"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/admin/PageHeader";
import { CopyButton } from "@/components/admin/CopyButton";
import { LedgerButton } from "@/components/admin/LedgerPrimitives";
import { useAdminStore } from "@/context/AdminStoreContext";
import { formatINR, formatShortDate, type AdminCoupon } from "@/lib/admin-mock";

export function CouponsManager() {
  const { coupons, toggleCouponActive, createCoupon, deleteCoupon } = useAdminStore();
  const [open, setOpen] = useState(false);

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "flat">("percent");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderInr, setMinOrderInr] = useState("999");
  const [maxUses, setMaxUses] = useState("100");
  const [expiresAt, setExpiresAt] = useState("2027-03-31");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (!cleaned) {
      toast.error("Enter a valid coupon code.");
      return;
    }
    const created: AdminCoupon = {
      id: `cpn-${Date.now().toString(36)}`,
      code: cleaned,
      discountType,
      discountValue: Math.max(1, Number(discountValue) || 1),
      minOrderPaise: Math.max(0, Math.round(Number(minOrderInr) || 0)) * 100,
      usedCount: 0,
      maxUses: Math.max(1, Number(maxUses) || 1),
      expiresAt,
      active: true,
    };
    createCoupon(created);
    setOpen(false);
    setCode("");
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Coupons"
        subtitle="Promotional codes across Kitchen, Handlooms, and Gift Boxes"
        actions={
          <LedgerButton variant="primary" size="md" onClick={() => setOpen(true)}>
            <Plus className="size-3.5" />
            Create Coupon
          </LedgerButton>
        }
      />

      <div className="ledger-panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#FAF8F4] hover:bg-[#FAF8F4]">
              <TableHead className="px-4 text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Code</TableHead>
              <TableHead className="text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Discount</TableHead>
              <TableHead className="text-right text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Min Order</TableHead>
              <TableHead className="text-right text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Usage</TableHead>
              <TableHead className="text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Expiry</TableHead>
              <TableHead className="px-4 text-right text-[10.5px] tracking-[0.06em] text-[#6B665E] uppercase">Active</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {coupons.map((c) => (
              <TableRow key={c.id} className="ledger-row group">
                <TableCell className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="ledger-mono rounded border border-[#E6E2D8] bg-[#FAF8F4] px-2 py-0.5 text-xs font-medium text-[#141311]">
                      {c.code}
                    </span>
                    <CopyButton value={c.code} label={`Copy ${c.code}`} />
                  </div>
                  {c.note ? <p className="mt-1 text-[11px] text-[#6B665E]">{c.note}</p> : null}
                </TableCell>
                <TableCell className="ledger-mono py-3 text-xs font-medium text-[#141311]">
                  {c.discountType === "percent"
                    ? `${c.discountValue}% off`
                    : `${formatINR(c.discountValue * 100)} off`}
                </TableCell>
                <TableCell className="ledger-mono py-3 text-right text-xs text-[#3A3631]">
                  {formatINR(c.minOrderPaise)}
                </TableCell>
                <TableCell className="ledger-mono py-3 text-right text-xs text-[#3A3631]">
                  {c.usedCount} / {c.maxUses}
                </TableCell>
                <TableCell className="ledger-mono py-3 text-[11px] text-[#6B665E]">
                  {formatShortDate(c.expiresAt)}
                </TableCell>
                <TableCell className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Switch
                      checked={c.active}
                      onCheckedChange={(checked) => toggleCouponActive(c.id, checked)}
                      aria-label={`Toggle ${c.code}`}
                    />
                    <button
                      type="button"
                      onClick={() => deleteCoupon(c.id)}
                      aria-label={`Delete ${c.code}`}
                      className="cursor-pointer rounded p-1 text-[#A8A298] opacity-0 transition-all group-hover:opacity-100 hover:bg-[#B9382C]/[0.08] hover:text-[#B9382C]"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="admin-theme border-[#E6E2D8] bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="ledger-serif text-base font-semibold text-[#141311]">
              Create Coupon
            </DialogTitle>
            <DialogDescription className="text-xs text-[#6B665E]">
              Saved directly to the ledger store.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cpn-code" className="text-xs font-medium text-[#3A3631]">Code</Label>
              <Input
                id="cpn-code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="UGADI20"
                className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs uppercase"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-[#3A3631]">Type</Label>
                <Select value={discountType} onValueChange={(v) => setDiscountType(v as "percent" | "flat")}>
                  <SelectTrigger className="h-9 w-full border-[#E6E2D8] bg-white text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percent">Percentage (%)</SelectItem>
                    <SelectItem value="flat">Flat amount (₹)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cpn-val" className="text-xs font-medium text-[#3A3631]">
                  Value ({discountType === "percent" ? "%" : "₹"})
                </Label>
                <Input
                  id="cpn-val"
                  type="number"
                  min={1}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cpn-min" className="text-xs font-medium text-[#3A3631]">Min ₹</Label>
                <Input
                  id="cpn-min"
                  type="number"
                  min={0}
                  value={minOrderInr}
                  onChange={(e) => setMinOrderInr(e.target.value)}
                  className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cpn-cap" className="text-xs font-medium text-[#3A3631]">Max uses</Label>
                <Input
                  id="cpn-cap"
                  type="number"
                  min={1}
                  value={maxUses}
                  onChange={(e) => setMaxUses(e.target.value)}
                  className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cpn-exp" className="text-xs font-medium text-[#3A3631]">Expiry</Label>
                <Input
                  id="cpn-exp"
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="ledger-mono h-9 border-[#E6E2D8] bg-white text-xs"
                />
              </div>
            </div>
            <DialogFooter className="pt-2">
              <LedgerButton variant="outline" onClick={() => setOpen(false)}>Cancel</LedgerButton>
              <LedgerButton variant="primary" type="submit">Create code</LedgerButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
