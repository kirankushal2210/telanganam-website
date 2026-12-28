"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  MOCK_BOOKINGS,
  MOCK_CMS,
  MOCK_COUPONS,
  MOCK_PRODUCTS,
  MOCK_TEAM,
  type AdminCoupon,
  type AdminProduct,
  type AdminTeamMember,
  type AnnouncementBar,
  type CmsContent,
  type CmsFaq,
  type EventBooking,
  type HeroBanner,
  type StoreSettings,
} from "@/lib/admin-mock";

const STORAGE_KEY = "telangaanam_ledger_state_v1";

interface PersistedState {
  products: AdminProduct[];
  bookings: EventBooking[];
  coupons: AdminCoupon[];
  cms: CmsContent;
  team: AdminTeamMember[];
}

/* Products, bookings, coupons, content and team in Admin are still samples
   kept in this browser. Orders are real: see StaffOrdersContext. */
interface AdminStoreValue {
  products: AdminProduct[];
  bookings: EventBooking[];
  coupons: AdminCoupon[];
  cms: CmsContent;
  team: AdminTeamMember[];
  hydrated: boolean;

  // Mutations (all optimistic with sonner Undo toasts)
  toggleProductActive: (productId: string, active: boolean) => void;
  duplicateProduct: (productId: string) => AdminProduct | null;
  saveProduct: (product: AdminProduct) => void;
  adjustVariantStock: (productId: string, variantId: string, delta: number) => void;

  updateBooking: (
    bookingId: string,
    patch: Partial<Pick<EventBooking, "status" | "estimatedQuotePaise" | "internalNotes">>,
  ) => void;

  toggleCouponActive: (couponId: string, active: boolean) => void;
  createCoupon: (coupon: AdminCoupon) => void;
  deleteCoupon: (couponId: string) => void;

  updateAnnouncement: (next: AnnouncementBar) => void;
  updateBanner: (next: HeroBanner) => void;
  saveFaq: (faq: CmsFaq) => void;
  deleteFaq: (faqId: string) => void;
  updateSettings: (next: StoreSettings) => void;

  toggleTeamMember: (memberId: string, active: boolean) => void;
  inviteTeamMember: (member: AdminTeamMember) => void;

  resetDemoData: () => void;
}

const AdminStoreContext = createContext<AdminStoreValue | null>(null);

export function AdminStoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<AdminProduct[]>(MOCK_PRODUCTS);
  const [bookings, setBookings] = useState<EventBooking[]>(MOCK_BOOKINGS);
  const [coupons, setCoupons] = useState<AdminCoupon[]>(MOCK_COUPONS);
  const [cms, setCms] = useState<CmsContent>(MOCK_CMS);
  const [team, setTeam] = useState<AdminTeamMember[]>(MOCK_TEAM);
  const [hydrated, setHydrated] = useState(false);
  const didMount = useRef(false);

  // Hydrate persisted client-side edits after mount (avoids SSR mismatch)
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (Array.isArray(parsed.products)) setProducts(parsed.products);
          if (Array.isArray(parsed.bookings)) setBookings(parsed.bookings);
          if (Array.isArray(parsed.coupons)) setCoupons(parsed.coupons);
          if (parsed.cms) setCms(parsed.cms);
          if (Array.isArray(parsed.team)) setTeam(parsed.team);
        }
      } catch {
        // Ignore corrupt storage
      }
      setHydrated(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    try {
      const payload: PersistedState = { products, bookings, coupons, cms, team };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [products, bookings, coupons, cms, team, hydrated]);

  const toggleProductActive = useCallback(
    (productId: string, active: boolean) => {
      const target = products.find((p) => p.id === productId);
      setProducts((list) => list.map((p) => (p.id === productId ? { ...p, active } : p)));
      toast.success(`${target?.name ?? "Product"} → ${active ? "Active" : "Draft"}`, {
        action: {
          label: "Undo",
          onClick: () =>
            setProducts((list) => list.map((p) => (p.id === productId ? { ...p, active: !active } : p))),
        },
      });
    },
    [products],
  );

  const duplicateProduct = useCallback(
    (productId: string): AdminProduct | null => {
      const source = products.find((p) => p.id === productId);
      if (!source) return null;
      const copyId = `${source.id}-copy-${Date.now().toString(36).slice(-4)}`;
      const copy: AdminProduct = {
        ...source,
        id: copyId,
        slug: `${source.slug}-copy`,
        name: `${source.name} (Copy)`,
        active: false,
        variants: source.variants.map((v, i) => ({
          ...v,
          id: `${copyId}-v${i}`,
          sku: `${v.sku}-COPY`,
        })),
      };
      setProducts((list) => [copy, ...list]);
      toast.success(`Duplicated "${source.name}" as Draft`);
      return copy;
    },
    [products],
  );

  const saveProduct = useCallback((nextProduct: AdminProduct) => {
    setProducts((list) => {
      const exists = list.some((p) => p.id === nextProduct.id);
      return exists ? list.map((p) => (p.id === nextProduct.id ? nextProduct : p)) : [nextProduct, ...list];
    });
    toast.success(`Saved "${nextProduct.name}"`);
  }, []);

  const adjustVariantStock = useCallback(
    (productId: string, variantId: string, delta: number) => {
      const product = products.find((p) => p.id === productId);
      const variant = product?.variants.find((v) => v.id === variantId);
      if (!product || !variant) return;

      const prevStock = variant.stock;
      const nextStock = Math.max(0, prevStock + delta);
      if (nextStock === prevStock) return;

      setProducts((list) =>
        list.map((p) =>
          p.id === productId
            ? {
                ...p,
                variants: p.variants.map((v) => (v.id === variantId ? { ...v, stock: nextStock } : v)),
              }
            : p,
        ),
      );

      toast.success(`${product.name} (${variant.label}) stock: ${nextStock}`, {
        action: {
          label: "Undo",
          onClick: () =>
            setProducts((list) =>
              list.map((p) =>
                p.id === productId
                  ? {
                      ...p,
                      variants: p.variants.map((v) => (v.id === variantId ? { ...v, stock: prevStock } : v)),
                    }
                  : p,
              ),
            ),
        },
      });
    },
    [products],
  );

  const updateBooking = useCallback(
    (
      bookingId: string,
      patch: Partial<Pick<EventBooking, "status" | "estimatedQuotePaise" | "internalNotes">>,
    ) => {
      const prev = bookings.find((b) => b.id === bookingId);
      if (!prev) return;
      setBookings((list) => list.map((b) => (b.id === bookingId ? { ...b, ...patch } : b)));
      toast.success(patch.status ? `${prev.inquiryCode} → ${patch.status}` : `${prev.inquiryCode} updated`, {
        action: {
          label: "Undo",
          onClick: () => setBookings((list) => list.map((b) => (b.id === bookingId ? prev : b))),
        },
      });
    },
    [bookings],
  );

  const toggleCouponActive = useCallback(
    (couponId: string, active: boolean) => {
      const target = coupons.find((c) => c.id === couponId);
      setCoupons((list) => list.map((c) => (c.id === couponId ? { ...c, active } : c)));
      toast.success(`${target?.code ?? "Coupon"} ${active ? "active" : "paused"}`, {
        action: {
          label: "Undo",
          onClick: () => setCoupons((list) => list.map((c) => (c.id === couponId ? { ...c, active: !active } : c))),
        },
      });
    },
    [coupons],
  );

  const createCoupon = useCallback((coupon: AdminCoupon) => {
    setCoupons((list) => [coupon, ...list]);
    toast.success(`Created ${coupon.code}`);
  }, []);

  const deleteCoupon = useCallback(
    (couponId: string) => {
      const target = coupons.find((c) => c.id === couponId);
      if (!target) return;
      setCoupons((list) => list.filter((c) => c.id !== couponId));
      toast(`Deleted ${target.code}`, {
        action: { label: "Undo", onClick: () => setCoupons((list) => [target, ...list]) },
      });
    },
    [coupons],
  );

  const updateAnnouncement = useCallback((next: AnnouncementBar) => {
    setCms((c) => ({ ...c, announcement: next }));
    toast.success("Announcement saved");
  }, []);

  const updateBanner = useCallback((next: HeroBanner) => {
    setCms((c) => ({
      ...c,
      banners: c.banners.map((b) => (b.id === next.id ? next : b)).sort((a, b) => a.sortOrder - b.sortOrder),
    }));
    toast.success("Banner saved");
  }, []);

  const saveFaq = useCallback((faq: CmsFaq) => {
    setCms((c) => {
      const exists = c.faqs.some((f) => f.id === faq.id);
      return {
        ...c,
        faqs: exists ? c.faqs.map((f) => (f.id === faq.id ? faq : f)) : [...c.faqs, faq],
      };
    });
    toast.success("FAQ saved");
  }, []);

  const deleteFaq = useCallback(
    (faqId: string) => {
      const snapshot = cms.faqs;
      setCms((c) => ({ ...c, faqs: c.faqs.filter((f) => f.id !== faqId) }));
      toast("FAQ removed", {
        action: { label: "Undo", onClick: () => setCms((c) => ({ ...c, faqs: snapshot })) },
      });
    },
    [cms.faqs],
  );

  const updateSettings = useCallback((next: StoreSettings) => {
    setCms((c) => ({ ...c, settings: next }));
    toast.success("Store settings saved");
  }, []);

  const toggleTeamMember = useCallback(
    (memberId: string, active: boolean) => {
      const member = team.find((m) => m.id === memberId);
      if (member?.role === "OWNER" && !active) {
        toast.error("Owner account cannot be deactivated.");
        return;
      }
      setTeam((list) => list.map((m) => (m.id === memberId ? { ...m, active } : m)));
      toast.success(`${member?.name ?? "Member"} ${active ? "enabled" : "deactivated"}`);
    },
    [team],
  );

  const inviteTeamMember = useCallback((member: AdminTeamMember) => {
    setTeam((list) => [...list, member]);
    toast.success(`Invited ${member.email}`);
  }, []);

  const resetDemoData = useCallback(() => {
    setProducts(MOCK_PRODUCTS);
    setBookings(MOCK_BOOKINGS);
    setCoupons(MOCK_COUPONS);
    setCms(MOCK_CMS);
    setTeam(MOCK_TEAM);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    toast.success("Ledger reset to demo data");
  }, []);

  const value = useMemo<AdminStoreValue>(
    () => ({
      products,
      bookings,
      coupons,
      cms,
      team,
      hydrated,
      toggleProductActive,
      duplicateProduct,
      saveProduct,
      adjustVariantStock,
      updateBooking,
      toggleCouponActive,
      createCoupon,
      deleteCoupon,
      updateAnnouncement,
      updateBanner,
      saveFaq,
      deleteFaq,
      updateSettings,
      toggleTeamMember,
      inviteTeamMember,
      resetDemoData,
    }),
    [
      products,
      bookings,
      coupons,
      cms,
      team,
      hydrated,
      toggleProductActive,
      duplicateProduct,
      saveProduct,
      adjustVariantStock,
      updateBooking,
      toggleCouponActive,
      createCoupon,
      deleteCoupon,
      updateAnnouncement,
      updateBanner,
      saveFaq,
      deleteFaq,
      updateSettings,
      toggleTeamMember,
      inviteTeamMember,
      resetDemoData,
    ],
  );

  return <AdminStoreContext.Provider value={value}>{children}</AdminStoreContext.Provider>;
}

export function useAdminStore() {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) {
    throw new Error("useAdminStore must be used inside <AdminStoreProvider>");
  }
  return ctx;
}
