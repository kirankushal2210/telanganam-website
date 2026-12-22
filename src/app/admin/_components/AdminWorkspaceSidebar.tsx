"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  Megaphone,
  MessageCircle,
  Package,
  Settings,
  ShoppingBag,
  Store,
  TicketPercent,
  Users,
} from "lucide-react";
import { m } from "motion/react";
import { cn } from "cn";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAdminStore } from "@/context/AdminStoreContext";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  external?: boolean;
  badge?: number;
}

const MAIN_MENU: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, badge: 10 },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/reports", label: "Analytics", icon: BarChart3 },
  { href: "/admin/content", label: "Marketing", icon: Megaphone },
  { href: "/admin/coupons", label: "Discounts & Coupons", icon: TicketPercent },
];

const SALES_CHANNELS: NavItem[] = [
  { href: "/", label: "Online Store", icon: Store, external: true },
  { href: "/admin/bookings", label: "Events & Catering", icon: CalendarCheck },
  { href: "/admin/orders?payment=COD", label: "WhatsApp Direct", icon: MessageCircle },
];

function SidebarContent({
  collapsed,
  onToggleCollapse,
  onNavigate,
  showCollapse,
}: {
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  showCollapse?: boolean;
}) {
  const pathname = usePathname();
  const { pendingOrdersCount } = useAdminStore();

  const isActive = (href: string, exact?: boolean) => {
    if (href.includes("?")) return false;
    return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex h-full flex-col bg-[#FAFAFA] text-[#3F3F46]">
      {/* Header: Logo "Telanganam Admin" + brass lamp icon + collapse '<' */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-[#E4E4E7]",
          collapsed ? "justify-center px-2" : "justify-between px-4",
        )}
      >
        <Link
          href="/admin"
          onClick={onNavigate}
          aria-label="Telangaanam Admin home"
          className="flex min-w-0 items-center text-[#09090B]"
        >
          {!collapsed ? (
            <span aria-hidden="true" className="logo-mark h-10 shrink-0" />
          ) : (
            <span aria-hidden="true" className="logo-mark h-5 shrink-0" />
          )}
        </Link>

        {showCollapse && onToggleCollapse ? (
          <m.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#71717A] transition-colors hover:bg-zinc-100 hover:text-[#09090B]",
              collapsed && "hidden",
            )}
          >
            <ChevronLeft className="size-3.5" />
          </m.button>
        ) : null}
      </div>

      {/* Scrollable Navigation */}
      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Main Menu */}
        <div>
          {!collapsed ? (
            <p className="mb-2 px-2.5 text-[11px] font-medium tracking-wider text-[#71717A] uppercase">
              Main Menu
            </p>
          ) : null}
          <ul className="space-y-0.5">
            {MAIN_MENU.map((item) => {
              const active = isActive(item.href, item.exact);
              const Icon = item.icon;
              // Orders shows badge '10' initially (reflects mock baseline + live delta)
              const liveBadge = item.href === "/admin/orders" ? Math.max(0, 8 + pendingOrdersCount) : item.badge;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    title={collapsed ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex h-9 items-center rounded-lg text-[13px] transition-colors",
                      collapsed ? "justify-center px-0" : "gap-2.5 px-2.5",
                      active
                        ? "bg-[#E4E4E7]/75 font-medium text-[#09090B]"
                        : "text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B]",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0 transition-colors",
                        active ? "text-[#09090B]" : "text-[#71717A] group-hover:text-[#09090B]",
                      )}
                    />
                    {!collapsed ? <span className="truncate">{item.label}</span> : null}
                    {!collapsed && liveBadge && liveBadge > 0 ? (
                      <span className="ml-auto inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-full bg-[#EF4444] px-1.5 text-[10px] font-semibold text-white tabular-nums">
                        {liveBadge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Sales Channels */}
        <div>
          {!collapsed ? (
            <p className="mb-2 px-2.5 text-[11px] font-medium tracking-wider text-[#71717A] uppercase">
              Sales Channels
            </p>
          ) : (
            <div className="mx-auto mb-3 h-px w-6 bg-[#E4E4E7]" />
          )}
          <ul className="space-y-0.5">
            {SALES_CHANNELS.map((item) => {
              const Icon = item.icon;
              const active = !item.external && isActive(item.href);
              const content = (
                <>
                  <Icon
                    className={cn(
                      "size-4 shrink-0 transition-colors",
                      active ? "text-[#09090B]" : "text-[#71717A] group-hover:text-[#09090B]",
                    )}
                  />
                  {!collapsed ? <span className="truncate">{item.label}</span> : null}
                </>
              );
              const cls = cn(
                "group flex h-9 items-center rounded-lg text-[13px] transition-colors",
                collapsed ? "justify-center px-0" : "gap-2.5 px-2.5",
                active
                  ? "bg-[#E4E4E7]/75 font-medium text-[#09090B]"
                  : "text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B]",
              );
              return (
                <li key={item.label}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={collapsed ? item.label : undefined}
                      className={cls}
                    >
                      {content}
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      className={cls}
                    >
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Footer (extra bottom space so Next.js dev badge never overlaps links) */}
      <div className="shrink-0 border-t border-[#E4E4E7] px-3 pt-3 pb-12 space-y-0.5">
        {showCollapse && collapsed && onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="flex h-9 w-full cursor-pointer items-center justify-center rounded-lg text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
          >
            <ChevronRight className="size-4" />
          </button>
        ) : null}
        <Link
          href="/admin/settings"
          onClick={onNavigate}
          title={collapsed ? "Settings" : undefined}
          className={cn(
            "group flex h-9 items-center rounded-lg text-[13px] transition-colors",
            collapsed ? "justify-center px-0" : "gap-2.5 px-2.5",
            isActive("/admin/settings")
              ? "bg-[#E4E4E7]/75 font-medium text-[#09090B]"
              : "text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B]",
          )}
        >
          <Settings className="size-4 shrink-0 text-[#71717A] group-hover:text-[#09090B]" />
          {!collapsed ? <span className="truncate">Settings</span> : null}
        </Link>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          title={collapsed ? "View Storefront" : undefined}
          className={cn(
            "group flex h-9 items-center rounded-lg text-[13px] text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]",
            collapsed ? "justify-center px-0" : "gap-2.5 px-2.5",
          )}
        >
          <ExternalLink className="size-4 shrink-0 text-[#71717A] group-hover:text-[#09090B]" />
          {!collapsed ? <span className="truncate">View Storefront</span> : null}
        </a>
      </div>
    </div>
  );
}

export function AdminWorkspaceSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onMobileOpenChange,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}) {
  return (
    <>
      <m.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 240 }}
        transition={{ type: "spring", stiffness: 420, damping: 36 }}
        className="hidden h-full shrink-0 overflow-hidden border-r border-[#E4E4E7] bg-[#FAFAFA] md:block"
      >
        <SidebarContent
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          showCollapse
        />
      </m.aside>

      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="admin-workspace w-[260px] border-r border-[#E4E4E7] p-0"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Admin Navigation</SheetTitle>
            <SheetDescription>Navigate across Telanganam Admin.</SheetDescription>
          </SheetHeader>
          <SidebarContent collapsed={false} onNavigate={() => onMobileOpenChange(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
