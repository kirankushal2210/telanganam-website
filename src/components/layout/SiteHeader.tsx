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

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/catering", label: "Catering" },
  { href: "/events", label: "Events & pandugas" },
  { href: "/about", label: "Family" },
  { href: "/faq", label: "FAQ" },
];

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
            const active =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`control-transition text-sm py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded ${
                  active
                    ? "text-[var(--text-primary)] font-medium underline underline-offset-[6px] decoration-[var(--accent)] decoration-2"
                    : "text-[var(--text-secondary)] font-normal hover:text-[var(--text-primary)]"
                }`}
              >
                {link.label}
              </Link>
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
            href="/book"
            className="control-transition hidden md:inline-flex items-center justify-center h-9 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            Book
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
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`control-transition py-2 px-3 rounded-lg text-sm ${
                    active
                      ? "text-[var(--text-primary)] font-medium bg-[var(--surface-subtle)]"
                      : "text-[var(--text-primary)] font-normal hover:bg-[var(--surface-subtle)]"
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
                Shop all
              </Link>
              <Link
                href="/book"
                onClick={() => setMobileOpen(false)}
                className="control-transition flex-1 text-center rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white"
              >
                Book occasion
              </Link>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
