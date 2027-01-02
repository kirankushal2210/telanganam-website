"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { Bell, Calendar, ExternalLink, Menu, RotateCcw, Settings } from "lucide-react";
import { m } from "motion/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAdminStore } from "@/context/AdminStoreContext";
import { useStaffOrders } from "@/context/StaffOrdersContext";
import { formatInr } from "@/lib/format";
import { needsAttention } from "@/lib/staff-orders";
import { formatDay, istDate } from "@/lib/store/dates";

const never = () => () => {};


export function AdminWorkspaceHeader({
  onOpenMobileNav,
}: {
  onOpenMobileNav: () => void;
}) {
  const { resetDemoData } = useAdminStore();
  const { orders } = useStaffOrders();
  const waiting = orders.filter(needsAttention);
  // The page is built ahead of time, so today's date is read in the browser
  const today = useSyncExternalStore(never, () => istDate(), () => "");

  return (
    <header className="sticky top-0 z-20 flex h-auto min-h-[56px] shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] bg-white px-4 py-2 sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open menu"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#09090B] md:hidden"
        >
          <Menu className="size-4" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-[16px] leading-tight font-semibold tracking-tight text-[#09090B] sm:text-[18px]">
            Telangaanam Admin
          </h1>
          <p className="truncate text-[12px] leading-tight text-[#71717A]">
            Orders, enquiries, the email list, stock and prices are live. Other product details and coupons are still samples.
          </p>
        </div>
      </div>

      {/* Right Utility: Calendar Date Badge, Bell '4', Avatar Dropdown */}
      <div className="flex shrink-0 items-center gap-2.5">
        <div className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#E4E4E7] bg-[#F8F9FA] px-3 text-[13px] font-medium text-[#09090B] tabular-nums">
          <Calendar className="size-4 text-[#71717A]" />
          <span>{today ? formatDay(today) : "Today"}</span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <m.button
              type="button"
              whileTap={{ scale: 0.94 }}
              aria-label={`Orders to look at: ${waiting.length}`}
              className="relative inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
            >
              <Bell className="size-4" />
              {waiting.length ? (
                <span className="absolute -top-1 -right-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-semibold text-white ring-2 ring-white tabular-nums">
                  {waiting.length}
                </span>
              ) : null}
            </m.button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="admin-workspace w-80 rounded-xl border border-[#E4E4E7] bg-white p-1.5 shadow-lg"
          >
            <DropdownMenuLabel className="px-2.5 py-1.5 text-xs font-semibold text-[#09090B]">
              {waiting.length ? `Orders to look at (${waiting.length})` : "Nothing waiting for you"}
            </DropdownMenuLabel>
            {waiting.length ? <DropdownMenuSeparator /> : null}
            {waiting.slice(0, 5).map((o) => (
              <DropdownMenuItem key={o.number} asChild className="cursor-pointer rounded-lg p-2.5">
                <Link href={`/admin/orders?no=${o.number}`} className="flex flex-col items-start gap-0.5">
                  <span className="text-[13px] font-medium text-[#09090B]">
                    {o.payment === "refund-due" ? "Refund due" : "New order"}: {o.customer.name}
                  </span>
                  <span className="text-[11px] text-[#71717A] tabular-nums">{o.number} · {formatInr(o.total)}</span>
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <m.button
              type="button"
              whileTap={{ scale: 0.95 }}
              aria-label="Account menu"
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white py-1 pr-2.5 pl-1 transition-colors hover:bg-[#F4F4F5]"
            >
              <span className="flex size-7 items-center justify-center rounded-md bg-[#09090B] text-xs font-semibold text-white">
                A
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-[12px] leading-tight font-medium text-[#09090B]">
                  Demo Admin
                </span>
                <span className="block text-[10px] leading-tight text-[#71717A]">Owner</span>
              </span>
            </m.button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="admin-workspace w-48 rounded-xl border border-[#E4E4E7] bg-white p-1 shadow-lg"
          >
            <DropdownMenuLabel className="px-2 py-1.5 text-xs text-[#71717A]">
              admin@telangaanam.in
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="cursor-pointer rounded-md text-[13px]">
              <Link href="/admin/settings">
                <Settings className="size-3.5" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={resetDemoData} className="cursor-pointer rounded-md text-[13px]">
              <RotateCcw className="size-3.5" />
              Reset demo data
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="cursor-pointer rounded-md text-[13px]">
              <a href="/" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-3.5" />
                View Storefront
              </a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
