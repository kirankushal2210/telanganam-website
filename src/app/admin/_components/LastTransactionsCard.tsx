"use client";

import React, { useMemo, useState } from "react";
import { Filter, Search } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "cn";

type TxChannel = "Online Store" | "WhatsApp Direct" | "Events & Catering";
type TxStatus = "Paid" | "Pending" | "Packed" | "Shipped";

interface TransactionRow {
  id: string;
  item: string;
  customer: string;
  date: string;
  pricePaise: number;
  channel: TxChannel;
  status: TxStatus;
  image: string;
}

const INITIAL_TRANSACTIONS: TransactionRow[] = [
  {
    id: "TLG-0291",
    item: "Pochampally Ikat Saree",
    customer: "Ananya Reddy",
    date: "21 Dec 2026",
    pricePaise: 480000,
    channel: "Online Store",
    status: "Paid",
    image: "/images/ikat-cotton-saree.jpg",
  },
  {
    id: "TLG-0292",
    item: "Ariselu (1kg Box)",
    customer: "Ramesh Goud",
    date: "21 Dec 2026",
    pricePaise: 65000,
    channel: "Online Store",
    status: "Packed",
    image: "/images/ariselu.jpg",
  },
  {
    id: "TLG-0293",
    item: "Dawath Gift Box",
    customer: "Kavitha Rao",
    date: "20 Dec 2026",
    pricePaise: 225000,
    channel: "WhatsApp Direct",
    status: "Shipped",
    image: "/images/mutton-masala.jpg",
  },
  {
    id: "TLG-0294",
    item: "Sakinalu Traditional (500g)",
    customer: "Srinivas Chary",
    date: "20 Dec 2026",
    pricePaise: 38000,
    channel: "WhatsApp Direct",
    status: "Pending",
    image: "/images/sakinalu.jpg",
  },
  {
    id: "TLG-0295",
    item: "Catering Deposit - Bonalu Event",
    customer: "Harish Yadav",
    date: "19 Dec 2026",
    pricePaise: 1500000,
    channel: "Events & Catering",
    status: "Paid",
    image: "/images/events.jpg",
  },
];

const CHANNEL_STYLE: Record<TxChannel, string> = {
  "Online Store": "border-blue-200 bg-blue-50 text-blue-700",
  "WhatsApp Direct": "border-emerald-200 bg-emerald-50 text-emerald-700",
  "Events & Catering": "border-amber-200 bg-amber-50 text-amber-800",
};

function inr(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

export function LastTransactionsCard() {
  const [rows, setRows] = useState<TransactionRow[]>(INITIAL_TRANSACTIONS);
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState<"All" | TxChannel>("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeTx, setActiveTx] = useState<TransactionRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (channelFilter !== "All" && r.channel !== channelFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.item.toLowerCase().includes(q) ||
        r.customer.toLowerCase().includes(q) ||
        r.channel.toLowerCase().includes(q)
      );
    });
  }, [rows, search, channelFilter]);

  const allSelected = filtered.length > 0 && filtered.every((r) => selectedIds.includes(r.id));

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : filtered.map((r) => r.id));
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const markSelected = (nextStatus: TxStatus) => {
    const prev = rows;
    const set = new Set(selectedIds);
    setRows((list) => list.map((r) => (set.has(r.id) ? { ...r, status: nextStatus } : r)));
    toast.success(`Marked ${selectedIds.length} transaction(s) as ${nextStatus}`, {
      action: { label: "Undo", onClick: () => setRows(prev) },
    });
    setSelectedIds([]);
  };

  const updateSingleStatus = (id: string, nextStatus: TxStatus) => {
    const prev = rows;
    setRows((list) => list.map((r) => (r.id === id ? { ...r, status: nextStatus } : r)));
    setActiveTx((cur) => (cur && cur.id === id ? { ...cur, status: nextStatus } : cur));
    toast.success(`${id} updated to ${nextStatus}`, {
      action: {
        label: "Undo",
        onClick: () => {
          setRows(prev);
          const original = prev.find((r) => r.id === id) ?? null;
          setActiveTx((cur) => (cur && cur.id === id ? original : cur));
        },
      },
    });
  };

  return (
    <section className="adm-card flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex flex-col gap-2 border-b border-[#E4E4E7] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-[14px] font-semibold text-[#09090B]">Last transactions</h2>
          <p className="text-[11.5px] text-[#71717A] tabular-nums">
            {filtered.length} recent orders
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-[200px]">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#A1A1AA]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="h-8 rounded-lg border-[#E4E4E7] bg-[#F8F9FA] pl-8 text-[12.5px] focus:bg-white"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors",
                  channelFilter !== "All"
                    ? "border-[#09090B] bg-[#09090B] text-white"
                    : "border-[#E4E4E7] bg-white text-[#3F3F46] hover:bg-[#F4F4F5]",
                )}
              >
                <Filter className="size-3.5" />
                {channelFilter === "All" ? "Filter" : channelFilter}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="admin-workspace w-44 rounded-lg border border-[#E4E4E7] bg-white p-1"
            >
              {(["All", "Online Store", "WhatsApp Direct", "Events & Catering"] as const).map(
                (opt) => (
                  <DropdownMenuItem
                    key={opt}
                    onClick={() => setChannelFilter(opt)}
                    className="cursor-pointer rounded-md text-[12.5px]"
                  >
                    {opt}
                  </DropdownMenuItem>
                ),
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Inline Bulk Action Bar */}
      <AnimatePresence>
        {selectedIds.length > 0 ? (
          <m.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-[#E4E4E7] bg-[#F8F9FA]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2 text-[12px]">
              <span className="font-medium text-[#09090B] tabular-nums">
                {selectedIds.length} selected
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => markSelected("Packed")}
                  className="cursor-pointer rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-medium text-[#09090B] hover:bg-zinc-50"
                >
                  Mark Packed
                </button>
                <button
                  type="button"
                  onClick={() => markSelected("Shipped")}
                  className="cursor-pointer rounded-md bg-[#09090B] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-zinc-800"
                >
                  Mark Shipped
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="cursor-pointer px-1 text-[11px] text-[#71717A] hover:text-[#09090B]"
                >
                  Clear
                </button>
              </div>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>

      {/* High-Density Table */}
      <Table>
        <TableHeader>
          <TableRow className="h-8 bg-[#FAFAFA] hover:bg-[#FAFAFA]">
            <TableHead className="h-8 w-10 px-3">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                aria-label="Select all transactions"
                className="size-3.5 cursor-pointer rounded border-zinc-300 accent-[#09090B]"
              />
            </TableHead>
            <TableHead className="h-8 text-[10.5px] font-medium tracking-wider text-[#71717A] uppercase">
              Order ID
            </TableHead>
            <TableHead className="h-8 text-[10.5px] font-medium tracking-wider text-[#71717A] uppercase">
              Item
            </TableHead>
            <TableHead className="h-8 text-[10.5px] font-medium tracking-wider text-[#71717A] uppercase">
              Date
            </TableHead>
            <TableHead className="h-8 text-right text-[10.5px] font-medium tracking-wider text-[#71717A] uppercase">
              Price
            </TableHead>
            <TableHead className="h-8 px-4 text-right text-[10.5px] font-medium tracking-wider text-[#71717A] uppercase">
              Channel
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="py-10 text-center text-[13px] text-[#71717A]">
                No transactions match your search.
              </TableCell>
            </TableRow>
          ) : (
            filtered.map((row) => {
              const checked = selectedIds.includes(row.id);
              return (
                <TableRow
                  key={row.id}
                  onClick={() => setActiveTx(row)}
                  className={cn("adm-row h-[42px] cursor-pointer", checked && "bg-zinc-50")}
                >
                  <TableCell
                    className="px-3 py-1.5"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleOne(row.id);
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {}}
                      aria-label={`Select ${row.id}`}
                      className="size-3.5 cursor-pointer rounded border-zinc-300 accent-[#09090B]"
                    />
                  </TableCell>
                  <TableCell className="py-1.5 font-mono text-[11.5px] font-medium text-[#09090B] tabular-nums">
                    {row.id}
                  </TableCell>
                  <TableCell className="py-1.5">
                    <div className="flex items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={row.image}
                        alt={row.item}
                        className="size-7 shrink-0 rounded-md border border-[#E4E4E7] object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] leading-tight font-medium text-[#09090B]">{row.item}</p>
                        <p className="truncate text-[10.5px] leading-tight text-[#71717A]">
                          {row.customer} · {row.status}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-1.5 text-[11.5px] text-[#71717A] tabular-nums">
                    {row.date}
                  </TableCell>
                  <TableCell className="py-1.5 text-right text-[12.5px] font-semibold text-[#09090B] tabular-nums">
                    {inr(row.pricePaise)}
                  </TableCell>
                  <TableCell className="px-4 py-1.5 text-right">
                    <span
                      className={cn(
                        "inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                        CHANNEL_STYLE[row.channel],
                      )}
                    >
                      {row.channel}
                    </span>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      {/* Transaction Detail Drawer */}
      <Sheet open={activeTx !== null} onOpenChange={(open) => !open && setActiveTx(null)}>
        <SheetContent
          side="right"
          className="admin-workspace w-full border-l border-[#E4E4E7] bg-white p-0 sm:max-w-[400px]"
        >
          {activeTx ? (
            <div className="flex h-full flex-col">
              <SheetHeader className="border-b border-[#E4E4E7] px-5 py-4">
                <SheetTitle className="font-mono text-base font-semibold text-[#09090B]">
                  {activeTx.id}
                </SheetTitle>
                <SheetDescription className="text-[12px] text-[#71717A]">
                  {activeTx.date} · {activeTx.channel}
                </SheetDescription>
              </SheetHeader>
              <div className="flex-1 space-y-4 bg-[#F8F9FA] p-5">
                <div className="adm-card flex items-center gap-3 p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeTx.image}
                    alt={activeTx.item}
                    className="size-14 rounded-lg border border-[#E4E4E7] object-cover"
                  />
                  <div>
                    <p className="text-[14px] font-semibold text-[#09090B]">{activeTx.item}</p>
                    <p className="text-[12px] text-[#71717A]">{activeTx.customer}</p>
                    <p className="mt-1 text-[14px] font-semibold text-[#09090B] tabular-nums">
                      {inr(activeTx.pricePaise)}
                    </p>
                  </div>
                </div>

                <div className="adm-card space-y-2.5 p-4">
                  <p className="text-[12px] font-semibold text-[#09090B]">Update status</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(["Paid", "Pending", "Packed", "Shipped"] as TxStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateSingleStatus(activeTx.id, st)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3 py-2 text-[12px] font-medium transition-colors",
                          activeTx.status === st
                            ? "border-[#09090B] bg-[#09090B] text-white"
                            : "border-[#E4E4E7] bg-white text-[#3F3F46] hover:bg-[#F4F4F5]",
                        )}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </section>
  );
}
