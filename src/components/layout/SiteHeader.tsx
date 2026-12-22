"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { SITE_CONFIG } from "@/data/config";
import { PRODUCTS } from "@/data/catalog";
import { formatInr } from "@/lib/format";
import { searchCatalog } from "@/lib/search";
import { BagIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/brand/Icons";
import { NavIcon, type NavIconName } from "@/components/brand/NavIcons";
import { SubIcon } from "@/components/brand/SubIcons";
import { HeartIcon } from "@/components/shop/WishlistButton";
import { useWishlist } from "@/lib/wishlist";
import { CATEGORY_GROUPS, MAIN_NAV, type CategoryGroup } from "@/data/sections";
import { Button, ButtonLink, buttonClasses } from "@/components/ui/Button";

/* Two-row header (desktop):
     row 1  search field · logo (centre) · track order, bag
     row 2  Events · Telangaanam Kitchen · Handlooms · Gifts · Our Story, each
            with its own small illustration, and a wide menu panel per group
   Both rows stay pinned at the top of the screen.
   Phones: menu button · logo · search, bag; the drawer lists the same order. */

const CONTAINER = "mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12";

const isActive = (pathname: string, href: string) => {
  const path = href.split("?")[0];
  return pathname === path || (path !== "/" && pathname.startsWith(`${path}/`));
};

function Chevron({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`w-3.5 h-3.5 transition-transform duration-150 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function TrackIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="17.5" r="1.8" fill="var(--bg)" />
      <circle cx="17.5" cy="17.5" r="1.8" fill="var(--bg)" />
    </svg>
  );
}

/* Beige strip at the very top: the four section tabs in the mandatory order
   (CATEGORY_GROUPS: Events, Telangaanam Kitchen, Handlooms, Gifts; the
   current one in black) with the delivery rule beside them. On phones the
   Kitchen tab says "Kitchen" so all four fit, and the delivery line sits
   under them. */
const SECTIONS = CATEGORY_GROUPS.map((g) => ({
  href: g.href,
  label: g.label,
  short: g.id === "food" ? "Kitchen" : g.label,
}));

function TopStrip({ pathname }: { pathname: string }) {
  return (
    <section className="section-switch" aria-label="Shop sections and delivery">
      <div className={`${CONTAINER} flex flex-col sm:flex-row sm:max-lg:flex-wrap sm:items-center gap-1.5 sm:gap-x-5 sm:gap-y-0.5 py-1`}>
        <nav aria-label="Sections">
          <ul className="flex gap-1 min-[400px]:gap-1.5 sm:gap-2">
            {SECTIONS.map((s) => {
              const active = isActive(pathname, s.href);
              return (
                <li key={s.href} className="flex-auto sm:flex-none">
                  <Link
                    href={s.href}
                    aria-current={active ? "page" : undefined}
                    className={`section-switch-tab flex items-center justify-center h-9 sm:h-7 px-2 sm:px-3.5 rounded-[var(--radius-button)] text-xs sm:text-[13px] leading-none transition-colors duration-150 ${active ? "is-active font-semibold" : "font-medium"}`}
                  >
                    {s.short !== s.label ? (
                      <>
                        <span className="sm:hidden">{s.short}</span>
                        <span className="hidden sm:inline">{s.label}</span>
                      </>
                    ) : (
                      s.label
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        {/* Only the delivery rule the checkout actually applies */}
        <p className="section-switch-note min-w-0 text-center sm:text-left text-xs sm:text-[13px] leading-snug">
          Free delivery over {formatInr(SITE_CONFIG.freeDeliveryThresholdHyderabad)} in Hyderabad city and over{" "}
          {formatInr(SITE_CONFIG.freeDeliveryThresholdIndia)} across India
        </p>
      </div>
    </section>
  );
}

// Product names for the rotating "Search for …" hint (real catalog names)
const HINTS = PRODUCTS.filter((p) => p.featured).map((p) => p.name);
// Three real products to suggest when a search finds nothing
const TRY = PRODUCTS.filter((p) => p.featured).slice(0, 3);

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

// Desktop search field in row 1: live results from the catalog under the
// field; Enter opens the search results page
function HeaderSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [hint, setHint] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const results = searchCatalog(query).slice(0, 6);
  const showList = focused && query.trim().length > 0;

  // Rotate the hint while idle; stays still for reduced motion
  useEffect(() => {
    if (focused || query || HINTS.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setHint((h) => (h + 1) % HINTS.length), 2600);
    return () => window.clearInterval(t);
  }, [focused, query]);

  return (
    <div
      ref={wrapRef}
      className="light-pop relative w-full max-w-[360px]"
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node)) setFocused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setQuery("");
          (e.target as HTMLElement).blur?.();
        }
      }}
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!query.trim()) return;
          router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
          setFocused(false);
        }}
      >
        <label htmlFor="header-search" className="sr-only">
          Search products
        </label>
        <input
          id="header-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          placeholder={HINTS.length ? `Search for ${HINTS[hint]}` : "Search products"}
          autoComplete="off"
          className="w-full h-11 rounded-[var(--radius-button)] border border-[var(--text-primary)] bg-[var(--surface)] pl-4 pr-11 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />
        <Button type="submit" variant="icon" aria-label="Search" className="absolute right-0 top-0">
          <SearchIcon className="w-[18px] h-[18px]" />
        </Button>
      </form>
      {showList ? (
        <div
          aria-live="polite"
          className="absolute left-0 right-0 top-full mt-1 z-50 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] py-1"
        >
          {results.length === 0 ? (
            <NoMatch query={query} onPick={() => { setQuery(""); setFocused(false); }} className="px-4 py-3" />
          ) : (
            <ul>
              {results.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/shop/${p.slug}`}
                    onClick={() => {
                      setQuery("");
                      setFocused(false);
                    }}
                    className="flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
                  >
                    <span className="relative w-10 h-10 shrink-0 overflow-hidden rounded-[var(--radius-button)] bg-[var(--surface-subtle)]">
                      <Image src={p.image} alt="" fill sizes="40px" className="object-cover" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-medium truncate">{p.name}</span>
                    </span>
                  </Link>
                </li>
              ))}
              <li>
                <ButtonLink
                  href={`/shop?q=${encodeURIComponent(query.trim())}`}
                  onClick={() => setFocused(false)}
                  variant="quiet"
                  className="mx-2 text-[15px]"
                >
                  See all results for &ldquo;{query.trim()}&rdquo;
                </ButtonLink>
              </li>
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

const ITEM =
  "group inline-flex items-center gap-1.5 h-11 px-1 text-[13px] font-semibold uppercase tracking-[0.06em] transition-colors duration-150 cursor-pointer";

// Row-2 item with a wide panel: opens on hover, click or keyboard; Escape
// closes it and returns focus; leaving the item or tabbing away closes it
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
  // Where the little pointer sits: under this button, measured against the
  // panel container (1440px max, 48px side padding at desktop widths)
  const [pointerX, setPointerX] = useState(0);
  const show = () => {
    const btn = buttonRef.current?.getBoundingClientRect();
    const nav = liRef.current?.closest("nav")?.getBoundingClientRect();
    if (btn && nav) setPointerX(btn.left + btn.width / 2 - (nav.left + Math.max(0, (nav.width - 1440) / 2) + 48));
    setOpen(true);
  };

  return (
    <li
      ref={liRef}
      data-nav-item
      onMouseEnter={show}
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
        onClick={() => (open ? setOpen(false) : show())}
        className={`${ITEM} relative ${open || active ? "text-[var(--accent-text)]" : "text-[var(--text-primary)] hover:text-[var(--accent-text)]"}`}
      >
        <NavIcon name={group.id as NavIconName} className="w-5 h-5" />
        <span>{group.label}</span>
        <Chevron open={open} />
        {active ? <span aria-hidden="true" className="absolute inset-x-1 bottom-1.5 h-0.5 rounded-full bg-[var(--turmeric)]" /> : null}
      </button>

      {/* Panel spans the nav row; a small pointer sits under this item */}
      <div id={id} hidden={!open} className="light-pop absolute inset-x-0 top-full z-50">
        <div className={CONTAINER}>
          <div className="relative">
            <span
              aria-hidden="true"
              style={{ left: pointerX }}
              className="absolute -top-[7px] w-3.5 h-3.5 -translate-x-1/2 rotate-45 border-l border-t border-[var(--border)] bg-[var(--surface)]"
            />
            <div className="brown-menu relative overflow-hidden rounded-[var(--radius-editorial)] border border-[var(--border)] bg-[var(--surface)] px-8 pt-9 pb-12">
              {/* Soft hills, drawn in a light brown tint */}
              <svg aria-hidden="true" viewBox="0 0 1200 140" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-28 w-full">
                <path d="M0 90C150 60 260 40 400 48s240 60 380 40 220-80 420-60v112H0z" fill="var(--forest-tint)" />
                <path d="M0 118c140-20 280-40 440-24s260 34 420 18 220-30 340-16v44H0z" fill="var(--forest-tint-strong)" />
              </svg>
              <ul className="relative flex flex-wrap items-start justify-center gap-x-10 xl:gap-x-14 gap-y-6">
                {group.menu.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="group/i flex w-32 xl:w-36 flex-col items-center text-center rounded-[var(--radius-card)] p-1"
                    >
                      <SubIcon name={item.icon} className="w-[76px] h-[76px]" />
                      <span className="mt-3 text-[15px] font-medium leading-snug text-[var(--forest)] group-hover/i:text-[var(--accent-text)] group-hover/i:underline underline-offset-4">
                        {item.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="relative mt-8 flex justify-center">
                <ButtonLink href={group.menu.shopAll.href} onClick={() => setOpen(false)} variant="secondary" size="md">
                  {group.menu.shopAll.label}
                  <span className="sr-only"> {group.label}</span>
                </ButtonLink>
              </div>
            </div>
          </div>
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

  return (
    <nav aria-label="Primary navigation" data-primary-nav className="hidden lg:block relative border-t border-[var(--border)]">
      <ul className="flex items-center justify-center gap-6 xl:gap-10">
        {CATEGORY_GROUPS.map((g) => (
          <MegaItem
            key={g.id}
            group={g}
            pathname={pathname}
            open={openId === g.id}
            setOpen={(v) => setOpenId(v ? g.id : null)}
          />
        ))}
        <li data-nav-item>
          <Link
            href="/about"
            aria-current={isActive(pathname, "/about") ? "page" : undefined}
            className={`${ITEM} ${isActive(pathname, "/about") ? "text-[var(--accent-text)]" : "text-[var(--text-primary)] hover:text-[var(--accent-text)]"}`}
          >
            <NavIcon name="story" className="w-5 h-5" />
            <span>Our Story</span>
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

// Phone search: a panel over the page with live results
function SearchPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  useDialog(onClose, panelRef);
  const results = searchCatalog(query).slice(0, 6);

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Search products">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-[rgba(42,29,22,0.4)]" />
      <div ref={panelRef} className="relative bg-[var(--surface)] border-b border-[var(--border)]">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (!query.trim()) return;
            onClose();
            router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
          }}
          className={`${CONTAINER} py-4 flex items-center gap-2 sm:gap-3`}
        >
          <SearchIcon className="hidden sm:block w-5 h-5 text-[var(--text-muted)] shrink-0" />
          <label htmlFor="site-search" className="sr-only">Search products</label>
          <input
            id="site-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search masalas, pindi vantalu, sarees…"
            autoComplete="off"
            className="flex-1 min-w-0 h-11 bg-transparent text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <Button type="submit" variant="secondary" size="sm">
            Search
          </Button>
          <Button variant="icon" onClick={onClose} aria-label="Close search">
            <CloseIcon className="w-6 h-6" />
          </Button>
        </form>
        {query.trim() ? (
          <div className={`${CONTAINER} pb-4`} aria-live="polite">
            {results.length === 0 ? (
              <NoMatch query={query} onPick={onClose} className="py-2" />
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {results.map((p) => (
                  <li key={p.id}>
                    <Link href={`/shop/${p.slug}`} onClick={onClose} className="flex items-center min-h-12 text-base text-[var(--text-primary)] hover:underline underline-offset-4">
                      <span className="font-medium">{p.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

const ICON_FOR: Record<string, NavIconName> = {
  "/events": "events",
  "/food": "food",
  "/handlooms": "handlooms",
  "/gifts": "gifts",
  "/about": "story",
};

function MobileDrawer({ onClose, pathname, accountsOn }: { onClose: () => void; pathname: string; accountsOn: boolean }) {
  const panelRef = useRef<HTMLDivElement>(null);
  useDialog(onClose, panelRef);
  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-[rgba(42,29,22,0.4)]" />
      <div ref={panelRef} id="mobile-nav-drawer" className="absolute inset-y-0 left-0 w-[min(86vw,360px)] overflow-y-auto bg-[var(--surface)] px-5 pb-8 pt-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-[var(--text-primary)]">Menu</span>
          <Button variant="icon" onClick={onClose} aria-label="Close menu" className="-mr-2">
            <CloseIcon className="w-6 h-6" />
          </Button>
        </div>
        <nav aria-label="Mobile navigation" className="mt-2">
          <ul className="divide-y divide-[var(--border)]">
            {MAIN_NAV.map((link) => (
              <li key={link.label} className="py-2">
                <Link
                  href={link.href}
                  onClick={onClose}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className="flex items-center gap-3 min-h-12 text-base font-semibold text-[var(--text-primary)]"
                >
                  {ICON_FOR[link.href] ? <NavIcon name={ICON_FOR[link.href]} className="w-8 h-8" /> : null}
                  {link.label}
                </Link>
                {link.children ? (
                  <ul className="pb-1">
                    {link.children.slice(1).map((child) => (
                      <li key={child.href}>
                        <Link href={child.href} onClick={onClose} className="flex items-center min-h-11 pl-11 text-base text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
          {/* Navigation, not actions: plain list rows under the categories, so
              the four categories stay the focus of the menu */}
          <ul className="mt-4 border-t border-[var(--border)] pt-2">
            {[
              { href: "/track", label: "Track your order", icon: <TrackIcon className="w-[22px] h-[22px]" /> },
              { href: "/wishlist", label: "Wishlist", icon: <HeartIcon className="w-[22px] h-[22px]" /> },
              { href: "/shop", label: "All products", icon: <SearchIcon className="w-[22px] h-[22px]" /> },
              ...(accountsOn ? [{ href: "/account", label: "Your account", icon: <UserIcon className="w-[22px] h-[22px]" /> }] : []),
            ].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={onClose}
                  aria-current={pathname === l.href ? "page" : undefined}
                  className="flex items-center gap-3 min-h-12 pl-1.5 text-base text-[var(--text-primary)] hover:underline underline-offset-4"
                >
                  <span className="grid w-8 place-items-center text-[var(--text-muted)]">{l.icon}</span>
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
      <TopStrip pathname={pathname} />
      {/* The whole header (logo row and, on desktop, the category row) stays
          pinned at the top while the page scrolls */}
      <header ref={headerRef} className="sticky top-0 z-40 top-band bg-[var(--surface)] border-b border-[var(--border)]">
        {/* Phones: menu, logo in the middle, icons. Desktop: logo on the left,
            then search, Track order and the icons on the right. */}
        <div className={`${CONTAINER} h-16 lg:h-[62px] grid grid-cols-[1fr_auto_1fr] lg:grid-cols-[auto_1fr_auto] items-center gap-3`}>
          <div className="flex items-center">
            <Button
              ref={menuButtonRef}
              variant="icon"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden -ml-2"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label="Open menu"
            >
              <MenuIcon className="w-6 h-6" />
            </Button>
            <Link href="/" className="hidden lg:flex items-center min-h-11 rounded-[var(--radius-button)]" aria-label={`${SITE_CONFIG.brandName} home`}>
              <span aria-hidden="true" className="logo-mark h-12" />
            </Link>
          </div>

          <Link href="/" className="flex lg:hidden items-center min-h-11 rounded-[var(--radius-button)]" aria-label={`${SITE_CONFIG.brandName} home`}>
            <span aria-hidden="true" className="logo-mark h-11" />
          </Link>

          <div className="flex items-center justify-end gap-1 sm:gap-2">
            <div className="hidden lg:block w-[280px] xl:w-[340px] mr-2">
              <HeaderSearch />
            </div>
            <Button
              ref={searchButtonRef}
              variant="icon"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="lg:hidden"
            >
              <SearchIcon className="w-6 h-6" />
            </Button>
            <ButtonLink href="/track" variant="icon" className="hidden lg:inline-flex w-auto px-3 gap-2 text-[15px] font-medium">
              <TrackIcon className="w-[22px] h-[22px]" />
              Track order
            </ButtonLink>
            {/* Only while customer accounts are switched on: otherwise the
                page behind it says accounts are off (a dead end) */}
            {accountsOn ? (
              <ButtonLink href="/account" variant="icon" aria-label="Your account" className="hidden sm:inline-flex">
                <UserIcon className="w-[22px] h-[22px]" />
              </ButtonLink>
            ) : null}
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
                <span
                  aria-hidden="true"
                  key={wishlist.count}
                  data-wishlist-badge
                  className="juice-pop absolute right-0.5 top-0.5 grid place-items-center min-w-5 h-5 px-1 rounded-full text-[11px] font-bold bg-[var(--forest)] text-[var(--on-forest)]"
                >
                  {wishlist.count}
                </span>
              ) : null}
            </ButtonLink>
            <Button
              variant="icon"
              onClick={openDrawer}
              data-bag-target
              className="tabular-nums"
              aria-label={`Open shopping bag, ${totalCount} ${totalCount === 1 ? "item" : "items"}`}
            >
              <BagIcon className="w-[22px] h-[22px]" />
              {totalCount > 0 ? (
                <span
                  aria-hidden="true"
                  key={totalCount}
                  data-bag-badge
                  className="juice-pop absolute right-0.5 top-0.5 grid place-items-center min-w-5 h-5 px-1 rounded-full text-[11px] font-bold bg-[var(--forest)] text-[var(--on-forest)]"
                >
                  {totalCount}
                </span>
              ) : null}
            </Button>
          </div>
        </div>
        <PrimaryNav pathname={pathname} />
      </header>
      {mobileOpen ? <MobileDrawer onClose={closeMenu} pathname={pathname} accountsOn={accountsOn} /> : null}
      {searchOpen ? <SearchPanel onClose={closeSearch} /> : null}
    </>
  );
}
