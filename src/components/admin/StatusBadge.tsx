import React from "react";
import { cn } from "cn";
import type {
  AdminRole,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  StockStatus,
} from "@/lib/admin-mock";

type StatusKind =
  | OrderStatus
  | PaymentMethod
  | PaymentStatus
  | StockStatus
  | "New"
  | "Called"
  | "Quoted"
  | "Confirmed"
  | "Done"
  | "Lost"
  | AdminRole
  | "Unpaid"
  | "Refund due"
  | "Active"
  | "Draft";

// Functional Heritage Data Inks:
// - Kumkum Vermilion (#B9382C): urgent alerts / OOS / Refunded
// - Turmeric Ochre (#C58B2A): Kitchen / pending / COD / quoted
// - Pochampally Indigo (#2C4A6E): Handlooms / 1-of-1 / Packed / Shipped
// - Deep Leaf (#285943): Prepaid / Paid / Delivered / Confirmed / Active
const STYLE_MAP: Record<StatusKind, { text: string; dot: string; bg: string; border: string }> = {
  Pending: { text: "text-[#8F6319]", dot: "bg-[#C58B2A]", bg: "bg-[#C58B2A]/[0.08]", border: "border-[#C58B2A]/25" },
  Packed: { text: "text-[#2C4A6E]", dot: "bg-[#2C4A6E]", bg: "bg-[#2C4A6E]/[0.08]", border: "border-[#2C4A6E]/25" },
  Shipped: { text: "text-[#2C4A6E]", dot: "bg-[#2C4A6E]", bg: "bg-[#2C4A6E]/[0.12]", border: "border-[#2C4A6E]/30" },
  Delivered: { text: "text-[#285943]", dot: "bg-[#285943]", bg: "bg-[#285943]/[0.08]", border: "border-[#285943]/25" },
  Cancelled: { text: "text-[#6B665E]", dot: "bg-[#A8A298]", bg: "bg-[#EFECE5]", border: "border-[#E6E2D8]" },

  PREPAID: { text: "text-[#285943]", dot: "bg-[#285943]", bg: "bg-[#285943]/[0.08]", border: "border-[#285943]/25" },
  COD: { text: "text-[#8F6319]", dot: "bg-[#C58B2A]", bg: "bg-[#C58B2A]/[0.08]", border: "border-[#C58B2A]/25" },
  Paid: { text: "text-[#285943]", dot: "bg-[#285943]", bg: "bg-[#285943]/[0.08]", border: "border-[#285943]/25" },
  Refunded: { text: "text-[#6B665E]", dot: "bg-[#A8A298]", bg: "bg-[#EFECE5]", border: "border-[#E6E2D8]" },

  Unpaid: { text: "text-[#8F6319]", dot: "bg-[#C58B2A]", bg: "bg-[#C58B2A]/[0.08]", border: "border-[#C58B2A]/25" },
  "Refund due": { text: "text-[#B9382C]", dot: "bg-[#B9382C]", bg: "bg-[#B9382C]/[0.08]", border: "border-[#B9382C]/25" },

  "In Stock": { text: "text-[#285943]", dot: "bg-[#285943]", bg: "bg-[#285943]/[0.08]", border: "border-[#285943]/25" },
  "Low Stock": { text: "text-[#8F6319]", dot: "bg-[#C58B2A]", bg: "bg-[#C58B2A]/[0.08]", border: "border-[#C58B2A]/25" },
  "Out of Stock": { text: "text-[#B9382C]", dot: "bg-[#B9382C]", bg: "bg-[#B9382C]/[0.08]", border: "border-[#B9382C]/25" },
  "1-of-1": { text: "text-[#2C4A6E]", dot: "bg-[#2C4A6E]", bg: "bg-[#2C4A6E]/[0.08]", border: "border-[#2C4A6E]/25" },

  New: { text: "text-[#2C4A6E]", dot: "bg-[#2C4A6E]", bg: "bg-[#2C4A6E]/[0.08]", border: "border-[#2C4A6E]/25" },
  Called: { text: "text-[#2C4A6E]", dot: "bg-[#2C4A6E]", bg: "bg-[#2C4A6E]/[0.08]", border: "border-[#2C4A6E]/25" },
  Quoted: { text: "text-[#8F6319]", dot: "bg-[#C58B2A]", bg: "bg-[#C58B2A]/[0.08]", border: "border-[#C58B2A]/25" },
  Confirmed: { text: "text-[#285943]", dot: "bg-[#285943]", bg: "bg-[#285943]/[0.08]", border: "border-[#285943]/25" },

  Done: { text: "text-[#285943]", dot: "bg-[#285943]", bg: "bg-[#285943]/[0.08]", border: "border-[#285943]/25" },
  Lost: { text: "text-[#6B665E]", dot: "bg-[#A8A298]", bg: "bg-[#EFECE5]", border: "border-[#E6E2D8]" },

  OWNER: { text: "text-[#F6F4EF]", dot: "bg-[#E6E2D8]", bg: "bg-[#141311]", border: "border-[#141311]" },
  OPS: { text: "text-[#2C4A6E]", dot: "bg-[#2C4A6E]", bg: "bg-[#2C4A6E]/[0.08]", border: "border-[#2C4A6E]/25" },
  SUPPORT: { text: "text-[#6B665E]", dot: "bg-[#8A8479]", bg: "bg-[#EFECE5]", border: "border-[#E6E2D8]" },
  Active: { text: "text-[#285943]", dot: "bg-[#285943]", bg: "bg-[#285943]/[0.08]", border: "border-[#285943]/25" },
  Draft: { text: "text-[#6B665E]", dot: "bg-[#A8A298]", bg: "bg-[#EFECE5]", border: "border-[#E6E2D8]" },
};

export function StatusBadge({
  status,
  className,
}: {
  status: StatusKind;
  className?: string;
}) {
  const s = STYLE_MAP[status] ?? STYLE_MAP.Draft;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-[2px] text-[10.5px] font-medium leading-4 whitespace-nowrap",
        s.bg,
        s.text,
        s.border,
        className,
      )}
    >
      <span aria-hidden="true" className={cn("size-[5px] shrink-0 rounded-full", s.dot)} />
      {status}
    </span>
  );
}
