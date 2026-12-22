"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  MOCK_BOOKINGS,
  MOCK_CMS,
  MOCK_COUPONS,
  MOCK_CUSTOMERS,
  MOCK_ORDERS,
  MOCK_PRODUCTS,
  MOCK_TEAM,
  PERIOD_METRICS,
  REVENUE_SERIES,
  formatINR,
  getVariantStockStatus,
  type AdminCoupon,
  type AdminCustomer,
  type AdminOrder,
  type AdminProduct,
  type AdminTeamMember,
  type AdminVertical,
  type AnnouncementBar,
  type BookingStatus,
  type CmsContent,
  type CmsFaq,
  type DateRangeKey,
  type EventBooking,
  type HeroBanner,
  type InventoryAlert,
  type OrderStatus,
  type StoreSettings,
} from "@/lib/admin-mock";

const STORAGE_KEY = "telangaanam_ledger_state_v1";

export type LedgerVerticalKey = AdminVertical | "Events & Catering";

export interface VerticalShare {
  key: LedgerVerticalKey;
  label: string;
  color: string;
  revenuePaise: number;
  pct: number;
  count: number;
}

export interface TelemetryEntry {
  kind: "order" | "booking";
  id: string;
  code: string;
  title: string;
  subtitle: string;
  vertical: LedgerVerticalKey;
  amountPaise: number;
  status: OrderStatus | BookingStatus;
  paymentMethod?: "PREPAID" | "COD";
  at: string;
}

interface PersistedState {
  orders: AdminOrder[];
  products: AdminProduct[];
  bookings: EventBooking[];
  coupons: AdminCoupon[];
  cms: CmsContent;
  team: AdminTeamMember[];
}

interface AdminStoreValue {
  orders: AdminOrder[];
  products: AdminProduct[];
  bookings: EventBooking[];
  coupons: AdminCoupon[];
  customers: AdminCustomer[];
  cms: CmsContent;
  team: AdminTeamMember[];
  hydrated: boolean;

  // Derived live metrics
  pendingOrdersCount: number;
  newBookingsCount: number;
  pendingBookingsCount: number;
  pipelineValuePaise: number;
  perishableDispatchQueue: AdminOrder[];
  inventoryAlerts: InventoryAlert[];
  loomVault: AdminProduct[];
  prepaidSummary: {
    settledPaise: number;
    settledCount: number;
    codAtRiskPaise: number;
    codPendingCount: number;
    prepaidPct: number;
  };
  telemetryFeed: TelemetryEntry[];
  getVerticalBreakdown: (range: DateRangeKey) => VerticalShare[];
  getRevenueHeadline: (range: DateRangeKey) => {
    totalPaise: number;
    deltaPct: number;
    series: { label: string; total: number; kitchen: number; handlooms: number; giftBoxes: number }[];
  };
  storePulse: string;

  // Mutations (all optimistic with sonner Undo toasts)
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  bulkUpdateOrders: (orderIds: string[], nextStatus: OrderStatus) => void;
  updateOrderAwb: (orderId: string, awb: string) => void;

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

const VERTICAL_COLORS: Record<LedgerVerticalKey, string> = {
  Kitchen: "#C58B2A",
  Handlooms: "#2C4A6E",
  "Gift Boxes": "#6B665E",
  "Events & Catering": "#285943",
};

export function AdminStoreProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<AdminOrder[]>(MOCK_ORDERS);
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
          if (Array.isArray(parsed.orders)) setOrders(parsed.orders);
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
      const payload: PersistedState = { orders, products, bookings, coupons, cms, team };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [orders, products, bookings, coupons, cms, team, hydrated]);

  const updateOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus) => {
      const prevOrder = orders.find((o) => o.id === orderId);
      if (!prevOrder || prevOrder.fulfillmentStatus === nextStatus) return;

      const snapshot = prevOrder;
      const now = new Date().toISOString();

      setOrders((list) =>
        list.map((o) =>
          o.id === orderId
            ? {
                ...o,
                fulfillmentStatus: nextStatus,
                paymentStatus:
                  nextStatus === "Delivered" && o.paymentMethod === "COD"
                    ? "Paid"
                    : nextStatus === "Cancelled" && o.paymentMethod === "PREPAID"
                      ? "Refunded"
                      : o.paymentStatus,
                timeline: [
                  ...o.timeline,
                  {
                    id: `${o.id}-t-${Date.now()}`,
                    label: `Marked ${nextStatus}`,
                    detail:
                      nextStatus === "Shipped" && o.trackingAwb
                        ? `AWB ${o.trackingAwb}`
                        : "Updated in Telanganam Ledger",
                    at: now,
                  },
                ],
              }
            : o,
        ),
      );

      toast.success(`${snapshot.orderNumber} → ${nextStatus}`, {
        action: {
          label: "Undo",
          onClick: () => {
            setOrders((list) => list.map((o) => (o.id === orderId ? snapshot : o)));
            toast(`Restored ${snapshot.orderNumber} to ${snapshot.fulfillmentStatus}`);
          },
        },
      });
    },
    [orders],
  );

  const bulkUpdateOrders = useCallback(
    (orderIds: string[], nextStatus: OrderStatus) => {
      if (orderIds.length === 0) return;
      const idSet = new Set(orderIds);
      const snapshot = orders;
      const now = new Date().toISOString();

      setOrders((list) =>
        list.map((o) =>
          idSet.has(o.id)
            ? {
                ...o,
                fulfillmentStatus: nextStatus,
                timeline: [
                  ...o.timeline,
                  {
                    id: `${o.id}-b-${Date.now()}`,
                    label: `Marked ${nextStatus}`,
                    detail: `Bulk update (${orderIds.length} orders)`,
                    at: now,
                  },
                ],
              }
            : o,
        ),
      );

      toast.success(`${orderIds.length} ${orderIds.length === 1 ? "order" : "orders"} → ${nextStatus}`, {
        action: { label: "Undo", onClick: () => setOrders(snapshot) },
      });
    },
    [orders],
  );

  const updateOrderAwb = useCallback(
    (orderId: string, awb: string) => {
      const cleaned = awb.trim();
      const prev = orders.find((o) => o.id === orderId);
      setOrders((list) => list.map((o) => (o.id === orderId ? { ...o, trackingAwb: cleaned } : o)));
      toast.success(cleaned ? `AWB saved: ${cleaned}` : "Tracking AWB cleared", {
        action: prev
          ? {
              label: "Undo",
              onClick: () =>
                setOrders((list) =>
                  list.map((o) => (o.id === orderId ? { ...o, trackingAwb: prev.trackingAwb } : o)),
                ),
            }
          : undefined,
      });
    },
    [orders],
  );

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
    setOrders(MOCK_ORDERS);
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

  const derived = useMemo(() => {
    const activeOrders = orders.filter((o) => o.fulfillmentStatus !== "Cancelled");
    const pendingOrdersCount = orders.filter((o) => o.fulfillmentStatus === "Pending").length;
    const newBookingsCount = bookings.filter((b) => b.status === "New").length;
    const pendingBookings = bookings.filter((b) => b.status === "New" || b.status === "Quoted");
    const pendingBookingsCount = pendingBookings.length;
    const pipelineValuePaise = pendingBookings.reduce((sum, b) => sum + b.estimatedQuotePaise, 0);

    // Kitchen / Gift Box perishable orders waiting to leave the kitchen
    const perishableDispatchQueue = orders.filter(
      (o) =>
        (o.vertical === "Kitchen" || o.vertical === "Gift Boxes") &&
        (o.fulfillmentStatus === "Pending" || o.fulfillmentStatus === "Packed"),
    );

    const inventoryAlerts: InventoryAlert[] = products.flatMap((product) =>
      product.variants
        .filter((v) => v.isOneOfOne || v.stock <= 5)
        .map((v) => ({
          id: v.id,
          productId: product.id,
          productSlug: product.slug,
          productName: product.name,
          variantLabel: v.label,
          sku: v.sku,
          image: product.images[0] ?? "/images/mutton-masala.jpg",
          stock: v.stock,
          status: getVariantStockStatus(v),
          vertical: product.vertical,
        })),
    );

    const loomVault = products
      .filter((p) => p.vertical === "Handlooms")
      .sort((a, b) => {
        const aMax = Math.max(...a.variants.map((v) => v.pricePaise));
        const bMax = Math.max(...b.variants.map((v) => v.pricePaise));
        return bMax - aMax;
      });

    // Prepaid settled vs COD cash-at-risk
    const settledOrders = activeOrders.filter((o) => o.paymentMethod === "PREPAID" && o.paymentStatus === "Paid");
    const codRiskOrders = activeOrders.filter((o) => o.paymentMethod === "COD" && o.paymentStatus !== "Paid");
    const settledPaise = settledOrders.reduce((s, o) => s + o.totalPaise, 0);
    const codAtRiskPaise = codRiskOrders.reduce((s, o) => s + o.totalPaise, 0);
    const totalPay = settledPaise + codAtRiskPaise;
    const prepaidPct = totalPay > 0 ? Math.round((settledPaise / totalPay) * 100) : 0;

    // Unified chronological telemetry feed
    const telemetryFeed: TelemetryEntry[] = [
      ...orders.map<TelemetryEntry>((o) => ({
        kind: "order",
        id: o.id,
        code: o.orderNumber,
        title: o.customerName,
        subtitle: `${o.items.length} ${o.items.length === 1 ? "line" : "lines"} · ${o.city}`,
        vertical: o.vertical,
        amountPaise: o.totalPaise,
        status: o.fulfillmentStatus,
        paymentMethod: o.paymentMethod,
        at: o.createdAt,
      })),
      ...bookings.map<TelemetryEntry>((b) => ({
        kind: "booking",
        id: b.id,
        code: b.inquiryCode,
        title: b.clientName,
        subtitle: `${b.eventType} · ${b.guestCount} guests`,
        vertical: "Events & Catering",
        amountPaise: b.estimatedQuotePaise,
        status: b.status,
        at: b.createdAt,
      })),
    ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

    const customers: AdminCustomer[] = MOCK_CUSTOMERS.map((c) => ({
      ...c,
      linkedBookingsCount: bookings.filter((b) => b.clientPhone === c.phone).length,
    }));

    // Dynamic plain-English Store Pulse
    const todayOrders = activeOrders.filter((o) => o.createdAt.startsWith("2026-12-21"));
    const todayRev = todayOrders.reduce((s, o) => s + o.totalPaise, 0);
    const lowHandlooms = loomVault.filter((p) => p.variants.some((v) => v.stock <= 1)).length;
    const pendingFoodCount = perishableDispatchQueue.length;
    const storePulse = `${todayOrders.length} orders logged today totaling ${formatINR(todayRev)} with ${prepaidPct}% settled prepaid. ${pendingFoodCount} kitchen ${pendingFoodCount === 1 ? "order awaits" : "orders await"} dispatch, ${lowHandlooms} handloom ${lowHandlooms === 1 ? "piece is" : "pieces are"} at single-piece stock, and ${pendingBookingsCount} catering quotes remain open.`;

    return {
      pendingOrdersCount,
      newBookingsCount,
      pendingBookingsCount,
      pipelineValuePaise,
      perishableDispatchQueue,
      inventoryAlerts,
      loomVault,
      prepaidSummary: {
        settledPaise,
        settledCount: settledOrders.length,
        codAtRiskPaise,
        codPendingCount: codRiskOrders.length,
        prepaidPct,
      },
      telemetryFeed,
      customers,
      storePulse,
    };
  }, [orders, bookings, products]);

  const getVerticalBreakdown = useCallback(
    (range: DateRangeKey): VerticalShare[] => {
      const mult = range === "7D" ? 0.25 : range === "90D" ? 2.6 : 1;
      const kitchenRev =
        Math.round(
          (orders.filter((o) => o.vertical === "Kitchen" && o.fulfillmentStatus !== "Cancelled").reduce((s, o) => s + o.totalPaise, 0) *
            (range === "7D" ? 1 : range === "30D" ? 3.2 : 8.4)) /
            100,
        ) * 100;
      const handloomRev =
        Math.round(
          (orders.filter((o) => o.vertical === "Handlooms" && o.fulfillmentStatus !== "Cancelled").reduce((s, o) => s + o.totalPaise, 0) *
            (range === "7D" ? 1 : range === "30D" ? 2.8 : 7.6)) /
            100,
        ) * 100;
      const giftRev =
        Math.round(
          (orders.filter((o) => o.vertical === "Gift Boxes" && o.fulfillmentStatus !== "Cancelled").reduce((s, o) => s + o.totalPaise, 0) *
            (range === "7D" ? 1 : range === "30D" ? 3.0 : 8.1)) /
            100,
        ) * 100;
      const eventsRev =
        Math.round(
          (bookings
            .filter((b) => b.status === "Confirmed" || b.status === "Quoted")
            .reduce((s, b) => s + b.estimatedQuotePaise, 0) *
            (range === "7D" ? 0.14 : range === "30D" ? 0.35 : 0.9)) /
            100,
        ) * 100;

      const total = Math.max(1, kitchenRev + handloomRev + giftRev + eventsRev);
      const raw: { key: LedgerVerticalKey; revenuePaise: number; count: number }[] = [
        {
          key: "Kitchen",
          revenuePaise: kitchenRev,
          count: Math.max(1, Math.round(orders.filter((o) => o.vertical === "Kitchen").length * mult * 3)),
        },
        {
          key: "Handlooms",
          revenuePaise: handloomRev,
          count: Math.max(1, Math.round(orders.filter((o) => o.vertical === "Handlooms").length * mult * 2.5)),
        },
        {
          key: "Gift Boxes",
          revenuePaise: giftRev,
          count: Math.max(1, Math.round(orders.filter((o) => o.vertical === "Gift Boxes").length * mult * 3)),
        },
        {
          key: "Events & Catering",
          revenuePaise: eventsRev,
          count: bookings.filter((b) => b.status !== "Cancelled").length,
        },
      ];
      return raw.map((item) => ({
        key: item.key,
        label: item.key,
        color: VERTICAL_COLORS[item.key],
        revenuePaise: item.revenuePaise,
        pct: Math.round((item.revenuePaise / total) * 100),
        count: item.count,
      }));
    },
    [orders, bookings],
  );

  const getRevenueHeadline = useCallback(
    (range: DateRangeKey) => {
      const m = PERIOD_METRICS[range];
      const series = REVENUE_SERIES[range].map((pt) => ({
        label: pt.label,
        total: pt.kitchen + pt.handlooms + pt.giftBoxes,
        kitchen: pt.kitchen,
        handlooms: pt.handlooms,
        giftBoxes: pt.giftBoxes,
      }));
      // Nudge slightly by current live non-cancelled order adjustments
      const liveDelta =
        orders.filter((o) => o.fulfillmentStatus !== "Cancelled").reduce((s, o) => s + o.totalPaise, 0) -
        MOCK_ORDERS.filter((o) => o.fulfillmentStatus !== "Cancelled").reduce((s, o) => s + o.totalPaise, 0);
      return {
        totalPaise: Math.max(0, m.grossRevenuePaise + liveDelta),
        deltaPct: m.revenueDeltaPct,
        series,
      };
    },
    [orders],
  );

  const value = useMemo<AdminStoreValue>(
    () => ({
      orders,
      products,
      bookings,
      coupons,
      customers: derived.customers,
      cms,
      team,
      hydrated,
      pendingOrdersCount: derived.pendingOrdersCount,
      newBookingsCount: derived.newBookingsCount,
      pendingBookingsCount: derived.pendingBookingsCount,
      pipelineValuePaise: derived.pipelineValuePaise,
      perishableDispatchQueue: derived.perishableDispatchQueue,
      inventoryAlerts: derived.inventoryAlerts,
      loomVault: derived.loomVault,
      prepaidSummary: derived.prepaidSummary,
      telemetryFeed: derived.telemetryFeed,
      getVerticalBreakdown,
      getRevenueHeadline,
      storePulse: derived.storePulse,
      updateOrderStatus,
      bulkUpdateOrders,
      updateOrderAwb,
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
      orders,
      products,
      bookings,
      coupons,
      cms,
      team,
      hydrated,
      derived,
      getVerticalBreakdown,
      getRevenueHeadline,
      updateOrderStatus,
      bulkUpdateOrders,
      updateOrderAwb,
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
