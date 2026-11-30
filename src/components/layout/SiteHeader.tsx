"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { TRANSITION_SHEET } from "@/lib/motion";
import {
  BagIcon,
  CloseIcon,
  MenuIcon,
  SearchIcon,
} from "@/components/brand/Icons";
import { MAIN_NAV } from "@/data/sections";

// Events · Telangana Kitchen · Handlooms · Gifts (order set in src/data/sections.ts)
const NAV_LINKS = MAIN_NAV;

const isActive = (pathname: string, href: string) =>
  pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

export function SiteHeader() {
  const pathname = usePathname();
  const { totalCount, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg)] border-b border-[var(--border)]">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="control-transition flex items-center gap-3 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-lg"
          aria-label={`${SITE_CONFIG.brandName} home`}
          onClick={() => setMobileOpen(false)}
        >
          {/* Brand logo: brown on light pages, cream on the dark home page */}
          <span aria-hidden="true" className="logo-mark h-11 sm:h-12" />
        </Link>

        {/* Desktop links */}
        <nav
          className="hidden lg:flex items-center gap-6"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            const linkClass = `control-transition text-sm py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded ${
              active
                ? "text-[var(--text-primary)] font-medium underline underline-offset-[6px] decoration-[var(--accent)] decoration-2"
                : "text-[var(--text-secondary)] font-normal hover:text-[var(--text-primary)]"
            }`;
            if (!link.children) {
              return (
                <Link key={link.href} href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              );
            }
            // Events: its three pages open below on hover or keyboard focus
            return (
              <div key={link.href} className="relative group">
                <Link href={link.href} className={linkClass} aria-haspopup="true">
                  {link.label}
                </Link>
                <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 top-full pt-3">
                  <ul className="min-w-48 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2 shadow-lg" data-page-theme="light">
                    {link.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          className={`control-transition block rounded-lg px-3 py-2 text-sm hover:bg-[var(--surface-subtle)] ${
                            isActive(pathname, child.href) ? "font-medium text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
                          }`}
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/shop#catalog-search"
            className="control-transition hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            aria-label="Search catalog"
          >
            <SearchIcon className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            // Always white, so it stands apart from the brown Book button
            data-page-theme="light"
            className="control-transition inline-flex items-center gap-2 h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] tabular-nums"
            aria-label={`Open shopping bag, ${totalCount} ${totalCount === 1 ? "item" : "items"}`}
          >
            <BagIcon className="w-4 h-4 text-[var(--text-secondary)]" />
            <span>Bag</span>
            {/* Item count, not the price: the total lives inside the bag */}
            <span
              className={`grid place-items-center min-w-5 h-5 px-1.5 rounded-full text-xs font-semibold ${
                totalCount > 0
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--surface-subtle)] text-[var(--text-muted)]"
              }`}
            >
              {totalCount}
            </span>
          </button>

          <Link
            href="/events"
            className="control-transition hidden md:inline-flex items-center justify-center h-9 rounded-full bg-[var(--accent)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            Plan an event
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="control-transition lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <CloseIcon className="w-4 h-4" />
            ) : (
              <MenuIcon className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.nav
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={TRANSITION_SHEET}
            className="lg:hidden bg-[var(--bg)] border-t border-[var(--border)] px-6 py-4 flex flex-col gap-1"
            aria-label="Mobile navigation"
          >
            {NAV_LINKS.flatMap((link) => [
              { ...link, child: false },
              ...(link.children ?? []).map((c) => ({ ...c, child: true })),
            ]).map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`control-transition py-2 rounded-lg text-sm ${link.child ? "pl-7 pr-3 text-[var(--text-secondary)]" : "px-3 text-[var(--text-primary)]"} ${
                    active
                      ? "font-medium bg-[var(--surface-subtle)]"
                      : "font-normal hover:bg-[var(--surface-subtle)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-3 flex gap-2">
              <Link
                href="/shop"
                onClick={() => setMobileOpen(false)}
                className="control-transition flex-1 text-center rounded-lg border border-[var(--border-strong)] px-4 py-2 text-sm font-medium text-[var(--text-primary)]"
              >
                All products
              </Link>
              <Link
                href="/events"
                onClick={() => setMobileOpen(false)}
                className="control-transition flex-1 text-center rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white"
              >
                Plan an event
              </Link>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
