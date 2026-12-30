"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { PRODUCTS } from "@/data/catalog";
import { useHiddenProducts } from "@/lib/store/hooks";
import { formatInr } from "@/lib/format";
import { searchCatalog } from "@/lib/search";
import { ArrowIcon, BagIcon, CloseIcon, MenuIcon, SearchIcon } from "@/components/brand/Icons";
import { HeartIcon } from "@/components/shop/WishlistButton";
import { useWishlist } from "@/lib/wishlist";
import { CATEGORY_GROUPS, MAIN_NAV, type CategoryGroup } from "@/data/sections";
import { Button, ButtonLink, buttonClasses } from "@/components/ui/Button";

/* Header (owner, 23 Dec 2026: laid out like saltandstone.com):
     strip  black: the delivery rule, and Track order from 1024px
     row    logo at the far left · the menu in the centre · search,
            wishlist, account and bag at the far right
   The white row stays pinned. Each category opens a full-width panel.
   Phones: logo at the left; search, wishlist, bag and menu at the right. */

// Edge to edge, so the logo sits at the far left on wide screens too
const BAR = "px-4 sm:px-6 lg:px-10";

const isActive = (pathname: string, href: string) => {
  const path = href.split("?")[0];
  return pathname === path || (path !== "/" && pathname.startsWith(`${path}/`));
};

function TopStrip() {
  return (
    <section className="top-strip" aria-label="Delivery">
      <div className={`${BAR} grid min-h-9 items-center gap-4 py-1.5 lg:grid-cols-[1fr_auto_1fr] lg:py-0`}>
        {/* Only the delivery rule the checkout actually applies */}
        <p className="text-center text-[12px] leading-snug sm:text-[13px] lg:col-start-2">
          Free delivery over {formatInr(SITE_CONFIG.freeDeliveryThresholdHyderabad)} in Hyderabad city,{" "}
          {formatInr(SITE_CONFIG.freeDeliveryThresholdIndia)} across India
        </p>
        <Link
          href="/track"
          className="hidden min-h-9 items-center justify-self-end text-[13px] underline-offset-4 hover:underline lg:inline-flex"
        >
          Track order
        </Link>
      </div>
    </section>
  );
}

// Three real products to suggest when a search finds nothing
const TRY = (["masalas", "pindi-vantalu", "handlooms", "combos"] as const).flatMap((c) => PRODUCTS.find((p) => p.featured && p.category === c) ?? []);

// A search with no match is not a dead end: suggest real products and the
// four sections
function NoMatch({ query, onPick, className = "" }: { query: string; onPick: () => void; className?: string }) {
  return (
    <div className={`text-sm text-[var(--text-muted)] ${className}`}>
      <p>No products match &ldquo;{query.trim()}&rdquo;.</p>
      {TRY.length ? (
        <p className="mt-1">
          Try:{" "}
          {TRY.map((p, i) => (
            <React.Fragment key={p.id}>
              {i > 0 ? ", " : ""}
              <Link href={`/shop/${p.slug}`} onClick={onPick} className="inline-flex min-h-11 items-center font-medium text-[var(--text-primary)] underline underline-offset-4">
                {p.name}
              </Link>
            </React.Fragment>
          ))}
        </p>
      ) : null}
      <ul className="mt-1 flex flex-wrap gap-2">
        {CATEGORY_GROUPS.map((g) => (
          <li key={g.id}>
            <Link href={g.href} onClick={onPick} className={buttonClasses({ variant: "chip", size: "sm" })}>
              {g.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

const ITEM =
  "relative inline-flex h-full items-center whitespace-nowrap text-[13px] font-medium uppercase tracking-[0.04em] cursor-pointer after:absolute after:inset-x-0 after:bottom-4 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-[var(--dur-base)] after:ease-out hover:after:scale-x-100";

// A menu word with a full-width panel: opens on hover, click or keyboard;
// Escape closes it and returns focus; leaving or tabbing away closes it
function MegaItem({
  group,
  open,
  setOpen,
  pathname,
}: {
  group: CategoryGroup;
  open: boolean;
  setOpen: (v: boolean) => void;
  pathname: string;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const liRef = useRef<HTMLLIElement>(null);
  const id = useId();
  const active = isActive(pathname, group.href) || group.children.some((c) => isActive(pathname, c.href));

  return (
    <li
      ref={liRef}
      data-nav-item
      className="h-full"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => {
        if (!liRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        // The pointer already opened it by hovering, so a mouse click keeps it
        // open; Enter and Space (detail 0) open and close it
        onClick={(e) => setOpen(e.detail === 0 ? !open : true)}
        // Gifts in the brand red, the one highlighted word of the menu
        className={`${ITEM} ${group.id === "gifts" ? "text-[var(--accent-text)]" : ""} ${open || active ? "after:scale-x-100" : "after:scale-x-0"}`}
      >
        {group.label}
      </button>

      <div id={id} hidden={!open} className="menu-panel absolute inset-x-0 top-full z-50 border-y border-[var(--border)] bg-[var(--surface)]">
        <div className={`${BAR} grid grid-cols-[1fr_minmax(280px,30%)] gap-12 py-10`}>
          <div className="flex flex-col">
            <ul className="grid gap-1">
              {group.menu.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="inline-flex min-h-11 items-center text-[26px] leading-tight tracking-[-0.01em] underline-offset-[6px] decoration-1 hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <ButtonLink href={group.menu.shopAll.href} onClick={() => setOpen(false)} variant="secondary" size="sm">
                {group.menu.shopAll.label}
                <span className="sr-only"> {group.label}</span>
              </ButtonLink>
            </div>
          </div>
          {/* The photo is a second way into the section, for the pointer only */}
          <Link href={group.href} onClick={() => setOpen(false)} tabIndex={-1} aria-hidden="true" className="card-media relative block aspect-[4/3]">
            <Image src={group.image} alt="" fill sizes="30vw" className="object-cover" />
          </Link>
        </div>
      </div>
    </li>
  );
}

function PrimaryNav({ pathname }: { pathname: string }) {
  const [openId, setOpenId] = useState<string | null>(null);
  // Close any open panel when the page changes
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpenId(null);
  }
  useEffect(() => {
    if (!openId) return;
    const onDoc = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-primary-nav]")) setOpenId(null);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [openId]);
  const story = isActive(pathname, "/about");

  return (
    <nav aria-label="Primary navigation" data-primary-nav className="hidden h-full lg:block">
      <ul className="flex h-full items-center gap-5 xl:gap-7">
        {CATEGORY_GROUPS.map((g) => (
          <MegaItem
            key={g.id}
            group={g}
            pathname={pathname}
            open={openId === g.id}
            // Leaving one word must not close the panel another just opened
            setOpen={(v) => setOpenId((now) => (v ? g.id : now === g.id ? null : now))}
          />
        ))}
        <li data-nav-item className="h-full">
          <Link href="/about" aria-current={story ? "page" : undefined} className={`${ITEM} ${story ? "after:scale-x-100" : "after:scale-x-0"}`}>
            Our Story
          </Link>
        </li>
      </ul>
    </nav>
  );
}

// Modal behaviour for the drawer and search panel: focus the first control,
// keep Tab inside, Escape closes, page scroll locked while open
function useDialog(onClose: () => void, panelRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const panel = panelRef.current;
    const focusables = () =>
      Array.from(
        panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea') ?? [],
      );
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, panelRef]);
}

// Search: a panel over the page with live results, on every screen size
function SearchPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  useDialog(onClose, panelRef);
  const hidden = useHiddenProducts();
  const results = searchCatalog(query, hidden).slice(0, 6);

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Search products">
      <div aria-hidden="true" onClick={onClose} className="scrim-in absolute inset-0 bg-[var(--scrim)]" />
      <div ref={panelRef} className="menu-panel relative max-h-[100dvh] overflow-y-auto bg-[var(--surface)]">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (!query.trim()) return;
            onClose();
            router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
          }}
          className={`${BAR} py-3 lg:py-6 flex items-center gap-2 sm:gap-3 border-b border-[var(--border)] focus-within:border-[var(--ink)]`}
        >
          <SearchIcon className="hidden sm:block w-5 h-5 text-[var(--text-muted)] shrink-0" />
          <label htmlFor="site-search" className="sr-only">Search products</label>
          <input
            id="site-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products"
            autoComplete="off"
            className="flex-1 min-w-0 h-12 bg-transparent text-lg lg:text-[26px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] !outline-none"
          />
          <Button type="submit" variant="secondary" size="sm">
            Search
          </Button>
          <Button variant="icon" onClick={onClose} aria-label="Close search">
            <CloseIcon className="w-6 h-6" />
          </Button>
        </form>
        <div className={`${BAR} py-6 lg:py-8`} aria-live="polite">
          {query.trim() && results.length === 0 ? (
            <NoMatch query={query} onPick={onClose} />
          ) : (
            <>
              <p className="text-sm text-[var(--text-muted)]">{query.trim() ? "Products" : "Try one of these"}</p>
              <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
                {(query.trim() ? results : TRY.filter((p) => !hidden(p.id))).map((p) => (
                  <li key={p.id}>
                    <Link href={`/shop/${p.slug}`} onClick={onClose} className="flex items-center gap-4 py-1.5 text-base underline-offset-4 hover:underline">
                      <span className="card-media relative h-16 w-16 shrink-0">
                        <Image src={p.image} alt="" fill sizes="64px" className="object-cover" />
                      </span>
                      <span className="min-w-0">{p.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function MobileDrawer({ onClose, pathname, accountsOn }: { onClose: () => void; pathname: string; accountsOn: boolean }) {
  const panelRef = useRef<HTMLDivElement>(null);
  useDialog(onClose, panelRef);
  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div aria-hidden="true" onClick={onClose} className="scrim-in absolute inset-0 bg-[var(--scrim)]" />
      <div
        ref={panelRef}
        id="mobile-nav-drawer"
        className="drawer-in absolute inset-y-0 right-0 flex w-full max-w-[420px] flex-col overflow-y-auto bg-[var(--surface)] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6"
      >
        <div className="flex h-16 shrink-0 items-center justify-between">
          <Link href="/" onClick={onClose} className="flex min-h-11 items-center" aria-label={`${SITE_CONFIG.brandName} home`}>
            <span aria-hidden="true" className="logo-mark h-10" />
          </Link>
          <Button variant="icon" onClick={onClose} aria-label="Close menu" className="-mr-2.5">
            <CloseIcon className="w-6 h-6" />
          </Button>
        </div>
        <nav aria-label="Mobile navigation" className="flex flex-1 flex-col">
          <ul className="mt-2">
            {MAIN_NAV.map((link) => (
              <li key={link.label} className="border-b border-[var(--border)] py-2">
                <Link
                  href={link.href}
                  onClick={onClose}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={`flex min-h-12 items-center justify-between text-[26px] leading-tight tracking-[-0.01em] ${link.href === "/gifts" ? "text-[var(--accent-text)]" : ""}`}
                >
                  {link.label}
                  <ArrowIcon className="!h-5 !w-5" />
                </Link>
                {link.children ? (
                  <ul className="flex flex-wrap gap-x-5 pb-1">
                    {link.children.slice(1).map((child) => (
                      <li key={child.href}>
                        <Link href={child.href} onClick={onClose} className="flex min-h-11 items-center text-base text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
          <ul className="mt-auto grid grid-cols-2 gap-x-4 pt-8">
            {[
              { href: "/track", label: "Track your order" },
              { href: "/wishlist", label: "Wishlist" },
              { href: "/shop", label: "All products" },
              { href: "/contact", label: "Contact us" },
              ...(accountsOn ? [{ href: "/account", label: "Your account" }] : []),
            ].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={onClose}
                  aria-current={pathname === l.href ? "page" : undefined}
                  className="flex min-h-11 items-center text-base underline-offset-4 hover:underline"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

const BADGE =
  "juice-pop absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--accent-text)] px-1 text-[11px] font-semibold text-white";
const WORD =
  "hidden min-h-11 items-center px-2 text-[13px] font-medium uppercase tracking-[0.04em] underline-offset-4 hover:underline lg:inline-flex";

export function SiteHeader({ accountsOn = false }: { accountsOn?: boolean }) {
  const pathname = usePathname();
  const { totalCount, openDrawer } = useCart();
  const wishlist = useWishlist();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  // The pinned header's height as --header-h, so other pinned rows (the
  // phone Filter and sort row) can sit just under it
  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const set = () => document.documentElement.style.setProperty("--header-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Close and hand focus back to the button that opened the dialog
  const closeMenu = useCallback(() => {
    setMobileOpen(false);
    menuButtonRef.current?.focus();
  }, []);
  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    searchButtonRef.current?.focus();
  }, []);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-[var(--radius-button)] focus:bg-[var(--surface)] focus:px-4 focus:py-2 focus:text-sm">
        Skip to content
      </a>
      <TopStrip />
      <header ref={headerRef} className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)]">
        <div className={`${BAR} grid h-16 grid-cols-[auto_1fr] items-center gap-3 lg:h-[72px] lg:grid-cols-[1fr_auto_1fr] lg:gap-6`}>
          <Link href="/" className="flex min-h-11 items-center justify-self-start" aria-label={`${SITE_CONFIG.brandName} home`}>
            <span aria-hidden="true" className="logo-mark h-10 sm:h-11 lg:h-12" />
          </Link>

          <PrimaryNav pathname={pathname} />

          <div className="-mr-2.5 flex items-center justify-end lg:-mr-2 lg:gap-1">
            <Button ref={searchButtonRef} variant="icon" onClick={() => setSearchOpen(true)} aria-label="Search products">
              <SearchIcon className="w-[22px] h-[22px]" />
            </Button>
            {/* Counts show only above zero (no "0" badges) */}
            <ButtonLink
              href="/wishlist"
              variant="icon"
              data-wishlist-target
              aria-label={`Wishlist, ${wishlist.count} ${wishlist.count === 1 ? "item" : "items"}`}
              className="hidden min-[375px]:inline-flex tabular-nums"
            >
              <HeartIcon className="w-[22px] h-[22px]" />
              {wishlist.count > 0 ? (
                <span aria-hidden="true" key={wishlist.count} data-wishlist-badge className={BADGE}>
                  {wishlist.count}
                </span>
              ) : null}
            </ButtonLink>
            {/* Only while customer accounts are switched on: otherwise the
                page behind it says accounts are off (a dead end) */}
            {accountsOn ? (
              <Link href="/account" aria-label="Your account" className={WORD}>
                Account
              </Link>
            ) : null}
            {/* An icon on phones, the word "Bag" from 1024px */}
            <button
              type="button"
              onClick={openDrawer}
              data-bag-target
              className="relative inline-flex h-11 min-w-11 cursor-pointer items-center justify-center text-[13px] font-medium uppercase tabular-nums tracking-[0.04em] underline-offset-4 hover:underline lg:px-2"
              aria-label={`Open shopping bag, ${totalCount} ${totalCount === 1 ? "item" : "items"}`}
            >
              <BagIcon className="w-[22px] h-[22px] lg:hidden" />
              <span className="hidden lg:inline">Bag</span>
              {totalCount > 0 ? (
                // Drawn with CSS: the button's visible words stay "Bag", which
                // its accessible name contains (WCAG 2.5.3)
                <span
                  aria-hidden="true"
                  key={totalCount}
                  data-bag-badge
                  data-count={totalCount}
                  className={`${BADGE} after:content-[attr(data-count)] lg:static lg:ml-1.5`}
                />
              ) : null}
            </button>
            <Button
              ref={menuButtonRef}
              variant="icon"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label="Open menu"
            >
              <MenuIcon className="w-6 h-6" />
            </Button>
          </div>
        </div>
      </header>
      {mobileOpen ? <MobileDrawer onClose={closeMenu} pathname={pathname} accountsOn={accountsOn} /> : null}
      {searchOpen ? <SearchPanel onClose={closeSearch} /> : null}
    </>
  );
}
