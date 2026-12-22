"use client";

import React from "react";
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

const NOTIFICATIONS = [
  { id: "n1", title: "New Bonalu catering enquiry", meta: "150 guests · Secunderabad", href: "/admin/bookings" },
  { id: "n2", title: "Order TLG-0291 placed", meta: "Pochampally Ikat Saree · ₹4,800", href: "/admin/orders" },
  { id: "n3", title: "Low stock alert: Sakinalu 500g", meta: "4 tins left in SR Nagar", href: "/admin/products" },
  { id: "n4", title: "COD confirmation pending", meta: "TLG-0294 awaiting WhatsApp", href: "/admin/orders?payment=COD" },
];

export function AdminWorkspaceHeader({
  onOpenMobileNav,
}: {
  onOpenMobileNav: () => void;
}) {
  const { resetDemoData } = useAdminStore();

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
            Good Morning, Admin!
          </h1>
          <p className="truncate text-[12px] leading-tight text-[#71717A]">
            Here&apos;s what&apos;s happening with your Telanganam store today
          </p>
        </div>
      </div>

      {/* Right Utility: Calendar Date Badge, Bell '4', Avatar Dropdown */}
      <div className="flex shrink-0 items-center gap-2.5">
        <div className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#E4E4E7] bg-[#F8F9FA] px-3 text-[13px] font-medium text-[#09090B] tabular-nums">
          <Calendar className="size-4 text-[#71717A]" />
          <span>21 Dec 2026</span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <m.button
              type="button"
              whileTap={{ scale: 0.94 }}
              aria-label="Notifications (4 unread)"
              className="relative inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
            >
              <Bell className="size-4" />
              <span className="absolute -top-1 -right-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-semibold text-white ring-2 ring-white tabular-nums">
                4
              </span>
            </m.button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="admin-workspace w-80 rounded-xl border border-[#E4E4E7] bg-white p-1.5 shadow-lg"
          >
            <DropdownMenuLabel className="px-2.5 py-1.5 text-xs font-semibold text-[#09090B]">
              Notifications (4)
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {NOTIFICATIONS.map((n) => (
              <DropdownMenuItem key={n.id} asChild className="cursor-pointer rounded-lg p-2.5">
                <Link href={n.href} className="flex flex-col items-start gap-0.5">
                  <span className="text-[13px] font-medium text-[#09090B]">{n.title}</span>
                  <span className="text-[11px] text-[#71717A] tabular-nums">{n.meta}</span>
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
